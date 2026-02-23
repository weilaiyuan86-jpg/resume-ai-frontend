#!/bin/bash

# 内容质量管理系统数据库迁移脚本
# 使用方法：bash scripts/migrate-content-quality.sh

set -e

echo "======================================"
echo "  内容质量管理数据库迁移"
echo "======================================"
echo ""

# 颜色定义
GREEN='\033[0;32m'
RED='\033[0;31m'
YELLOW='\033[1;33m'
NC='\033[0m'

# 检查环境变量
if [ -z "$DATABASE_URL" ]; then
  echo -e "${YELLOW}⚠️  警告：DATABASE_URL 未设置${NC}"
  echo "正在尝试从 .env 文件读取..."
  
  if [ -f "backend/.env" ]; then
    export DATABASE_URL=$(grep DATABASE_URL backend/.env | cut -d '=' -f 2)
    if [ -n "$DATABASE_URL" ]; then
      echo -e "${GREEN}✅ 从 backend/.env 读取 DATABASE_URL${NC}"
    fi
  fi
  
  if [ -z "$DATABASE_URL" ]; then
    echo -e "${RED}❌ 错误：无法找到 DATABASE_URL${NC}"
    echo "请设置环境变量或创建 backend/.env 文件"
    exit 1
  fi
fi

echo -e "${GREEN}✅ DATABASE_URL: ${DATABASE_URL:0:20}...${NC}"
echo ""

# 检查 PostgreSQL 连接
echo "📡 检查数据库连接..."
if psql "$DATABASE_URL" -c "SELECT 1" > /dev/null 2>&1; then
  echo -e "${GREEN}✅ 数据库连接成功${NC}"
else
  echo -e "${RED}❌ 数据库连接失败${NC}"
  echo "请检查："
  echo "1. 数据库服务是否运行"
  echo "2. DATABASE_URL 是否正确"
  echo "3. 网络连接是否正常"
  exit 1
fi
echo ""

# 运行迁移
echo "🔨 执行数据库迁移..."
MIGRATION_FILE="backend/migrations/010_content_quality_management.sql"

if [ ! -f "$MIGRATION_FILE" ]; then
  echo -e "${RED}❌ 错误：迁移文件不存在${NC}"
  echo "文件路径：$MIGRATION_FILE"
  exit 1
fi

echo "迁移文件：$MIGRATION_FILE"
echo ""

# 执行迁移
if psql "$DATABASE_URL" -f "$MIGRATION_FILE" 2>&1; then
  echo ""
  echo -e "${GREEN}✅ 数据库迁移成功！${NC}"
  echo ""
  
  # 验证迁移结果
  echo "🔍 验证迁移结果..."
  
  echo "检查新增表..."
  TABLES=$(psql "$DATABASE_URL" -t -c "
    SELECT table_name 
    FROM information_schema.tables 
    WHERE table_schema = 'public' 
      AND (table_name LIKE '%quality%' OR table_name LIKE '%keyword%' OR table_name LIKE '%content_calendar%' OR table_name LIKE '%comments%')
    ORDER BY table_name;
  ")
  
  if [ -n "$TABLES" ]; then
    echo -e "${GREEN}✅ 新增表：${NC}"
    echo "$TABLES" | while read -r table; do
      if [ -n "$table" ]; then
        echo "   - $table"
      fi
    done
  fi
  
  echo ""
  echo "检查 blog_posts 表新增字段..."
  COLUMNS=$(psql "$DATABASE_URL" -t -c "
    SELECT column_name 
    FROM information_schema.columns 
    WHERE table_name = 'blog_posts' 
      AND column_name IN ('quality_score', 'seo_score', 'word_count', 'read_time_minutes', 'likes', 'shares')
    ORDER BY column_name;
  ")
  
  if [ -n "$COLUMNS" ]; then
    echo -e "${GREEN}✅ 新增字段：${NC}"
    echo "$COLUMNS" | while read -r col; do
      if [ -n "$col" ]; then
        echo "   - $col"
      fi
    done
  fi
  
  echo ""
  echo "检查视图..."
  VIEWS=$(psql "$DATABASE_URL" -t -c "
    SELECT viewname 
    FROM pg_views 
    WHERE schemaname = 'public' 
      AND (viewname LIKE '%quality%' OR viewname LIKE '%top_performing%')
    ORDER BY viewname;
  ")
  
  if [ -n "$VIEWS" ]; then
    echo -e "${GREEN}✅ 新增视图：${NC}"
    echo "$VIEWS" | while read -r view; do
      if [ -n "$view" ]; then
        echo "   - $view"
      fi
    done
  fi
  
  echo ""
  echo -e "${GREEN}======================================${NC}"
  echo -e "${GREEN}  迁移完成！✅${NC}"
  echo -e "${GREEN}======================================${NC}"
  echo ""
  echo "下一步："
  echo "1. 重启后端服务：cd backend && npm run dev"
  echo "2. 访问管理后台：http://localhost:5173/admin"
  echo "3. 测试内容质量管理功能"
  echo ""
else
  echo ""
  echo -e "${RED}❌ 数据库迁移失败${NC}"
  echo "请检查错误信息并修复后重试"
  exit 1
fi
