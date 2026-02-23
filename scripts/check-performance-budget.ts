#!/usr/bin/env node
/**
 * Performance Budget Checker
 * 
 * This script analyzes the build output and compares it against defined performance budgets.
 * It exits with code 1 if any budget with severity "error" is exceeded.
 * 
 * Usage:
 *   npx tsx scripts/check-performance-budget.ts
 *   npx tsx scripts/check-performance-budget.ts --build-dir ./dist
 *   npx tsx scripts/check-performance-budget.ts --config ./custom-budget.json
 */

import * as fs from 'fs';
import * as path from 'path';
import { createGzip } from 'zlib';
import { promisify } from 'util';
import { pipeline } from 'stream';

const pump = promisify(pipeline);

// Types
interface BudgetConfig {
  name: string;
  description: string;
  limit: number;
  unit: string;
  gzip: boolean;
  severity: 'error' | 'warning';
  patterns: string[];
}

interface PerformanceBudget {
  name: string;
  version: string;
  description: string;
  budgets: Record<string, BudgetConfig>;
  options: {
    buildDir: string;
    excludePatterns: string[];
    failOnError: boolean;
    showDetails: boolean;
    generateReport: boolean;
  };
}

interface FileStats {
  path: string;
  size: number;
  gzipSize: number;
  type: string;
}

interface BudgetResult {
  name: string;
  description: string;
  limit: number;
  actual: number;
  unit: string;
  severity: 'error' | 'warning';
  passed: boolean;
  files: FileStats[];
  percentage: number;
}

interface CheckReport {
  timestamp: string;
  summary: {
    totalFiles: number;
    totalSize: number;
    totalGzipSize: number;
    budgetsChecked: number;
    passed: number;
    failed: number;
    warnings: number;
    errors: number;
  };
  results: BudgetResult[];
  fileDetails: FileStats[];
}

// Utility functions
function formatBytes(bytes: number, decimals = 2): string {
  if (bytes === 0) return '0 B';
  const k = 1024;
  const dm = decimals < 0 ? 0 : decimals;
  const sizes = ['B', 'KB', 'MB', 'GB'];
  const i = Math.floor(Math.log(bytes) / Math.log(k));
  return `${parseFloat((bytes / Math.pow(k, i)).toFixed(dm))} ${sizes[i]}`;
}

function formatPercentage(value: number, total: number): string {
  return `${((value / total) * 100).toFixed(1)}%`;
}

async function getGzipSize(filePath: string): Promise<number> {
  const tmpFile = `${filePath}.gz.tmp`;
  const source = fs.createReadStream(filePath);
  const destination = fs.createWriteStream(tmpFile);
  const gzip = createGzip();
  
  try {
    await pump(source, gzip, destination);
    const stats = fs.statSync(tmpFile);
    fs.unlinkSync(tmpFile);
    return stats.size;
  } catch (error) {
    const message = error instanceof Error ? error.message : String(error);
    console.error('Failed to calculate gzip size:', message);
    try {
      fs.unlinkSync(tmpFile);
    } catch {
      // ignore
    }
    return fs.statSync(filePath).size;
  }
}

function matchesPattern(filePath: string, patterns: string[]): boolean {
  const fileName = path.basename(filePath);
  return patterns.some(pattern => {
    // Simple glob matching
    const regex = new RegExp(
      '^' + pattern
        .replace(/\*\*/g, '<<<DOUBLESTAR>>>')
        .replace(/\*/g, '[^/]*')
        .replace(/<<<DOUBLESTAR>>>/g, '.*')
        .replace(/\?/g, '.')
        + '$'
    );
    return regex.test(filePath) || regex.test(fileName);
  });
}

function getFileType(filePath: string): string {
  const ext = path.extname(filePath).toLowerCase();
  const typeMap: Record<string, string> = {
    '.js': 'javascript',
    '.mjs': 'javascript',
    '.css': 'css',
    '.png': 'image',
    '.jpg': 'image',
    '.jpeg': 'image',
    '.gif': 'image',
    '.svg': 'image',
    '.webp': 'image',
    '.woff2': 'font',
    '.woff': 'font',
    '.ttf': 'font',
    '.otf': 'font',
    '.eot': 'font',
  };
  return typeMap[ext] || 'other';
}

async function collectFiles(
  dir: string,
  excludePatterns: string[],
  relativePath = ''
): Promise<FileStats[]> {
  const files: FileStats[] = [];
  const entries = fs.readdirSync(dir, { withFileTypes: true });

  for (const entry of entries) {
    const fullPath = path.join(dir, entry.name);
    const relPath = path.join(relativePath, entry.name);

    if (matchesPattern(relPath, excludePatterns)) {
      continue;
    }

    if (entry.isDirectory()) {
      const subFiles = await collectFiles(fullPath, excludePatterns, relPath);
      files.push(...subFiles);
    } else {
      const size = fs.statSync(fullPath).size;
      const gzipSize = await getGzipSize(fullPath);
      files.push({
        path: relPath,
        size,
        gzipSize,
        type: getFileType(fullPath),
      });
    }
  }

  return files;
}

async function loadConfig(configPath: string): Promise<PerformanceBudget> {
  const content = fs.readFileSync(configPath, 'utf-8');
  return JSON.parse(content) as PerformanceBudget;
}

function checkBudget(
  budget: BudgetConfig,
  files: FileStats[]
): BudgetResult {
  const matchingFiles = files.filter(file => matchesPattern(file.path, budget.patterns));
  const actual = budget.gzip
    ? matchingFiles.reduce((sum, f) => sum + f.gzipSize, 0)
    : matchingFiles.reduce((sum, f) => sum + f.size, 0);

  return {
    name: budget.name,
    description: budget.description,
    limit: budget.limit,
    actual,
    unit: budget.unit,
    severity: budget.severity,
    passed: actual <= budget.limit,
    files: matchingFiles,
    percentage: (actual / budget.limit) * 100,
  };
}

function printResults(report: CheckReport, showDetails: boolean): void {
  console.log('\n' + '='.repeat(70));
  console.log('📊  Performance Budget Check Report');
  console.log('='.repeat(70));
  console.log(`Timestamp: ${report.timestamp}`);
  console.log('');

  // Summary
  console.log('📋  Summary:');
  console.log(`   Total Files: ${report.summary.totalFiles}`);
  console.log(`   Total Size: ${formatBytes(report.summary.totalSize)} (raw) / ${formatBytes(report.summary.totalGzipSize)} (gzip)`);
  console.log(`   Budgets Checked: ${report.summary.budgetsChecked}`);
  console.log(`   ✅ Passed: ${report.summary.passed}`);
  console.log(`   ⚠️  Warnings: ${report.summary.warnings}`);
  console.log(`   ❌ Errors: ${report.summary.errors}`);
  console.log('');

  // Budget Results
  console.log('📈  Budget Results:');
  console.log('-'.repeat(70));

  for (const result of report.results) {
    const currentConfig = getBudgetConfig();
    const icon = result.passed ? '✅' : (result.severity === 'error' ? '❌' : '⚠️');
    const status = result.passed ? 'PASS' : (result.severity === 'error' ? 'FAIL' : 'WARN');
    const sizeStr = currentConfig.budgets[Object.keys(currentConfig.budgets).find(k => currentConfig.budgets[k].name === result.name) || '']?.gzip
      ? `${formatBytes(result.actual)} (gzip)`
      : formatBytes(result.actual);
    const limitStr = currentConfig.budgets[Object.keys(currentConfig.budgets).find(k => currentConfig.budgets[k].name === result.name) || '']?.gzip
      ? `${formatBytes(result.limit)} (gzip)`
      : formatBytes(result.limit);

    console.log(`${icon} [${status}] ${result.name}`);
    console.log(`   ${result.description}`);
    console.log(`   Usage: ${sizeStr} / ${limitStr} (${formatPercentage(result.actual, result.limit)})`);

    if (!result.passed) {
      const overBy = result.actual - result.limit;
      console.log(`   Over by: ${formatBytes(overBy)}`);
    }

    if (showDetails && result.files.length > 0) {
      console.log(`   Files (${result.files.length}):`);
      // Sort by size descending
      const sortedFiles = [...result.files].sort((a, b) => b.size - a.size);
      const topFiles = sortedFiles.slice(0, 10);
      for (const file of topFiles) {
        const fileSize = currentConfig.budgets[Object.keys(currentConfig.budgets).find(k => currentConfig.budgets[k].name === result.name) || '']?.gzip
          ? file.gzipSize
          : file.size;
        console.log(`     • ${file.path}: ${formatBytes(fileSize)}`);
      }
      if (sortedFiles.length > 10) {
        console.log(`     ... and ${sortedFiles.length - 10} more files`);
      }
    }
    console.log('');
  }

  console.log('='.repeat(70));
}

let budgetConfig: PerformanceBudget | null = null;

function getBudgetConfig(): PerformanceBudget {
  if (!budgetConfig) {
    throw new Error('Budget configuration has not been loaded');
  }
  return budgetConfig;
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const scriptDir = process.cwd();
  let configPath = path.join(scriptDir, 'scripts', 'performance-budget.json');
  let buildDir: string | null = null;

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--config' && args[i + 1]) {
      configPath = path.resolve(args[i + 1]);
      i++;
    } else if (args[i] === '--build-dir' && args[i + 1]) {
      buildDir = path.resolve(args[i + 1]);
      i++;
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
Performance Budget Checker

Usage:
  npx tsx scripts/check-performance-budget.ts [options]

Options:
  --config <path>      Path to budget configuration file (default: ./scripts/performance-budget.json)
  --build-dir <path>   Path to build directory (overrides config)
  --help, -h           Show this help message

Examples:
  npx tsx scripts/check-performance-budget.ts
  npx tsx scripts/check-performance-budget.ts --build-dir ./dist
  npx tsx scripts/check-performance-budget.ts --config ./custom-budget.json
`);
      return 0;
    }
  }

  // Load configuration
  console.log(`📖 Loading configuration from: ${configPath}`);
  if (!fs.existsSync(configPath)) {
    console.error(`❌ Configuration file not found: ${configPath}`);
    return 1;
  }

  budgetConfig = await loadConfig(configPath);
  buildDir = buildDir || budgetConfig.options.buildDir;

  console.log(`🏗️  Build directory: ${buildDir}`);

  if (!fs.existsSync(buildDir)) {
    console.error(`❌ Build directory not found: ${buildDir}`);
    console.error('   Please run "npm run build" first.');
    return 1;
  }

  // Collect files
  console.log('🔍 Analyzing build output...');
  const files = await collectFiles(buildDir, budgetConfig.options.excludePatterns);

  if (files.length === 0) {
    console.warn('⚠️  No files found in build directory');
    return 0;
  }

  console.log(`   Found ${files.length} files`);

  // Check budgets
  const results: BudgetResult[] = [];
  for (const [, budget] of Object.entries(budgetConfig.budgets)) {
    const result = checkBudget(budget, files);
    results.push(result);
  }

  // Generate report
  const totalSize = files.reduce((sum, f) => sum + f.size, 0);
  const totalGzipSize = files.reduce((sum, f) => sum + f.gzipSize, 0);
  const failedCount = results.filter(r => !r.passed && r.severity === 'error').length;
  const warningCount = results.filter(r => !r.passed && r.severity === 'warning').length;

  const report: CheckReport = {
    timestamp: new Date().toISOString(),
    summary: {
      totalFiles: files.length,
      totalSize,
      totalGzipSize,
      budgetsChecked: results.length,
      passed: results.filter(r => r.passed).length,
      failed: failedCount,
      warnings: warningCount,
      errors: failedCount,
    },
    results,
    fileDetails: files,
  };

  // Print results
  printResults(report, budgetConfig.options.showDetails);

  // Generate JSON report if enabled
  if (budgetConfig.options.generateReport) {
    const reportPath = path.join(buildDir, 'performance-budget-report.json');
    fs.writeFileSync(reportPath, JSON.stringify(report, null, 2));
    console.log(`📄 Report saved to: ${reportPath}`);
  }

  // Exit with appropriate code
  if (failedCount > 0 && budgetConfig.options.failOnError) {
    console.log('\n❌ Performance budget check FAILED\n');
    return 1;
  }

  if (warningCount > 0) {
    console.log('\n⚠️  Performance budget check PASSED with warnings\n');
  } else {
    console.log('\n✅ All performance budgets passed!\n');
  }

  return 0;
}

main()
  .then(code => process.exit(code))
  .catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
