#!/bin/bash

# AI 面试功能完整测试脚本
# 使用方法：./test_interview_api.sh

API_BASE_URL="${API_BASE_URL:-http://localhost:3001/api}"
TOKEN="${ADMIN_TOKEN:-your_test_token}"

echo "========================================"
echo "AI 面试功能测试"
echo "========================================"
echo "API 地址：$API_BASE_URL"
echo "测试时间：$(date)"
echo ""

# 测试 1: 健康检查
echo "1. 测试健康检查..."
curl -s "$API_BASE_URL/../health" | jq '.'
echo ""

# 测试 2: 评估单个回答
echo "2. 测试评估单个回答..."
curl -s -X POST "$API_BASE_URL/interview/evaluate" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "question": "请描述一次你在团队中解决技术冲突的经历",
    "answer": "在我之前的项目中，我们团队对于技术架构的选择产生了分歧。一部分人建议使用微服务架构，另一部分人认为单体架构更适合当前阶段。我首先组织了技术讨论会，让双方充分表达观点，然后提出了一个折中方案：先采用模块化单体架构，同时为未来的微服务拆分预留接口。最终项目成功上线，并在 6 个月后顺利拆分为微服务。",
    "category": "Behavioral",
    "duration": 120,
    "wpm": 150,
    "language": "zh"
  }' | jq '.success, .data.overallScore, .data.strengths[0:2]'
echo ""

# 测试 3: 生成追问问题
echo "3. 测试生成追问问题..."
curl -s -X POST "$API_BASE_URL/interview/follow-up" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "question": "请描述一次你在团队中解决技术冲突的经历",
    "answer": "在我之前的项目中，我们团队对于技术架构的选择产生了分歧...",
    "completenessScore": 75,
    "depthScore": 70,
    "language": "zh"
  }' | jq '.success, .data.followUpQuestions[0:2]'
echo ""

# 测试 4: 生成综合报告
echo "4. 测试生成综合报告..."
curl -s -X POST "$API_BASE_URL/interview/report" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "answers": [
      {
        "questionId": "1",
        "question": "请描述一次你在团队中解决技术冲突的经历",
        "answerText": "在我之前的项目中...",
        "duration": 120,
        "wpm": 150,
        "metrics": {"wpm": 150, "clarity": 80}
      },
      {
        "questionId": "2",
        "question": "你为什么选择我们公司？",
        "answerText": "我一直关注贵公司在 AI 领域的创新...",
        "duration": 90,
        "wpm": 140,
        "metrics": {"wpm": 140, "clarity": 85}
      }
    ],
    "category": "Behavioral",
    "language": "zh"
  }' | jq '.success, .data.overallScore, .data.strengths[0:2], .data.improvements[0:2]'
echo ""

# 测试 5: 保存面试会话
echo "5. 测试保存面试会话..."
SESSION_RESPONSE=$(curl -s -X POST "$API_BASE_URL/interview/history/save" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d '{
    "category": "Behavioral",
    "mode": "practice",
    "overallScore": 85,
    "totalDuration": 600,
    "questionsCount": 5,
    "completed": true,
    "metadata": {"language": "zh"}
  }')

echo "$SESSION_RESPONSE" | jq '.success, .data.sessionId'
SESSION_ID=$(echo "$SESSION_RESPONSE" | jq -r '.data.sessionId')
echo "会话 ID: $SESSION_ID"
echo ""

# 测试 6: 保存面试回答
echo "6. 测试保存面试回答..."
curl -s -X POST "$API_BASE_URL/interview/history/answers" \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer $TOKEN" \
  -d "{
    \"sessionId\": \"$SESSION_ID\",
    \"answers\": [
      {
        \"questionId\": \"1\",
        \"question\": \"问题 1\",
        \"answerText\": \"回答 1\",
        \"duration\": 120,
        \"wpm\": 150,
        \"metrics\": {\"wpm\": 150},
        \"evaluation\": {\"overallScore\": 85}
      }
    ]
  }" | jq '.success'
echo ""

# 测试 7: 获取面试历史
echo "7. 测试获取面试历史..."
curl -s "$API_BASE_URL/interview/history?limit=10" \
  -H "Authorization: Bearer $TOKEN" | jq '.success, .data.total, .data.sessions[0]'
echo ""

# 测试 8: 获取面试详情
if [ -n "$SESSION_ID" ] && [ "$SESSION_ID" != "null" ]; then
  echo "8. 测试获取面试详情 (ID: $SESSION_ID)..."
  curl -s "$API_BASE_URL/interview/history/$SESSION_ID" \
    -H "Authorization: Bearer $TOKEN" | jq '.success, .data.session.category, .data.answers | length'
  echo ""
fi

# 测试 9: 获取统计数据
echo "9. 测试获取统计数据..."
curl -s "$API_BASE_URL/interview/stats" \
  -H "Authorization: Bearer $TOKEN" | jq '.success, .data.overall.totalSessions, .data.overall.avgScore'
echo ""

# 测试 10: 删除面试记录
if [ -n "$SESSION_ID" ] && [ "$SESSION_ID" != "null" ]; then
  echo "10. 测试删除面试记录 (ID: $SESSION_ID)..."
  curl -s -X DELETE "$API_BASE_URL/interview/history/$SESSION_ID" \
    -H "Authorization: Bearer $TOKEN" | jq '.success'
  echo ""
fi

echo "========================================"
echo "测试完成！"
echo "========================================"
