#!/bin/bash

# 页面性能测试脚本
# Page Performance Test Script

set -e

echo "======================================"
echo "  页面性能测试"
echo "  Page Performance Test"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 检查是否安装了 lighthouse
if ! command -v lighthouse &> /dev/null; then
  echo -e "${YELLOW}⚠️  Lighthouse 未安装，使用基础测试${NC}"
  echo ""
fi

# 统计文件
echo -e "${BLUE}📊 统计页面和组件...${NC}"
echo ""

TOTAL_PAGES=$(find src/pages -name "*.tsx" -type f 2>/dev/null | wc -l)
TOTAL_SECTIONS=$(find src/sections -name "*.tsx" -type f 2>/dev/null | wc -l || echo "0")
TOTAL_COMPONENTS=$(find src/components -name "*.tsx" -type f 2>/dev/null | wc -l)

echo "总页面数：${TOTAL_PAGES}"
echo "总组件数：${TOTAL_SECTIONS} (sections) + ${TOTAL_COMPONENTS} (components)"
echo ""

# 检查大文件
echo -e "${BLUE}🔍 检查大文件（>50KB）...${NC}"
echo ""

find src/pages -name "*.tsx" -type f -size +50k 2>/dev/null | while read file; do
  size=$(wc -c < "$file")
  size_kb=$((size / 1024))
  echo -e "${YELLOW}⚠️  ${file} (${size_kb}KB)${NC}"
done

echo ""

# 检查懒加载
echo -e "${BLUE}🔍 检查懒加载配置...${NC}"
echo ""

LAZY_COUNT=$(grep -r "lazy(() => import" src/App.tsx 2>/dev/null | wc -l | tr -d ' ')
echo "懒加载组件数：${LAZY_COUNT}"
echo ""

# 检查图片优化
echo -e "${BLUE}🔍 检查图片优化...${NC}"
echo ""

OPTIMIZED_IMAGES=$(grep -r "OptimizedImage" src/pages src/components 2>/dev/null | wc -l | tr -d ' ')
echo "使用 OptimizedImage 组件：${OPTIMIZED_IMAGES} 次"
echo ""

# 检查 bundle 大小
echo -e "${BLUE}🔍 检查构建输出...${NC}"
echo ""

if [ -d "dist" ]; then
  TOTAL_SIZE=$(du -sh dist 2>/dev/null | cut -f1)
  JS_SIZE=$(find dist/assets -name "*.js" -type f 2>/dev/null | xargs du -ch 2>/dev/null | tail -1 | cut -f1 || echo "N/A")
  CSS_SIZE=$(find dist/assets -name "*.css" -type f 2>/dev/null | xargs du -ch 2>/dev/null | tail -1 | cut -f1 || echo "N/A")
  
  echo "总构建大小：${TOTAL_SIZE}"
  echo "JS 文件总大小：${JS_SIZE}"
  echo "CSS 文件总大小：${CSS_SIZE}"
else
  echo -e "${YELLOW}⚠️  dist 目录不存在，请先运行 npm run build${NC}"
fi

echo ""

# 性能建议
echo -e "${BLUE}💡 性能优化建议...${NC}"
echo ""

echo "1. 确保所有路由使用懒加载"
echo "2. 使用 OptimizedImage 组件加载图片"
echo "3. 避免单文件超过 50KB"
echo "4. 定期运行 npm run build 检查 bundle 大小"
echo ""

echo "======================================"
echo "  测试完成"
echo "======================================"
