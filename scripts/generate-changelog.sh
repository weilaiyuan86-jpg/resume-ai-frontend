#!/bin/bash

# 自动更新日志生成脚本
# Auto Changelog Generator Script
# 用法：bash scripts/generate-changelog.sh "修改描述"

set -e

echo "======================================"
echo "  自动生成更新日志"
echo "  Auto Changelog Generator"
echo "======================================"
echo ""

# 检查参数
if [ -z "$1" ]; then
  echo -e "${RED}❌ 错误：请提供修改描述${NC}"
  echo "用法：bash scripts/generate-changelog.sh \"修改描述\""
  echo "示例：bash scripts/generate-changelog.sh \"修复 AI 面试页面会员权益限制\""
  exit 1
fi

CHANGELOG_DESC="$1"
TIMESTAMP=$(date +"%Y-%m-%d %H:%M:%S")
VERSION_FILE="backend/src/version.json"
CHANGELOG_DIR="backend/src/changelog"
CHANGELOG_FILE="$CHANGELOG_DIR/changelog.json"

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}📝 修改描述：${CHANGELOG_DESC}${NC}"
echo -e "${YELLOW}📅 时间戳：${TIMESTAMP}${NC}"
echo ""

# 1. 创建更新日志目录
echo "1. 创建更新日志目录..."
mkdir -p "$CHANGELOG_DIR"
echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 2. 读取当前版本号
echo "2. 读取当前版本号..."
if [ -f "$VERSION_FILE" ]; then
  CURRENT_VERSION=$(cat "$VERSION_FILE" | grep '"version"' | cut -d'"' -f4)
  echo "当前版本：$CURRENT_VERSION"
  
  # 版本号递增（patch version）
  MAJOR=$(echo $CURRENT_VERSION | cut -d'.' -f1)
  MINOR=$(echo $CURRENT_VERSION | cut -d'.' -f2)
  PATCH=$(echo $CURRENT_VERSION | cut -d'.' -f3)
  NEW_PATCH=$((PATCH + 1))
  NEW_VERSION="$MAJOR.$MINOR.$NEW_PATCH"
else
  echo "版本文件不存在，创建初始版本..."
  MAJOR=1
  MINOR=0
  PATCH=0
  NEW_VERSION="1.0.1"
fi

echo "新版本：$NEW_VERSION"
echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 3. 更新版本文件
echo "3. 更新版本文件..."
cat > "$VERSION_FILE" << EOF
{
  "version": "$NEW_VERSION",
  "buildDate": "$TIMESTAMP",
  "environment": "production"
}
EOF
echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 4. 读取更新日志
echo "4. 读取更新日志..."
if [ -f "$CHANGELOG_FILE" ]; then
  echo "更新日志文件已存在"
  OLD_CHANGELOG=$(cat "$CHANGELOG_FILE")
else
  echo "创建新的更新日志文件..."
  OLD_CHANGELOG='{"changelog": []}'
fi
echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 5. 添加新的更新记录
echo "5. 添加新的更新记录..."

# 使用 Node.js 处理 JSON
node << NODE_SCRIPT
const fs = require('fs');

const changelogFile = '$CHANGELOG_FILE';
const version = '$NEW_VERSION';
const timestamp = '$TIMESTAMP';
const description = '$CHANGELOG_DESC';

// 读取现有更新日志
let changelog = { changelog: [] };
if (fs.existsSync(changelogFile)) {
  try {
    changelog = JSON.parse(fs.readFileSync(changelogFile, 'utf8'));
  } catch (e) {
    console.log('更新日志文件格式错误，创建新的...');
  }
}

// 创建新记录
const newEntry = {
  version: version,
  date: timestamp,
  description: description,
  type: 'feature',
  author: 'system'
};

// 添加到开头
changelog.changelog.unshift(newEntry);

// 限制记录数量（保留最近 100 条）
if (changelog.changelog.length > 100) {
  changelog.changelog = changelog.changelog.slice(0, 100);
}

// 写回文件
fs.writeFileSync(changelogFile, JSON.stringify(changelog, null, 2), 'utf8');

console.log('更新记录已添加');
NODE_SCRIPT

echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 6. 生成 MD 文件
echo "6. 生成 MD 文件..."
MD_FILE="CHANGELOG_v${NEW_VERSION}.md"

cat > "$MD_FILE" << EOF
# 更新日志 v$NEW_VERSION

**发布日期：** $TIMESTAMP  
**版本：** v$NEW_VERSION  

---

## 📝 更新内容

### 本次修改

$CHANGELOG_DESC

---

## 📋 修改文件

待补充...

---

## 🚀 部署说明

1. 更新版本号：✅ 已完成
2. 更新更新日志：✅ 已完成
3. 部署到生产环境：待执行

---

**生成时间：** $TIMESTAMP  
**自动生成：** ✅
EOF

echo -e "${GREEN}✅ 完成：$MD_FILE${NC}"
echo ""

# 7. 更新后端 API 缓存
echo "7. 更新后端 API 缓存..."
node << NODE_SCRIPT
const fs = require('fs');
const path = require('path');

const changelogFile = '$CHANGELOG_FILE';
const versionFile = '$VERSION_FILE';
const apiCacheFile = 'backend/src/api/changelog/cache.json';

// 确保缓存目录存在
const cacheDir = path.dirname(apiCacheFile);
if (!fs.existsSync(cacheDir)) {
  fs.mkdirSync(cacheDir, { recursive: true });
}

// 读取更新日志和版本
const changelog = JSON.parse(fs.readFileSync(changelogFile, 'utf8'));
const version = JSON.parse(fs.readFileSync(versionFile, 'utf8'));

// 写入缓存
const cache = {
  updatedAt: '$TIMESTAMP',
  version: version.version,
  changelog: changelog.changelog
};

fs.writeFileSync(apiCacheFile, JSON.stringify(cache, null, 2), 'utf8');

console.log('API 缓存已更新');
NODE_SCRIPT

echo -e "${GREEN}✅ 完成${NC}"
echo ""

# 8. 输出摘要
echo "======================================"
echo -e "${GREEN}  更新日志生成完成！${NC}"
echo "======================================"
echo ""
echo "📊 更新摘要："
echo "  版本号：$CURRENT_VERSION → $NEW_VERSION"
echo "  修改描述：$CHANGELOG_DESC"
echo "  时间戳：$TIMESTAMP"
echo ""
echo "📁 生成的文件："
echo "  - $VERSION_FILE"
echo "  - $CHANGELOG_FILE"
echo "  - $MD_FILE"
echo "  - backend/src/api/changelog/cache.json"
echo ""
echo "📝 下一步："
echo "  1. 查看生成的 MD 文件：cat $MD_FILE"
echo "  2. 查看更新日志：cat $CHANGELOG_FILE"
echo "  3. 查看版本号：cat $VERSION_FILE"
echo "  4. 提交代码：git add . && git commit -m \"chore: v$NEW_VERSION - $CHANGELOG_DESC\""
echo ""
