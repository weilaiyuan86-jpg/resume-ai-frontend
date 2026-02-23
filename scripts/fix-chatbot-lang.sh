#!/bin/bash

# 修复 AIChatbot 组件，添加语言支持
# Fix AIChatbot component with language support

set -e

echo "======================================"
echo "  修复 AIChatbot 语言支持"
echo "  Fix AIChatbot Language Support"
echo "======================================"
echo ""

# 备份原文件
cp src/components/AIChatbot.tsx src/components/AIChatbot.tsx.backup

# 添加 useLocation 导入（如果还没有）
if ! grep -q "useLocation" src/components/AIChatbot.tsx; then
  echo "添加 useLocation 导入..."
  sed -i '' "s/import { useState, useRef, useEffect } from 'react';/import { useState, useRef, useEffect } from 'react';\nimport { useLocation } from 'react-router-dom';/" src/components/AIChatbot.tsx
fi

# 在文件末尾添加 ChatbotWrapper 修改
cat >> src/components/AIChatbot.tsx << 'EOF'

// 语言检测包装器
export function ChatbotWrapper() {
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');
  
  // 如果是英文页面，使用英文聊天机器人
  if (isEnglish) {
    const AIChatbotEn = lazy(() => import('./AIChatbotEn'));
    return <AIChatbotEn />;
  }
  
  // 否则使用中文聊天机器人
  return <AIChatbot />;
}
EOF

echo "✅ 修复完成！"
echo ""
echo "下一步："
echo "1. 检查修改：git diff src/components/AIChatbot.tsx"
echo "2. 测试功能：npm run dev"
echo "3. 访问英文页面：http://localhost:5173/en"
echo ""
