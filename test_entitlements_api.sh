#!/bin/bash

# 测试权益定义 API

TOKEN="your_admin_token_here"
API_URL="http://localhost:3001/api/admin/entitlements"

echo "=== 测试权益定义 API ==="
echo ""

# 测试 1: 获取配置
echo "1. 测试 GET /config"
curl -s "${API_URL}/config" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  | jq '.'

echo ""
echo "---"
echo ""

# 测试 2: 创建权益定义
echo "2. 测试 POST /definitions (创建)"
curl -s -X POST "${API_URL}/definitions" \
  -H "Authorization: Bearer ${TOKEN}" \
  -H "Content-Type: application/json" \
  -d '{
    "key": "test_feature_20260222",
    "name": "测试功能 20260222",
    "nameEn": "Test Feature 20260222",
    "description": "这是一个测试功能",
    "descriptionEn": "This is a test feature",
    "unit": "次",
    "unitEn": "times",
    "resetPeriod": "monthly",
    "defaultLimits": {
      "free": 3,
      "pro": -1,
      "career": -1
    }
  }' \
  | jq '.'

echo ""
echo "---"
echo ""

# 测试 3: 再次获取配置，验证是否创建成功
echo "3. 再次获取配置，验证创建结果"
curl -s "${API_URL}/config" \
  -H "Authorization: Bearer ${TOKEN}" \
  | jq '.data.definitions[] | select(.key == "test_feature_20260222")'

echo ""
echo "=== 测试完成 ==="
