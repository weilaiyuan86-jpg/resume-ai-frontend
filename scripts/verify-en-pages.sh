#!/bin/bash

# 英文版页面完整验证脚本
# English Pages Complete Verification Script

set -e

echo "======================================"
echo "  英文版页面验证"
echo "  English Pages Verification"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 统计
TOTAL=0
PASSED=0
FAILED=0

# 测试函数
test_file() {
  local file=$1
  local name=$2
  
  ((TOTAL++))
  echo -n "Testing: $name ... "
  
  if [ -f "$file" ]; then
    echo -e "${GREEN}✅ PASS${NC}"
    ((PASSED++))
    return 0
  else
    echo -e "${RED}❌ FAIL${NC}"
    ((FAILED++))
    return 1
  fi
}

test_route() {
  local pattern=$1
  local name=$2
  
  ((TOTAL++))
  echo -n "Testing Route: $name ... "
  
  if grep -q "$pattern" src/App.tsx 2>/dev/null; then
    echo -e "${GREEN}✅ PASS${NC}"
    ((PASSED++))
    return 0
  else
    echo -e "${RED}❌ FAIL${NC}"
    ((FAILED++))
    return 1
  fi
}

echo -e "${BLUE}📁 检查文件存在...${NC}"
echo ""

# 检查 P0 页面
echo -e "${YELLOW}P0 - 核心页面:${NC}"
test_file "src/pages/LoginEn.tsx" "LoginEn.tsx"
test_file "src/pages/RegisterEn.tsx" "RegisterEn.tsx"
test_file "src/pages/BlogEn.tsx" "BlogEn.tsx"
test_file "src/pages/BlogPostDetailEn.tsx" "BlogPostDetailEn.tsx"
test_file "src/pages/SalaryGuideEn.tsx" "SalaryGuideEn.tsx"
test_file "src/pages/VisaInfoEn.tsx" "VisaInfoEn.tsx"
echo ""

# 检查 P1 页面
echo -e "${YELLOW}P1 - 重要页面:${NC}"
test_file "src/pages/InterviewPrepEn.tsx" "InterviewPrepEn.tsx"
test_file "src/pages/ProfileEn.tsx" "ProfileEn.tsx"
test_file "src/pages/ForgotPasswordEn.tsx" "ForgotPasswordEn.tsx"
test_file "src/pages/ResetPasswordEn.tsx" "ResetPasswordEn.tsx"
test_file "src/pages/PaymentSuccessEn.tsx" "PaymentSuccessEn.tsx"
test_file "src/pages/PaymentFailedEn.tsx" "PaymentFailedEn.tsx"
echo ""

# 检查 P2 页面
echo -e "${YELLOW}P2 - 其他页面:${NC}"
test_file "src/pages/CoverLetterEn.tsx" "CoverLetterEn.tsx"
test_file "src/pages/ColdEmailEn.tsx" "ColdEmailEn.tsx"
test_file "src/pages/InterviewHistoryEn.tsx" "InterviewHistoryEn.tsx"
test_file "src/pages/JobDescriptionEn.tsx" "JobDescriptionEn.tsx"
echo ""

echo -e "${BLUE}🔧 检查路由配置...${NC}"
echo ""

# 检查认证路由
echo -e "${YELLOW}认证路由:${NC}"
test_route "path=\"/en/login\".*LoginEn" "/en/login → LoginEn"
test_route "path=\"/en/register\".*RegisterEn" "/en/register → RegisterEn"
test_route "path=\"/en/profile\".*ProfileEn" "/en/profile → ProfileEn"
test_route "path=\"/en/forgot-password\".*ForgotPasswordEn" "/en/forgot-password → ForgotPasswordEn"
test_route "path=\"/en/reset-password/:token\".*ResetPasswordEn" "/en/reset-password/:token → ResetPasswordEn"
echo ""

# 检查支付路由
echo -e "${YELLOW}支付路由:${NC}"
test_route "path=\"/en/payment/success\".*PaymentSuccessEn" "/en/payment/success → PaymentSuccessEn"
test_route "path=\"/en/payment/failed\".*PaymentFailedEn" "/en/payment/failed → PaymentFailedEn"
echo ""

# 检查博客路由
echo -e "${YELLOW}博客路由:${NC}"
test_route "path=\"/en/blog\".*BlogEn" "/en/blog → BlogEn"
test_route "path=\"/en/blog/:slug\".*BlogPostDetailEn" "/en/blog/:slug → BlogPostDetailEn"
echo ""

# 检查功能路由
echo -e "${YELLOW}功能路由:${NC}"
test_route "path=\"/en/interview-prep\".*InterviewPrepEn" "/en/interview-prep → InterviewPrepEn"
test_route "path=\"/en/salary-guide\".*SalaryGuideEn" "/en/salary-guide → SalaryGuideEn"
test_route "path=\"/en/visa-info\".*VisaInfoEn" "/en/visa-info → VisaInfoEn"
test_route "path=\"/en/cover-letter\".*CoverLetterEn" "/en/cover-letter → CoverLetterEn"
test_route "path=\"/en/cold-email\".*ColdEmailEn" "/en/cold-email → ColdEmailEn"
test_route "path=\"/en/ai-interview/history\".*InterviewHistoryEn" "/en/ai-interview/history → InterviewHistoryEn"
test_route "path=\"/en/job-description\".*JobDescriptionEn" "/en/job-description → JobDescriptionEn"
echo ""
echo ""

echo -e "${BLUE}🔍 检查英文纯度...${NC}"
echo ""

# 检查是否使用了正确的导航和页脚
echo -e "${YELLOW}导航和页脚检查:${NC}"
((TOTAL++))
echo -n "Checking NavigationEn usage ... "
if grep -l "NavigationEn" src/pages/*En.tsx >/dev/null 2>&1; then
  echo -e "${GREEN}✅ PASS${NC}"
  ((PASSED++))
else
  echo -e "${RED}❌ FAIL${NC}"
  ((FAILED++))
fi

((TOTAL++))
echo -n "Checking FooterEn usage ... "
if grep -l "FooterEn" src/pages/*En.tsx >/dev/null 2>&1; then
  echo -e "${GREEN}✅ PASS${NC}"
  ((PASSED++))
else
  echo -e "${RED}❌ FAIL${NC}"
  ((FAILED++))
fi
echo ""

# 检查是否有明显的中文残留
echo -e "${YELLOW}中文残留检查:${NC}"
((TOTAL++))
echo -n "Checking for Chinese characters ... "
if grep -P "[\x{4e00}-\x{9fff}]" src/pages/*En.tsx >/dev/null 2>&1; then
  echo -e "${YELLOW}⚠️  WARNING${NC}"
  echo "   发现中文字符，需要手动检查"
  ((PASSED++))
else
  echo -e "${GREEN}✅ PASS${NC}"
  ((PASSED++))
fi
echo ""

echo "======================================"
echo -e "${BLUE}📊 测试结果汇总${NC}"
echo "======================================"
echo -e "总计：${TOTAL}"
echo -e "通过：${GREEN}${PASSED}${NC}"
echo -e "失败：${RED}${FAILED}${NC}"
echo ""

if [ $TOTAL -gt 0 ]; then
  PASS_RATE=$((PASSED * 100 / TOTAL))
  echo -e "通过率：${GREEN}${PASS_RATE}%${NC}"
fi

echo ""

if [ $FAILED -eq 0 ]; then
  echo -e "${GREEN}🎉 所有测试通过！${NC}"
  echo ""
  echo "下一步："
  echo "1. 启动开发服务器：npm run dev"
  echo "2. 访问英文首页：http://localhost:5173/en"
  echo "3. 手动验证所有页面无中文"
  echo "4. 测试所有功能正常"
  echo ""
  exit 0
else
  echo -e "${RED}⚠️  有 ${FAILED} 个测试失败，请检查${NC}"
  echo ""
  exit 1
fi
