#!/usr/bin/env node
/**
 * 数据库迁移脚本
 * 按顺序执行所有待执行的迁移文件
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { query } from '../src/database/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

const MIGRATIONS_DIR = path.join(__dirname, '../src/database/migrations');

async function ensureMigrationsTable() {
  await query(`
    CREATE TABLE IF NOT EXISTS schema_migrations (
      id SERIAL PRIMARY KEY,
      filename VARCHAR(255) NOT NULL UNIQUE,
      executed_at TIMESTAMPTZ DEFAULT NOW()
    )
  `);
}

async function getExecutedMigrations() {
  const result = await query('SELECT filename FROM schema_migrations');
  return new Set(result.rows.map(row => row.filename));
}

async function executeMigration(filename, filepath) {
  console.log(`📝 执行迁移: ${filename}`);
  
  const content = await fs.readFile(filepath, 'utf-8');
  
  // 分割多个SQL语句（简单处理）
  const statements = content
    .split(';')
    .map(s => s.trim())
    .filter(s => s.length > 0 && !s.startsWith('--'));
  
  for (const statement of statements) {
    if (statement) {
      await query(statement);
    }
  }
  
  await query(
    'INSERT INTO schema_migrations (filename) VALUES ($1)',
    [filename]
  );
  
  console.log(`✅ 完成: ${filename}\n`);
}

async function runMigrations() {
  console.log('🚀 开始数据库迁移...\n');
  
  try {
    await ensureMigrationsTable();
    
    const executedMigrations = await getExecutedMigrations();
    const files = await fs.readdir(MIGRATIONS_DIR);
    
    // 按文件名排序（序号顺序）
    const migrationFiles = files
      .filter(f => f.endsWith('.sql'))
      .sort();
    
    console.log(`📂 发现 ${migrationFiles.length} 个迁移文件`);
    console.log(`✅ 已执行 ${executedMigrations.size} 个迁移\n`);
    
    let executed = 0;
    let skipped = 0;
    
    for (const filename of migrationFiles) {
      if (executedMigrations.has(filename)) {
        console.log(`⏭️  跳过已执行: ${filename}`);
        skipped++;
        continue;
      }
      
      const filepath = path.join(MIGRATIONS_DIR, filename);
      await executeMigration(filename, filepath);
      executed++;
    }
    
    console.log('\n📊 迁移完成:');
    console.log(`   新增执行: ${executed} 个`);
    console.log(`   跳过: ${skipped} 个`);
    console.log(`   总计: ${migrationFiles.length} 个迁移文件\n`);
    
    process.exit(0);
  } catch (error) {
    console.error('\n❌ 迁移失败:', error.message);
    process.exit(1);
  }
}

runMigrations();
