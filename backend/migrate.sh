#!/usr/bin/env bash
set -euo pipefail

# 简单颜色输出
GREEN="\033[0;32m"
YELLOW="\033[1;33m"
RED="\033[0;31m"
NC="\033[0m"

info() { echo -e "${GREEN}[INFO]${NC} $*"; }
warn() { echo -e "${YELLOW}[WARN]${NC} $*"; }
error() { echo -e "${RED}[ERROR]${NC} $*"; exit 1; }

# 1. 检查 DATABASE_URL
if [ -z "${DATABASE_URL:-}" ]; then
  error "请先在环境变量中设置 DATABASE_URL，例如：
  export DATABASE_URL='postgres://user:password@host:5432/dbname'"
fi

# 2. 检查 psql 是否存在
if ! command -v psql >/dev/null 2>&1; then
  error "未找到 psql 命令，请先在服务器安装 postgresql-client"
fi

# 3. 计算项目根目录
BASE_DIR="$(cd "$(dirname "$0")" && pwd)"

info "使用数据库: \$DATABASE_URL"
info "项目目录: \$BASE_DIR"

run_sql_file() {
  local file="$1"
  if [ ! -f "\$file" ]; then
    return
  fi
  info "执行迁移: \$file"
  psql "\$DATABASE_URL" -v ON_ERROR_STOP=1 -f "\$file"
}

# 4. 依次执行 src/database/migrations 下的迁移
if [ -d "\$BASE_DIR/src/database/migrations" ]; then
  info "执行 src/database/migrations 下的迁移文件..."
  for f in \$(ls "\$BASE_DIR/src/database/migrations"/*.sql 2>/dev/null | sort); do
    run_sql_file "\$f"
  done
else
  warn "未找到目录: \$BASE_DIR/src/database/migrations"
fi

# 5. 依次执行 backend/migrations 下的迁移
if [ -d "\$BASE_DIR/migrations" ]; then
  info "执行 backend/migrations 下的迁移文件..."
  for f in \$(ls "\$BASE_DIR/migrations"/*.sql 2>/dev/null | sort); do
    run_sql_file "\$f"
  done
else
  warn "未找到目录: \$BASE_DIR/migrations"
fi

info "所有迁移执行完成"
