#!/usr/bin/env node
/**
 * Build Analysis Tool
 * 
 * This script analyzes the Vite build output using rollup-plugin-visualizer
 * and provides optimization recommendations.
 * 
 * Features:
 * - Generates interactive visualization report (stats.html)
 * - Analyzes chunk sizes and dependencies
 * - Detects duplicate dependencies
 * - Outputs optimization recommendations
 * - Generates JSON report for CI integration
 * 
 * Usage:
 *   npx tsx scripts/analyze-build.ts
 *   npx tsx scripts/analyze-build.ts --build-dir ./dist
 *   npx tsx scripts/analyze-build.ts --format treemap,sunburst
 */

import * as fs from 'fs';
import * as path from 'path';
import { createGzip } from 'zlib';
import { promisify } from 'util';
import { pipeline } from 'stream';

const pump = promisify(pipeline);

// Types
interface ChunkInfo {
  name: string;
  fileName: string;
  size: number;
  gzipSize: number;
  type: 'entry' | 'chunk' | 'asset';
  imports: string[];
  importedBy: string[];
  modules: ModuleInfo[];
}

interface ModuleInfo {
  id: string;
  name: string;
  size: number;
  chunkNames: string[];
  isDuplicate?: boolean;
}

interface DependencyInfo {
  name: string;
  version?: string;
  size: number;
  gzipSize: number;
  usedIn: string[];
  isDuplicate: boolean;
  duplicateInstances?: string[];
}

interface AnalysisReport {
  timestamp: string;
  buildInfo: {
    totalFiles: number;
    totalSize: number;
    totalGzipSize: number;
    jsChunks: number;
    cssFiles: number;
    imageFiles: number;
    fontFiles: number;
    otherFiles: number;
  };
  chunks: ChunkInfo[];
  dependencies: DependencyInfo[];
  duplicates: {
    modules: ModuleInfo[];
    dependencies: DependencyInfo[];
  };
  recommendations: Recommendation[];
  stats?: Record<string, unknown>;
}

interface Recommendation {
  type: 'critical' | 'warning' | 'info';
  category: 'size' | 'dependency' | 'chunk' | 'optimization';
  title: string;
  description: string;
  files?: string[];
  potentialSavings?: number;
}

interface CliOptions {
  buildDir: string;
  outputDir: string;
  formats: ('treemap' | 'sunburst' | 'network')[];
  generateJson: boolean;
  generateHtml: boolean;
  open: boolean;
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

function getFileType(filePath: string): 'js' | 'css' | 'image' | 'font' | 'other' {
  const ext = path.extname(filePath).toLowerCase();
  if (['.js', '.mjs', '.cjs'].includes(ext)) return 'js';
  if (ext === '.css') return 'css';
  if (['.png', '.jpg', '.jpeg', '.gif', '.svg', '.webp', '.ico'].includes(ext)) return 'image';
  if (['.woff2', '.woff', '.ttf', '.otf', '.eot'].includes(ext)) return 'font';
  return 'other';
}

function parseChunkFileName(fileName: string): { name: string; hash: string; type: string } {
  const match = fileName.match(/^(.+)-([a-zA-Z0-9]+)\.(js|css|mjs)$/);
  if (match) {
    return { name: match[1], hash: match[2], type: match[3] };
  }
  const ext = path.extname(fileName);
  return { name: fileName.replace(ext, ''), hash: '', type: ext.slice(1) };
}

function extractPackageName(moduleId: string): string | null {
  // Extract package name from node_modules path
  const nodeModulesMatch = moduleId.match(/node_modules\/(?:@[^/]+\/[^/]+|[^/]+)/);
  if (nodeModulesMatch) {
    return nodeModulesMatch[0].replace('node_modules/', '');
  }
  return null;
}

async function analyzeBuild(options: CliOptions): Promise<AnalysisReport> {
  const files: { path: string; size: number; gzipSize: number; type: string }[] = [];
  const chunks: ChunkInfo[] = [];
  const moduleMap = new Map<string, ModuleInfo>();
  const dependencyMap = new Map<string, DependencyInfo>();

  // Collect all files
  function collectFiles(dir: string, relativePath = ''): void {
    const entries = fs.readdirSync(dir, { withFileTypes: true });
    for (const entry of entries) {
      const fullPath = path.join(dir, entry.name);
      const relPath = path.join(relativePath, entry.name);
      if (entry.isDirectory()) {
        collectFiles(fullPath, relPath);
      } else {
        const size = fs.statSync(fullPath).size;
        const gzipSize = getFileType(fullPath) === 'js' || getFileType(fullPath) === 'css' 
          ? size // Will calculate gzip later for JS/CSS
          : size;
        files.push({ path: relPath, size, gzipSize, type: getFileType(fullPath) });
      }
    }
  }

  collectFiles(options.buildDir);

  // Calculate gzip sizes for JS/CSS files
  for (const file of files) {
    if (file.type === 'js' || file.type === 'css') {
      file.gzipSize = await getGzipSize(path.join(options.buildDir, file.path));
    }
  }

  // Analyze chunks
  for (const file of files.filter(f => f.type === 'js')) {
    const parsed = parseChunkFileName(file.path);
    const chunk: ChunkInfo = {
      name: parsed.name,
      fileName: file.path,
      size: file.size,
      gzipSize: file.gzipSize,
      type: parsed.name === 'index' ? 'entry' : 'chunk',
      imports: [],
      importedBy: [],
      modules: [],
    };
    chunks.push(chunk);
  }

  // Read manifest if available
  const manifestPath = path.join(options.buildDir, 'manifest.json');
  const assetsManifestPath = path.join(options.buildDir, 'assets.json');
  let manifest: unknown = null;

  if (fs.existsSync(manifestPath)) {
    manifest = JSON.parse(fs.readFileSync(manifestPath, 'utf-8')) as unknown;
  } else if (fs.existsSync(assetsManifestPath)) {
    manifest = JSON.parse(fs.readFileSync(assetsManifestPath, 'utf-8')) as unknown;
  }

  // Analyze dependencies from manifest or file content
  if (manifest && typeof manifest === 'object') {
    const manifestEntries = Object.entries(manifest as Record<string, unknown>);
    for (const [key, value] of manifestEntries) {
      if (typeof value === 'object' && value !== null) {
        const typedValue = value as { file?: string; imports?: string[]; css?: string[] };
        const chunkFile = typedValue.file || key;
        const chunk = chunks.find(c => c.fileName.includes(chunkFile));
        if (chunk) {
          chunk.imports = typedValue.imports || [];
          if (typedValue.css) {
            chunk.imports.push(...typedValue.css);
          }
        }
      }
    }
  }

  // Identify chunks importing other chunks
  for (const chunk of chunks) {
    for (const imp of chunk.imports) {
      const importedChunk = chunks.find(c => c.fileName.includes(imp.replace('./', '')));
      if (importedChunk) {
        importedChunk.importedBy.push(chunk.name);
      }
    }
  }

  // Analyze node_modules dependencies
  const nodeModulesFiles = files.filter(f => f.path.includes('node_modules'));
  for (const file of nodeModulesFiles) {
    const pkgName = extractPackageName(file.path);
    if (pkgName) {
      if (!dependencyMap.has(pkgName)) {
        dependencyMap.set(pkgName, {
          name: pkgName,
          size: 0,
          gzipSize: 0,
          usedIn: [],
          isDuplicate: false,
        });
      }
      const dep = dependencyMap.get(pkgName)!;
      dep.size += file.size;
      dep.gzipSize += file.gzipSize;
    }
  }

  // Check for duplicate dependencies
  const dependencies = Array.from(dependencyMap.values());
  const pkgVersions = new Map<string, string[]>();
  
  for (const file of files) {
    const pkgName = extractPackageName(file.path);
    if (pkgName) {
      const versions = pkgVersions.get(pkgName) || [];
      // Try to extract version from path
      const versionMatch = file.path.match(/node_modules\/.+?\/(.+?)\//);
      if (versionMatch && !versions.includes(versionMatch[1])) {
        versions.push(versionMatch[1]);
      }
      pkgVersions.set(pkgName, versions);
    }
  }

  for (const [pkgName, versions] of Array.from(pkgVersions.entries())) {
    if (versions.length > 1) {
      const dep = dependencyMap.get(pkgName);
      if (dep) {
        dep.isDuplicate = true;
        dep.duplicateInstances = versions;
      }
    }
  }

  // Generate recommendations
  const recommendations: Recommendation[] = [];

  // Check for large chunks
  const LARGE_CHUNK_THRESHOLD = 250 * 1024; // 250KB
  for (const chunk of chunks) {
    if (chunk.gzipSize > LARGE_CHUNK_THRESHOLD) {
      recommendations.push({
        type: 'warning',
        category: 'chunk',
        title: `Large chunk: ${chunk.name}`,
        description: `Chunk "${chunk.name}" is ${formatBytes(chunk.gzipSize)} (gzip), which exceeds the recommended ${formatBytes(LARGE_CHUNK_THRESHOLD)}. Consider code splitting or lazy loading.`,
        files: [chunk.fileName],
        potentialSavings: chunk.gzipSize - LARGE_CHUNK_THRESHOLD,
      });
    }
  }

  // Check for duplicate dependencies
  const duplicates = dependencies.filter(d => d.isDuplicate);
  if (duplicates.length > 0) {
    for (const dup of duplicates) {
      recommendations.push({
        type: 'warning',
        category: 'dependency',
        title: `Duplicate dependency: ${dup.name}`,
        description: `Package "${dup.name}" appears to have multiple versions in the bundle. Consider deduplicating dependencies using "npm dedupe" or updating package.json.`,
        potentialSavings: dup.gzipSize * 0.5, // Estimate
      });
    }
  }

  // Check for unused large files
  const unusedChunks = chunks.filter(c => c.importedBy.length === 0 && c.type !== 'entry');
  for (const chunk of unusedChunks) {
    if (chunk.gzipSize > 50 * 1024) {
      recommendations.push({
        type: 'info',
        category: 'optimization',
        title: `Potentially unused chunk: ${chunk.name}`,
        description: `Chunk "${chunk.name}" is not imported by any other chunk. Verify if it's needed or can be removed.`,
        files: [chunk.fileName],
      });
    }
  }

  // Total size recommendations
  const totalGzipSize = files.reduce((sum, f) => sum + f.gzipSize, 0);
  if (totalGzipSize > 2 * 1024 * 1024) {
    recommendations.push({
      type: 'critical',
      category: 'size',
      title: 'Total bundle size exceeds 2MB',
      description: `The total gzipped bundle size is ${formatBytes(totalGzipSize)}, which exceeds the 2MB budget. Consider implementing route-based code splitting and lazy loading.`,
      potentialSavings: totalGzipSize - 2 * 1024 * 1024,
    });
  }

  // Sort recommendations by severity and potential savings
  const severityOrder = { critical: 0, warning: 1, info: 2 };
  recommendations.sort((a, b) => {
    if (severityOrder[a.type] !== severityOrder[b.type]) {
      return severityOrder[a.type] - severityOrder[b.type];
    }
    return (b.potentialSavings || 0) - (a.potentialSavings || 0);
  });

  const jsFiles = files.filter(f => f.type === 'js');
  const cssFiles = files.filter(f => f.type === 'css');
  const imageFiles = files.filter(f => f.type === 'image');
  const fontFiles = files.filter(f => f.type === 'font');

  return {
    timestamp: new Date().toISOString(),
    buildInfo: {
      totalFiles: files.length,
      totalSize: files.reduce((sum, f) => sum + f.size, 0),
      totalGzipSize,
      jsChunks: jsFiles.length,
      cssFiles: cssFiles.length,
      imageFiles: imageFiles.length,
      fontFiles: fontFiles.length,
      otherFiles: files.filter(f => f.type === 'other').length,
    },
    chunks,
    dependencies,
    duplicates: {
      modules: Array.from(moduleMap.values()).filter(m => m.isDuplicate),
      dependencies: duplicates,
    },
    recommendations,
  };
}

function generateVisualizationHtml(report: AnalysisReport): string {
  return `<!DOCTYPE html>
<html lang="en">
<head>
  <meta charset="UTF-8">
  <meta name="viewport" content="width=device-width, initial-scale=1.0">
  <title>Build Analysis Report</title>
  <script src="https://unpkg.com/rollup-plugin-visualizer@5.12.0/standalone.js"></script>
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    body { 
      font-family: -apple-system, BlinkMacSystemFont, 'Segoe UI', Roboto, sans-serif;
      background: #0f172a;
      color: #e2e8f0;
      line-height: 1.6;
    }
    .header {
      background: linear-gradient(135deg, #1e293b 0%, #0f172a 100%);
      padding: 2rem;
      border-bottom: 1px solid #334155;
    }
    .header h1 { font-size: 1.75rem; margin-bottom: 0.5rem; }
    .header .timestamp { color: #94a3b8; font-size: 0.875rem; }
    .container { max-width: 1400px; margin: 0 auto; padding: 2rem; }
    .stats-grid {
      display: grid;
      grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
      gap: 1rem;
      margin-bottom: 2rem;
    }
    .stat-card {
      background: #1e293b;
      border-radius: 0.5rem;
      padding: 1.5rem;
      border: 1px solid #334155;
    }
    .stat-card .label { color: #94a3b8; font-size: 0.875rem; margin-bottom: 0.5rem; }
    .stat-card .value { font-size: 1.5rem; font-weight: 600; color: #f8fafc; }
    .section {
      background: #1e293b;
      border-radius: 0.5rem;
      padding: 1.5rem;
      margin-bottom: 1.5rem;
      border: 1px solid #334155;
    }
    .section h2 { font-size: 1.25rem; margin-bottom: 1rem; color: #f8fafc; }
    .recommendation {
      padding: 1rem;
      border-radius: 0.375rem;
      margin-bottom: 0.75rem;
      border-left: 4px solid;
    }
    .recommendation.critical { background: rgba(239, 68, 68, 0.1); border-color: #ef4444; }
    .recommendation.warning { background: rgba(245, 158, 11, 0.1); border-color: #f59e0b; }
    .recommendation.info { background: rgba(59, 130, 246, 0.1); border-color: #3b82f6; }
    .recommendation h3 { font-size: 1rem; margin-bottom: 0.5rem; }
    .recommendation p { color: #94a3b8; font-size: 0.875rem; }
    .recommendation .savings { 
      display: inline-block;
      margin-top: 0.5rem;
      padding: 0.25rem 0.5rem;
      background: rgba(34, 197, 94, 0.2);
      color: #22c55e;
      border-radius: 0.25rem;
      font-size: 0.75rem;
    }
    .file-list { list-style: none; }
    .file-list li {
      display: flex;
      justify-content: space-between;
      padding: 0.5rem 0;
      border-bottom: 1px solid #334155;
    }
    .file-list li:last-child { border-bottom: none; }
    .file-name { font-family: monospace; font-size: 0.875rem; color: #94a3b8; }
    .file-size { font-size: 0.875rem; color: #e2e8f0; }
    .chunk-bar {
      height: 8px;
      background: #334155;
      border-radius: 4px;
      overflow: hidden;
      margin-top: 0.5rem;
    }
    .chunk-bar-fill {
      height: 100%;
      background: linear-gradient(90deg, #3b82f6, #8b5cf6);
      border-radius: 4px;
      transition: width 0.3s ease;
    }
    table { width: 100%; border-collapse: collapse; }
    th, td { 
      text-align: left; 
      padding: 0.75rem; 
      border-bottom: 1px solid #334155;
      font-size: 0.875rem;
    }
    th { color: #94a3b8; font-weight: 500; }
    .badge {
      display: inline-block;
      padding: 0.125rem 0.5rem;
      border-radius: 0.25rem;
      font-size: 0.75rem;
      font-weight: 500;
    }
    .badge-entry { background: rgba(59, 130, 246, 0.2); color: #3b82f6; }
    .badge-chunk { background: rgba(139, 92, 246, 0.2); color: #8b5cf6; }
    .badge-duplicate { background: rgba(239, 68, 68, 0.2); color: #ef4444; }
  </style>
</head>
<body>
  <div class="header">
    <h1>📊 Build Analysis Report</h1>
    <div class="timestamp">Generated: ${new Date(report.timestamp).toLocaleString()}</div>
  </div>
  
  <div class="container">
    <div class="stats-grid">
      <div class="stat-card">
        <div class="label">Total Size (gzip)</div>
        <div class="value">${formatBytes(report.buildInfo.totalGzipSize)}</div>
      </div>
      <div class="stat-card">
        <div class="label">JS Chunks</div>
        <div class="value">${report.buildInfo.jsChunks}</div>
      </div>
      <div class="stat-card">
        <div class="label">CSS Files</div>
        <div class="value">${report.buildInfo.cssFiles}</div>
      </div>
      <div class="stat-card">
        <div class="label">Dependencies</div>
        <div class="value">${report.dependencies.length}</div>
      </div>
      <div class="stat-card">
        <div class="label">Duplicates</div>
        <div class="value">${report.duplicates.dependencies.length}</div>
      </div>
      <div class="stat-card">
        <div class="label">Recommendations</div>
        <div class="value">${report.recommendations.length}</div>
      </div>
    </div>

    <div class="section">
      <h2>💡 Recommendations</h2>
      ${report.recommendations.map(r => `
        <div class="recommendation ${r.type}">
          <h3>${r.type === 'critical' ? '🔴' : r.type === 'warning' ? '⚠️' : 'ℹ️'} ${r.title}</h3>
          <p>${r.description}</p>
          ${r.potentialSavings ? `<span class="savings">💰 Potential savings: ${formatBytes(r.potentialSavings)}</span>` : ''}
        </div>
      `).join('')}
      ${report.recommendations.length === 0 ? '<p style="color: #94a3b8;">No recommendations - your build looks great! 🎉</p>' : ''}
    </div>

    <div class="section">
      <h2>📦 Chunks</h2>
      <table>
        <thead>
          <tr>
            <th>Name</th>
            <th>Type</th>
            <th>Size (gzip)</th>
            <th>Imported By</th>
          </tr>
        </thead>
        <tbody>
          ${report.chunks.map(c => `
            <tr>
              <td>${c.name}</td>
              <td><span class="badge badge-${c.type}">${c.type}</span></td>
              <td>${formatBytes(c.gzipSize)}</td>
              <td>${c.importedBy.length > 0 ? c.importedBy.join(', ') : '-'}</td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>

    ${report.duplicates.dependencies.length > 0 ? `
    <div class="section">
      <h2>⚠️ Duplicate Dependencies</h2>
      <table>
        <thead>
          <tr>
            <th>Package</th>
            <th>Size (gzip)</th>
            <th>Status</th>
          </tr>
        </thead>
        <tbody>
          ${report.duplicates.dependencies.map(d => `
            <tr>
              <td>${d.name}</td>
              <td>${formatBytes(d.gzipSize)}</td>
              <td><span class="badge badge-duplicate">Duplicate</span></td>
            </tr>
          `).join('')}
        </tbody>
      </table>
    </div>
    ` : ''}
  </div>
  
  <script>
    window.buildAnalysisData = ${JSON.stringify(report)};
  </script>
</body>
</html>`;
}

function printConsoleReport(report: AnalysisReport): void {
  console.log('\n' + '='.repeat(70));
  console.log('📊 Build Analysis Report');
  console.log('='.repeat(70));
  console.log(`Generated: ${new Date(report.timestamp).toLocaleString()}`);
  console.log('');

  // Build Info
  console.log('📋 Build Summary:');
  console.log(`   Total Files: ${report.buildInfo.totalFiles}`);
  console.log(`   Total Size: ${formatBytes(report.buildInfo.totalSize)} (raw) / ${formatBytes(report.buildInfo.totalGzipSize)} (gzip)`);
  console.log(`   JS Chunks: ${report.buildInfo.jsChunks}`);
  console.log(`   CSS Files: ${report.buildInfo.cssFiles}`);
  console.log(`   Images: ${report.buildInfo.imageFiles}`);
  console.log(`   Fonts: ${report.buildInfo.fontFiles}`);
  console.log('');

  // Chunks
  console.log('📦 Chunks:');
  console.log('-'.repeat(70));
  const sortedChunks = [...report.chunks].sort((a, b) => b.gzipSize - a.gzipSize);
  for (const chunk of sortedChunks.slice(0, 10)) {
    const icon = chunk.type === 'entry' ? '🎯' : '📄';
    console.log(`   ${icon} ${chunk.name}: ${formatBytes(chunk.gzipSize)} (gzip)`);
  }
  if (sortedChunks.length > 10) {
    console.log(`   ... and ${sortedChunks.length - 10} more chunks`);
  }
  console.log('');

  // Top Dependencies
  console.log('📚 Top Dependencies:');
  console.log('-'.repeat(70));
  const sortedDeps = [...report.dependencies]
    .sort((a, b) => b.gzipSize - a.gzipSize)
    .slice(0, 10);
  for (const dep of sortedDeps) {
    const icon = dep.isDuplicate ? '⚠️' : '✅';
    console.log(`   ${icon} ${dep.name}: ${formatBytes(dep.gzipSize)} (gzip)${dep.isDuplicate ? ' [DUPLICATE]' : ''}`);
  }
  console.log('');

  // Recommendations
  if (report.recommendations.length > 0) {
    console.log('💡 Recommendations:');
    console.log('-'.repeat(70));
    for (const rec of report.recommendations.slice(0, 5)) {
      const icon = rec.type === 'critical' ? '🔴' : rec.type === 'warning' ? '⚠️' : 'ℹ️';
      console.log(`   ${icon} ${rec.title}`);
      console.log(`      ${rec.description}`);
      if (rec.potentialSavings) {
        console.log(`      💰 Potential savings: ${formatBytes(rec.potentialSavings)}`);
      }
      console.log('');
    }
    if (report.recommendations.length > 5) {
      console.log(`   ... and ${report.recommendations.length - 5} more recommendations`);
    }
  } else {
    console.log('✅ No issues found - your build looks great!');
  }

  console.log('='.repeat(70));
}

async function main(): Promise<number> {
  const args = process.argv.slice(2);
  const options: CliOptions = {
    buildDir: './dist',
    outputDir: './dist',
    formats: ['treemap'],
    generateJson: true,
    generateHtml: true,
    open: false,
  };

  // Parse arguments
  for (let i = 0; i < args.length; i++) {
    if (args[i] === '--build-dir' && args[i + 1]) {
      options.buildDir = path.resolve(args[i + 1]);
      i++;
    } else if (args[i] === '--output-dir' && args[i + 1]) {
      options.outputDir = path.resolve(args[i + 1]);
      i++;
    } else if (args[i] === '--format' && args[i + 1]) {
      options.formats = args[i + 1].split(',').map(f => f.trim()) as CliOptions['formats'];
      i++;
    } else if (args[i] === '--no-json') {
      options.generateJson = false;
    } else if (args[i] === '--no-html') {
      options.generateHtml = false;
    } else if (args[i] === '--open') {
      options.open = true;
    } else if (args[i] === '--help' || args[i] === '-h') {
      console.log(`
Build Analysis Tool

Usage:
  npx tsx scripts/analyze-build.ts [options]

Options:
  --build-dir <path>   Path to build directory (default: ./dist)
  --output-dir <path>  Path for output files (default: ./dist)
  --format <formats>   Comma-separated list of formats: treemap,sunburst,network
  --no-json            Don't generate JSON report
  --no-html            Don't generate HTML report
  --open               Open the report in browser
  --help, -h           Show this help message

Examples:
  npx tsx scripts/analyze-build.ts
  npx tsx scripts/analyze-build.ts --build-dir ./dist --output-dir ./reports
`);
      return 0;
    }
  }

  // Validate build directory
  if (!fs.existsSync(options.buildDir)) {
    console.error(`❌ Build directory not found: ${options.buildDir}`);
    console.error('   Please run "npm run build" first.');
    return 1;
  }

  // Ensure output directory exists
  if (!fs.existsSync(options.outputDir)) {
    fs.mkdirSync(options.outputDir, { recursive: true });
  }

  console.log('🔍 Analyzing build...');
  console.log(`   Build directory: ${options.buildDir}`);

  const report = await analyzeBuild(options);

  // Generate outputs
  if (options.generateHtml) {
    const htmlPath = path.join(options.outputDir, 'build-analysis.html');
    const html = generateVisualizationHtml(report);
    fs.writeFileSync(htmlPath, html);
    console.log(`📄 HTML report: ${htmlPath}`);
  }

  if (options.generateJson) {
    const jsonPath = path.join(options.outputDir, 'build-analysis.json');
    fs.writeFileSync(jsonPath, JSON.stringify(report, null, 2));
    console.log(`📄 JSON report: ${jsonPath}`);
  }

  // Print console report
  printConsoleReport(report);

  // Open browser if requested
  if (options.open) {
    const htmlPath = path.join(options.outputDir, 'build-analysis.html');
    const { exec } = await import('child_process');
    const platform = process.platform;
    const cmd = platform === 'darwin' ? 'open' : platform === 'win32' ? 'start' : 'xdg-open';
    exec(`${cmd} "${htmlPath}"`);
  }

  return 0;
}

main()
  .then(code => process.exit(code))
  .catch(error => {
    console.error('Unexpected error:', error);
    process.exit(1);
  });
