#!/bin/bash

# 批量替换 img 为 OptimizedImage 脚本
# Batch Replace img with OptimizedImage

set -e

echo "======================================"
echo "  批量优化图片"
echo "  Batch Optimize Images"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 统计
TOTAL=0
REPLACED=0

# 查找所有未优化的图片
echo -e "${YELLOW}查找未优化的图片...${NC}"
echo ""

files=$(grep -rl "<img " src/pages src/components --include="*.tsx" 2>/dev/null | grep -v "OptimizedImage" | grep -v "node_modules" || true)

if [ -z "$files" ]; then
  echo -e "${GREEN}✅ 所有图片已优化！${NC}"
  exit 0
fi

echo "找到以下文件包含未优化的图片："
echo "$files" | while read file; do
  count=$(grep -c "<img " "$file" 2>/dev/null || echo "0")
  echo "  - $file ($count 处)"
  ((TOTAL++)) || true
done

echo ""
echo "总计：${TOTAL} 个文件"
echo ""

# 创建优化指南文件
cat > IMAGE_OPTIMIZATION_GUIDE.md << 'EOF'
# 图片优化指南

## 手动替换步骤

### 1. 查找未优化的图片

```bash
grep -r "<img " src/pages src/components --include="*.tsx" | grep -v "OptimizedImage"
```

### 2. 替换为 OptimizedImage

**旧代码：**
```tsx
<img src={image} alt="Description" />
```

**新代码：**
```tsx
<OptimizedImage
  src={image}
  alt="Description"
  loading="lazy"
  width={800}
  height={600}
  className="w-full h-auto"
/>
```

### 3. 添加导入

```tsx
import { OptimizedImage } from '@/components/OptimizedImage';
```

## 需要优化的文件

请手动替换以下文件中的 img 标签：

EOF

grep -rl "<img " src/pages src/components --include="*.tsx" 2>/dev/null | grep -v "OptimizedImage" | grep -v "node_modules" | while read file; do
  count=$(grep -c "<img " "$file" 2>/dev/null || echo "0")
  echo "- [ ] $file ($count 处)" >> IMAGE_OPTIMIZATION_GUIDE.md
done

echo -e "${YELLOW}📝 已创建优化指南：IMAGE_OPTIMIZATION_GUIDE.md${NC}"
echo ""
echo -e "${YELLOW}⚠️  由于自动替换可能影响代码结构，建议手动替换${NC}"
echo ""
echo "下一步："
echo "1. 查看 IMAGE_OPTIMIZATION_GUIDE.md"
echo "2. 按照指南手动替换"
echo "3. 测试所有页面图片显示正常"
echo ""
