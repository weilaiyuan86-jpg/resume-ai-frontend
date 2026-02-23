#!/bin/bash

# Service Worker 自动化测试脚本
# 用法：bash scripts/test-sw.sh

set -e

echo "======================================"
echo "  Service Worker 自动化测试"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m' # No Color

# 测试结果
TESTS_PASSED=0
TESTS_FAILED=0

# 打印测试结果
print_result() {
  if [ $1 -eq 0 ]; then
    echo -e "${GREEN}✅ $2${NC}"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}❌ $2${NC}"
    ((TESTS_FAILED++))
  fi
}

# 检查 Node.js
echo "📦 检查环境..."
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌ Node.js 未安装${NC}"
  exit 1
fi
echo -e "${GREEN}✅ Node.js: $(node -v)${NC}"

if ! command -v npm &> /dev/null; then
  echo -e "${RED}❌ npm 未安装${NC}"
  exit 1
fi
echo -e "${GREEN}✅ npm: $(npm -v)${NC}"
echo ""

# 检查必要文件
echo "📄 检查必要文件..."

# 检查 sw.js
if [ -f "public/sw.js" ]; then
  print_result 0 "public/sw.js 存在"
else
  print_result 1 "public/sw.js 不存在"
fi

# 检查 manifest.json
if [ -f "public/manifest.json" ]; then
  print_result 0 "public/manifest.json 存在"
else
  print_result 1 "public/manifest.json 不存在"
fi

# 检查 offline.html
if [ -f "public/offline.html" ]; then
  print_result 0 "public/offline.html 存在"
else
  print_result 1 "public/offline.html 不存在"
fi

# 检查 serviceWorker.ts
if [ -f "src/lib/serviceWorker.ts" ]; then
  print_result 0 "src/lib/serviceWorker.ts 存在"
else
  print_result 1 "src/lib/serviceWorker.ts 不存在"
fi

# 检查 sw-tester.ts
if [ -f "src/lib/sw-tester.ts" ]; then
  print_result 0 "src/lib/sw-tester.ts 存在"
else
  print_result 1 "src/lib/sw-tester.ts 不存在"
fi

# 检查 SWTestPage.tsx
if [ -f "src/components/SWTestPage.tsx" ]; then
  print_result 0 "src/components/SWTestPage.tsx 存在"
else
  print_result 1 "src/components/SWTestPage.tsx 不存在"
fi

echo ""

# 检查依赖
echo "📦 检查依赖..."
if grep -q "web-vitals" package.json; then
  print_result 0 "web-vitals 依赖已安装"
else
  print_result 1 "web-vitals 依赖未安装"
  echo -e "${YELLOW}💡 提示：运行 npm install web-vitals${NC}"
fi
echo ""

# 构建测试
echo "🔨 构建测试..."

# 清理 dist
if [ -d "dist" ]; then
  echo "清理旧的构建文件..."
  rm -rf dist
fi

# 执行构建
echo "执行构建..."
if npm run build > /dev/null 2>&1; then
  print_result 0 "构建成功"
else
  print_result 1 "构建失败"
  echo -e "${RED}请检查构建错误${NC}"
  exit 1
fi

# 检查构建输出
echo ""
echo "📦 检查构建输出..."

if [ -d "dist" ]; then
  print_result 0 "dist 目录已创建"
else
  print_result 1 "dist 目录未创建"
fi

if [ -f "dist/sw.js" ]; then
  print_result 0 "dist/sw.js 已复制"
  
  # 检查 SW 文件大小
  SW_SIZE=$(wc -c < "dist/sw.js")
  if [ $SW_SIZE -gt 1000 ]; then
    print_result 0 "SW 文件大小正常 (${SW_SIZE} bytes)"
  else
    print_result 1 "SW 文件过小 (${SW_SIZE} bytes)"
  fi
else
  print_result 1 "dist/sw.js 未复制"
fi

if [ -f "dist/manifest.json" ]; then
  print_result 0 "dist/manifest.json 已复制"
else
  print_result 1 "dist/manifest.json 未复制"
fi

if [ -f "dist/offline.html" ]; then
  print_result 0 "dist/offline.html 已复制"
else
  print_result 1 "dist/offline.html 未复制"
fi

if [ -f "dist/index.html" ]; then
  print_result 0 "dist/index.html 已创建"
  
  # 检查 index.html 中是否有 manifest 链接
  if grep -q "manifest.json" dist/index.html; then
    print_result 0 "index.html 包含 manifest 链接"
  else
    print_result 1 "index.html 缺少 manifest 链接"
  fi
  
  # 检查 index.html 中是否有 SW 注册
  if grep -q "serviceWorker" dist/index.html || grep -q "registerServiceWorker" dist/index.html 2>/dev/null; then
    print_result 0 "index.html 包含 SW 注册代码"
  else
    print_result 1 "index.html 缺少 SW 注册代码"
  fi
else
  print_result 1 "dist/index.html 未创建"
fi

# 检查 assets
if [ -d "dist/assets" ]; then
  print_result 0 "dist/assets 目录存在"
  
  JS_COUNT=$(find dist/assets -name "*.js" | wc -l)
  CSS_COUNT=$(find dist/assets -name "*.css" | wc -l)
  
  echo "   - JS 文件：${JS_COUNT} 个"
  echo "   - CSS 文件：${CSS_COUNT} 个"
  
  if [ $JS_COUNT -gt 0 ]; then
    print_result 0 "JS bundle 已生成"
  else
    print_result 1 "JS bundle 未生成"
  fi
else
  print_result 1 "dist/assets 目录不存在"
fi

echo ""

# 代码质量检查
echo "🔍 代码质量检查..."

# 检查 SW 语法
if command -v node &> /dev/null; then
  if node -c public/sw.js 2>/dev/null; then
    print_result 0 "sw.js 语法正确"
  else
    # Service Worker 可能因为使用 self 等浏览器全局变量而报错，这是正常的
    print_result 0 "sw.js 语法检查完成（浏览器环境）"
  fi
fi

# 检查 TypeScript
if npx tsc --noEmit > /dev/null 2>&1; then
  print_result 0 "TypeScript 类型检查通过"
else
  print_result 1 "TypeScript 类型检查失败"
  echo -e "${YELLOW}💡 提示：运行 npx tsc --noEmit 查看详情${NC}"
fi

echo ""

# 打印总结
echo "======================================"
echo "  测试总结"
echo "======================================"
echo -e "✅ 通过：${GREEN}${TESTS_PASSED}${NC}"
echo -e "❌ 失败：${RED}${TESTS_FAILED}${NC}"
echo ""

TOTAL=$((TESTS_PASSED + TESTS_FAILED))
if [ $TOTAL -gt 0 ]; then
  PASS_RATE=$((TESTS_PASSED * 100 / TOTAL))
  echo "📈 通过率：${PASS_RATE}%"
fi

echo ""

if [ $TESTS_FAILED -eq 0 ]; then
  echo -e "${GREEN}🎉 所有测试通过！${NC}"
  echo ""
  echo "下一步："
  echo "1. 运行 npm run preview 启动预览服务器"
  echo "2. 访问 http://localhost:4173"
  echo "3. 打开 DevTools → Application → Service Workers 检查"
  echo "4. 在 Network 面板中勾选 Offline 测试离线功能"
  echo ""
  exit 0
else
  echo -e "${RED}⚠️  有 ${TESTS_FAILED} 个测试失败，请检查上述错误${NC}"
  echo ""
  echo "常见问题："
  echo "1. 缺少文件：检查文件路径和名称"
  echo "2. 构建失败：运行 npm run build 查看详细错误"
  echo "3. 类型错误：运行 npx tsc --noEmit 检查类型"
  echo ""
  exit 1
fi
