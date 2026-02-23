#!/bin/bash

# 内容质量管理系统一键启动脚本
# 使用方法：bash scripts/start-content-quality.sh

set -e

echo "======================================"
echo "  内容质量管理系统启动"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
BLUE='\033[0;34m'
NC='\033[0m'

# 检查 Node.js
if ! command -v node &> /dev/null; then
  echo -e "${RED}❌ Node.js 未安装${NC}"
  exit 1
fi

echo -e "${BLUE}📦 环境检查...${NC}"
echo "Node.js: $(node -v)"
echo "npm: $(npm -v)"
echo ""

# 步骤 1: 数据库迁移
echo -e "${BLUE}📊 步骤 1: 数据库迁移${NC}"
echo ""

if [ -z "$DATABASE_URL" ]; then
  echo -e "${YELLOW}⚠️  DATABASE_URL 未设置${NC}"
  echo "正在尝试从 backend/.env 读取..."
  
  if [ -f "backend/.env" ]; then
    export DATABASE_URL=$(grep DATABASE_URL backend/.env | cut -d '=' -f 2)
    if [ -n "$DATABASE_URL" ]; then
      echo -e "${GREEN}✅ DATABASE_URL 已设置${NC}"
    else
      echo -e "${RED}❌ backend/.env 中未找到 DATABASE_URL${NC}"
      exit 1
    fi
  else
    echo -e "${RED}❌ 未找到 backend/.env 文件${NC}"
    exit 1
  fi
fi

# 检查迁移文件
MIGRATION_FILE="backend/migrations/010_content_quality_management.sql"
if [ ! -f "$MIGRATION_FILE" ]; then
  echo -e "${RED}❌ 迁移文件不存在：$MIGRATION_FILE${NC}"
  exit 1
fi

# 执行迁移
echo "执行数据库迁移..."
if psql "$DATABASE_URL" -f "$MIGRATION_FILE" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ 数据库迁移成功${NC}"
else
  echo -e "${YELLOW}⚠️  数据库迁移可能已执行或失败${NC}"
  echo "继续执行后续步骤..."
fi
echo ""

# 步骤 2: 检查依赖
echo -e "${BLUE}📦 步骤 2: 检查依赖${NC}"
echo ""

# 检查后端依赖
echo "检查后端依赖..."
cd backend
if [ ! -d "node_modules" ]; then
  echo "安装后端依赖..."
  npm install > /dev/null 2>&1
  echo -e "${GREEN}✅ 后端依赖安装完成${NC}"
else
  echo -e "${GREEN}✅ 后端依赖已存在${NC}"
fi
cd ..
echo ""

# 检查前端依赖
echo "检查前端依赖..."
if [ ! -d "node_modules" ]; then
  echo "安装前端依赖..."
  npm install > /dev/null 2>&1
  echo -e "${GREEN}✅ 前端依赖安装完成${NC}"
else
  echo -e "${GREEN}✅ 前端依赖已存在${NC}"
fi
echo ""

# 步骤 3: 启动服务
echo -e "${BLUE}🚀 步骤 3: 启动服务${NC}"
echo ""

echo -e "${YELLOW}📝 服务启动说明：${NC}"
echo ""
echo "1. 后端服务（需要手动启动）："
echo -e "   ${GREEN}cd backend && npm run dev${NC}"
echo "   后端地址：http://localhost:3001"
echo ""
echo "2. 前端服务（需要手动启动）："
echo -e "   ${GREEN}npm run dev${NC}"
echo "   前端地址：http://localhost:5173"
echo ""
echo "3. 访问内容质量管理："
echo "   http://localhost:5173/admin/content-quality"
echo ""

# 创建启动说明文件
cat > STARTUP_INSTRUCTIONS.md << 'EOF'
# 内容质量管理系统启动说明

## 快速启动

### 1. 启动后端

```bash
cd backend
npm run dev
```

后端服务将在 http://localhost:3001 启动

### 2. 启动前端（新终端）

```bash
npm run dev
```

前端服务将在 http://localhost:5173 启动

### 3. 访问管理后台

访问：http://localhost:5173/admin

## 测试 API

### 获取质量统计

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/content/quality/stats
```

### 获取质量列表

```bash
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/content/quality/list
```

### AI 优化文章

```bash
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/content/quality/optimize/1
```

## 数据库验证

```bash
# 检查新增表
psql $DATABASE_URL -c "\dt" | grep -E "quality|keyword|comment|calendar"

# 检查 blog_posts 新增字段
psql $DATABASE_URL -c "\d blog_posts" | grep -E "quality|seo|word_count|read_time"
```

## 故障排查

### 问题 1: 数据库连接失败

检查 `.env` 文件中的 `DATABASE_URL` 配置

### 问题 2: API 404

确保后端路由已正确注册：
- 检查 `backend/src/api/content/index.js`
- 确认 `qualityRouter` 已导入并注册

### 问题 3: 前端无法访问

1. 确认前端服务已启动
2. 清除浏览器缓存
3. 检查控制台错误

## 文档

- [完整优化方案](./CONTENT_QUALITY_OPTIMIZATION.md)
- [实施报告](./CONTENT_QUALITY_COMPLETE.md)
- [快速开始](./CONTENT_QUALITY_QUICKSTART.md)
- [实施状态](./CONTENT_QUALITY_IMPLEMENTATION_STATUS.md)
EOF

echo -e "${GREEN}✅ 启动说明已保存到 STARTUP_INSTRUCTIONS.md${NC}"
echo ""

echo -e "${GREEN}======================================${NC}"
echo -e "${GREEN}  准备完成！🎉${NC}"
echo -e "${GREEN}======================================${NC}"
echo ""
echo -e "${BLUE}💡 下一步操作：${NC}"
echo ""
echo "1. 在终端 1 中启动后端："
echo -e "   ${GREEN}cd backend && npm run dev${NC}"
echo ""
echo "2. 在终端 2 中启动前端："
echo -e "   ${GREEN}npm run dev${NC}"
echo ""
echo "3. 访问管理后台测试功能："
echo -e "   ${GREEN}http://localhost:5173/admin/content-quality${NC}"
echo ""
echo -e "${YELLOW}📖 详细文档：查看 STARTUP_INSTRUCTIONS.md${NC}"
echo ""
