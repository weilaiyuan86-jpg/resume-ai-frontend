#!/bin/bash

# 修复 AIInterview.tsx 删除登录相关代码
# Fix AIInterview.tsx - Remove login related code

set -e

echo "======================================"
echo "  修复 AIInterview.tsx"
echo "  Fix AIInterview.tsx"
echo "======================================"
echo ""

FILE="src/pages/AIInterview.tsx"

echo "1. 删除 showLoginDialog 相关代码..."
# 删除 showLoginDialog 状态声明
sed -i '' '/const \[showLoginDialog, setShowLoginDialog\]/d' "$FILE"

# 删除 LogIn 导入
sed -i '' 's/  LogIn, LogIn,//' "$FILE"
sed -i '' 's/  LogIn,//' "$FILE"

# 删除 isLoading 相关代码
sed -i '' '/const { isLoggedIn, isLoading } = useAuth();/d' "$FILE"

echo "2. 删除 Login Dialog 部分..."
# 使用 awk 删除整个 Login Dialog 代码块
awk '
/^  \/\/ Login Dialog$/ { skip=1; next }
/^  \/\/ Loading state$/ { skip=1; next }
/^  if \(isLoading\) \{$/ { skip=1; next }
skip && /^  \}$/ && !in_if { skip=0; next }
!skip { print }
' "$FILE" > "$FILE.tmp" && mv "$FILE.tmp" "$FILE"

echo "3. 简化会员权益检查..."
# 删除多余的 if 检查，只保留 RequireFeature
awk '
/^  if \(!hasAiTools && !hasAiInterview\) \{$/ { in_check=1; next }
in_check && /^  \}$/ { in_check=0; next }
!in_check { print }
' "$FILE" > "$FILE.tmp" && mv "$FILE.tmp" "$FILE"

echo ""
echo "✅ 修复完成！"
echo ""
echo "下一步："
echo "1. 检查修改：git diff src/pages/AIInterview.tsx"
echo "2. 运行构建：npm run build"
echo "3. 测试功能：npm run dev"
echo ""
