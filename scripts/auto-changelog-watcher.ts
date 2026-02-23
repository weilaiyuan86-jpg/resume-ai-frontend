/**
 * Git Hook 自动更新日志
 * 监听文件变化自动生成更新日志
 */

import { watch, existsSync, readFileSync, writeFileSync } from 'fs';
import { execSync } from 'child_process';
import path from 'path';

const WATCH_DIRS = [
  'src/pages',
  'src/components',
  'src/hooks',
  'backend/src/api',
];

const CHANGELOG_SCRIPT = 'scripts/generate-changelog.sh';
const LAST_COMMIT_FILE = '.last_commit_hash';

// 获取当前 Git commit hash
function getCurrentCommitHash(): string {
  try {
    return execSync('git rev-parse HEAD').toString().trim();
  } catch {
    return '';
  }
}

// 获取上次 commit hash
function getLastCommitHash(): string {
  if (existsSync(LAST_COMMIT_FILE)) {
    return readFileSync(LAST_COMMIT_FILE, 'utf8').trim();
  }
  return '';
}

// 保存当前 commit hash
function saveCurrentCommitHash(hash: string) {
  writeFileSync(LAST_COMMIT_FILE, hash);
}

// 获取 commit 消息
function getCommitMessage(hash: string): string {
  try {
    return execSync(`git log -1 --pretty=%B ${hash}`).toString().trim();
  } catch {
    return 'Auto update';
  }
}

// 检查文件变化
function checkFileChanges(): boolean {
  const lastHash = getLastCommitHash();
  const currentHash = getCurrentCommitHash();
  
  if (!lastHash || lastHash !== currentHash) {
    return true;
  }
  
  return false;
}

// 生成更新日志
function generateChangelog() {
  const currentHash = getCurrentCommitHash();
  const lastHash = getLastCommitHash();
  
  if (!lastHash || lastHash !== currentHash) {
    // 获取 commit 消息
    const message = getCommitMessage(currentHash);
    
    console.log('📝 检测到新的提交，生成更新日志...');
    console.log('Commit:', message);
    
    try {
      // 执行生成脚本
      execSync(`bash ${CHANGELOG_SCRIPT} "${message}"`, {
        stdio: 'inherit',
      });
      
      // 保存当前 commit hash
      saveCurrentCommitHash(currentHash);
      
      console.log('✅ 更新日志生成完成！');
    } catch (error) {
      console.error('❌ 生成更新日志失败:', error);
    }
  }
}

// 监听 Git 变化
function watchGitChanges() {
  console.log('👀 开始监听 Git 变化...');
  
  // 每 5 秒检查一次
  setInterval(() => {
    if (checkFileChanges()) {
      generateChangelog();
    }
  }, 5000);
  
  // 监听工作目录
  WATCH_DIRS.forEach(dir => {
    const fullPath = path.join(process.cwd(), dir);
    try {
      watch(fullPath, { recursive: true }, (eventType, filename) => {
        if (filename && filename.endsWith('.tsx') || filename.endsWith('.ts')) {
          console.log(`📝 检测到文件变化：${dir}/${filename}`);
          setTimeout(generateChangelog, 1000); // 延迟 1 秒执行
        }
      });
      console.log(`✅ 监听目录：${dir}`);
    } catch (error) {
      console.error(`❌ 无法监听目录 ${dir}:`, error);
    }
  });
}

// 初始化
console.log('🚀 自动更新日志监听器启动');
console.log('📂 监听目录:', WATCH_DIRS.join(', '));
console.log('⏱️  检查间隔：5 秒');
console.log('');

watchGitChanges();
