#!/bin/bash
# 双语会员权益系统测试脚本
# Bilingual Entitlements System Test Script

echo "=========================================="
echo "双语会员权益系统测试"
echo "Bilingual Entitlements System Test"
echo "=========================================="

# 配置
BASE_URL="http://localhost:3000"
TOKEN=""  # 需要填入有效的JWT Token

# 检查Token
if [ -z "$TOKEN" ]; then
    echo "⚠️  请先在脚本中设置 TOKEN 变量"
    echo "请登录后从浏览器LocalStorage中获取token"
    exit 1
fi

echo ""
echo "1. 测试获取中文权益配置..."
curl -s "$BASE_URL/api/user/entitlements?lang=zh" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {language, planType, entitlements}'

echo ""
echo "2. 测试获取英文权益配置..."
curl -s "$BASE_URL/api/user/entitlements?lang=en" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {language, planType, entitlements}'

echo ""
echo "3. 测试检查中文功能权限..."
curl -s "$BASE_URL/api/user/entitlements/check/ats_check?lang=zh" \
  -H "Authorization: Bearer $TOKEN" | jq '.data'

echo ""
echo "4. 测试检查英文功能权限..."
curl -s "$BASE_URL/api/user/entitlements/check/ats_check?lang=en" \
  -H "Authorization: Bearer $TOKEN" | jq '.data'

echo ""
echo "5. 测试管理员获取完整配置..."
curl -s "$BASE_URL/api/admin/entitlements/config" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | keys'

echo ""
echo "6. 测试管理员获取中文配置..."
curl -s "$BASE_URL/api/admin/entitlements/config?lang=zh" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {lang, labels}'

echo ""
echo "7. 测试管理员获取英文配置..."
curl -s "$BASE_URL/api/admin/entitlements/config?lang=en" \
  -H "Authorization: Bearer $TOKEN" | jq '.data | {lang, labels}'

echo ""
echo "8. 测试切换语言到英文..."
curl -s -X POST "$BASE_URL/api/user/entitlements/switch-language" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"lang": "en"}' | jq '.data'

echo ""
echo "9. 验证语言切换结果..."
curl -s "$BASE_URL/api/user/entitlements" \
  -H "Authorization: Bearer $TOKEN" | jq '.data.language'

echo ""
echo "10. 切换回中文..."
curl -s -X POST "$BASE_URL/api/user/entitlements/switch-language" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{"lang": "zh"}' | jq '.data'

echo ""
echo "=========================================="
echo "测试完成!"
echo "Test Complete!"
echo "=========================================="
