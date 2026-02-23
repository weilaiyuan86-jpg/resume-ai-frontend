#!/bin/bash

# 功能性优化测试脚本
# Functionality Optimization Test Script

set -e

echo "======================================"
echo "  功能性优化测试"
echo "  Functionality Optimization Test"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 测试计数
TESTS_PASSED=0
TESTS_FAILED=0

# 测试函数
run_test() {
  local test_name=$1
  local test_command=$2
  
  echo -n "Testing: $test_name ... "
  
  if eval "$test_command" > /dev/null 2>&1; then
    echo -e "${GREEN}✅ PASS${NC}"
    ((TESTS_PASSED++))
  else
    echo -e "${RED}❌ FAIL${NC}"
    ((TESTS_FAILED++))
  fi
}

# 检查文件存在
echo "📁 检查文件存在..."
echo ""

run_test "OnboardingTour.tsx" "test -f src/components/OnboardingTour.tsx"
run_test "FeatureTutorial.tsx" "test -f src/components/FeatureTutorial.tsx"
run_test "JobSeekerWorkflow.tsx" "test -f src/components/JobSeekerWorkflow.tsx"
run_test "SmartRecommendations.tsx" "test -f src/components/SmartRecommendations.tsx"
run_test "DashboardEnhanced.tsx" "test -f src/pages/admin/DashboardEnhanced.tsx"
run_test "Recommendations API" "test -f backend/src/api/recommendations/index.js"

echo ""
echo "🔍 检查集成..."
echo ""

# 检查 App.tsx 集成
run_test "OnboardingTour in App.tsx" "grep -q 'OnboardingTour' src/App.tsx"

# 检查 Home.tsx 集成
run_test "JobSeekerWorkflow in Home.tsx" "grep -q 'JobSeekerWorkflow' src/pages/Home.tsx"
run_test "SmartRecommendations in Home.tsx" "grep -q 'SmartRecommendations' src/pages/Home.tsx"

# 检查 ATSChecker.tsx 集成
run_test "FeatureTutorial in ATSChecker.tsx" "grep -q 'FeatureTutorial' src/pages/ATSChecker.tsx"

# 检查英文站集成
run_test "JobSeekerWorkflow in HomeEn.tsx" "grep -q 'JobSeekerWorkflow' src/pages/HomeEn.tsx"
run_test "SmartRecommendations in HomeEn.tsx" "grep -q 'SmartRecommendations' src/pages/HomeEn.tsx"
run_test "FeatureTutorial in ATSCheckerEn.tsx" "grep -q 'FeatureTutorial' src/pages/ATSCheckerEn.tsx"

# 检查后端路由
run_test "Recommendations API registered" "grep -q 'recommendations' backend/src/index.js"

# 检查后台集成
run_test "DashboardEnhanced in AdminNew.tsx" "grep -q 'DashboardEnhanced' src/pages/AdminNew.tsx"

echo ""
echo "📊 测试结果汇总"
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
  echo "1. 启动开发服务器：npm run dev"
  echo "2. 访问首页测试新功能：http://localhost:5173"
  echo "3. 访问后台测试增强仪表盘：http://localhost:5173/admin"
  echo "4. 清除 localStorage 测试新手引导"
  echo ""
  exit 0
else
  echo -e "${RED}⚠️  有 ${TESTS_FAILED} 个测试失败，请检查${NC}"
  echo ""
  exit 1
fi
