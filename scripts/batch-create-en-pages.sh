#!/bin/bash

# 批量创建英文版页面脚本
# Batch Create English Pages Script

set -e

echo "======================================"
echo "  批量创建英文版页面"
echo "  Batch Creating English Pages"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 页面列表
PAGES=(
  "Register"
  "Blog"
  "BlogPostDetail"
  "SalaryGuide"
  "VisaInfo"
  "InterviewPrep"
  "Profile"
  "ForgotPassword"
  "ResetPassword"
  "PaymentSuccess"
  "PaymentFailed"
  "CoverLetter"
  "ColdEmail"
  "InterviewHistory"
  "JobDescription"
)

# 统计
CREATED=0
SKIPPED=0

for page in "${PAGES[@]}"; do
  src_file="src/pages/${page}.tsx"
  dest_file="src/pages/${page}En.tsx"
  
  if [ -f "$src_file" ]; then
    if [ ! -f "$dest_file" ]; then
      echo -n "Creating: ${page}En.tsx ... "
      
      # 复制文件
      cp "$src_file" "$dest_file"
      
      # 替换中文为英文（基础替换）
      sed -i '' 's/const isEnglish = location.pathname.startsWith/cnst isEnglish = true; \/\/ Force English/g' "$dest_file" 2>/dev/null || true
      sed -i '' 's/isEnglish ?/true \?/g' "$dest_file" 2>/dev/null || true
      sed -i '' 's/: Navbar/: NavigationEn/g' "$dest_file" 2>/dev/null || true
      sed -i '' 's/<Navbar \/>/<NavigationEn \/>/g' "$dest_file" 2>/dev/null || true
      sed -i '' 's/<Footer \/>/<FooterEn \/>/g' "$dest_file" 2>/dev/null || true
      
      echo -e "${GREEN}✅ Done${NC}"
      ((CREATED++))
    else
      echo -e "${YELLOW}⏭️  Skip (exists)${NC}"
      ((SKIPPED++))
    fi
  else
    echo -e "${RED}❌ Not found: ${src_file}${NC}"
  fi
done

echo ""
echo "======================================"
echo "  完成统计"
echo "  Summary"
echo "======================================"
echo -e "✅ 创建：${GREEN}${CREATED}${NC}"
echo -e "⏭️  跳过：${YELLOW}${SKIPPED}${NC}"
echo ""

if [ $CREATED -gt 0 ]; then
  echo "下一步："
  echo "1. 手动翻译每个页面的文本内容"
  echo "2. 更新 App.tsx 添加路由"
  echo "3. 测试所有页面"
  echo ""
fi
