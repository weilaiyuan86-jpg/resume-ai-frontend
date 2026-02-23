#!/bin/bash

# 修复英文页面 TypeScript 错误脚本
# Fix English Pages TypeScript Errors

set -e

echo "======================================"
echo "  修复英文页面错误"
echo "  Fix English Pages Errors"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

echo -e "${YELLOW}1. 修复重复导入...${NC}"
echo ""

# 修复 ColdEmailEn.tsx 和 JobDescriptionEn.tsx 的重复导入
for file in src/pages/ColdEmailEn.tsx src/pages/JobDescriptionEn.tsx; do
  if [ -f "$file" ]; then
    echo "修复 $file ..."
    # 保留第一行导入，删除后续重复的
    awk '
    BEGIN { found_nav=0; found_footer=0 }
    /import NavigationEn/ { 
      if (!found_nav) { print; found_nav=1 }
      next 
    }
    /import FooterEn/ { 
      if (!found_footer) { print; found_footer=1 }
      next 
    }
    { print }
    ' "$file" > "$file.tmp" && mv "$file.tmp" "$file"
    echo -e "${GREEN}✅ 修复完成${NC}"
  fi
done

echo ""
echo -e "${YELLOW}2. 修复 const 声明...${NC}"
echo ""

# 修复所有 En.tsx 文件中的 cnst -> const
for file in src/pages/*En.tsx; do
  if [ -f "$file" ]; then
    count=$(grep -c "cnst isEnglish" "$file" 2>/dev/null || echo "0")
    if [ "$count" -gt 0 ]; then
      echo "修复 $file ($count 处) ..."
      sed -i '' 's/cnst isEnglish/const isEnglish/g' "$file"
      echo -e "${GREEN}✅ 修复完成${NC}"
    fi
  fi
done

echo ""
echo -e "${YELLOW}3. 修复 BlogEn.tsx 函数名...${NC}"
echo ""

# 修复 BlogEn.tsx 的函数名
if [ -f "src/pages/BlogEn.tsx" ]; then
  echo "修复 BlogEn.tsx ..."
  sed -i '' 's/export default function Blog()/export default function BlogEn()/g' "src/pages/BlogEn.tsx"
  echo -e "${GREEN}✅ 修复完成${NC}"
fi

echo ""
echo -e "${YELLOW}4. 修复 BlogPostDetailEn.tsx 类型...${NC}"
echo ""

# 修复 BlogPostDetailEn.tsx 的类型问题
if [ -f "src/pages/BlogPostDetailEn.tsx" ]; then
  echo "修复 BlogPostDetailEn.tsx ..."
  # 添加非空断言
  sed -i '' 's/post\.title/post!.title/g' "src/pages/BlogPostDetailEn.tsx"
  sed -i '' 's/post\.content/post!.content/g' "src/pages/BlogPostDetailEn.tsx"
  sed -i '' 's/post\.summary/post!.summary/g' "src/pages/BlogPostDetailEn.tsx"
  sed -i '' 's/post\.author/post!.author/g' "src/pages/BlogPostDetailEn.tsx"
  sed -i '' 's/post\.published/post!.published/g' "src/pages/BlogPostDetailEn.tsx"
  echo -e "${GREEN}✅ 修复完成${NC}"
fi

echo ""
echo -e "${YELLOW}5. 修复 SecurityOverview.tsx 类型...${NC}"
echo ""

if [ -f "src/pages/admin/SecurityOverview.tsx" ]; then
  echo "修复 SecurityOverview.tsx ..."
  # 添加类型断言
  sed -i '' 's/setError(err?.message/setError((err as Error)?.message/g' "src/pages/admin/SecurityOverview.tsx"
  echo -e "${GREEN}✅ 修复完成${NC}"
fi

echo ""
echo "======================================"
echo -e "${GREEN}  修复完成！${NC}"
echo "======================================"
echo ""
echo "下一步："
echo "1. 运行构建：npm run build"
echo "2. 检查是否还有错误"
echo ""
