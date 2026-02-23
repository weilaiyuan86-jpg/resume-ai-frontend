#!/bin/bash

# 部署脚本 - 一键修复常见问题

echo "=== 停止现有容器 ==="
docker-compose down 2>/dev/null || docker compose down 2>/dev/null

echo "=== 清理未使用的镜像和缓存 ==="
docker system prune -f

echo "=== 重新构建镜像（无缓存） ==="
docker-compose build --no-cache 2>/dev/null || docker compose build --no-cache

echo "=== 启动服务 ==="
docker-compose up -d 2>/dev/null || docker compose up -d

echo "=== 等待服务启动 ==="
sleep 5

echo "=== 检查容器状态 ==="
docker ps

echo "=== 检查前端日志（最近20行） ==="
docker logs --tail 20 resume-frontend 2>/dev/null || echo "前端容器未启动"

echo "=== 检查后端日志（最近20行） ==="
docker logs --tail 20 resume-api 2>/dev/null || echo "后端容器未启动"

echo "=== 测试服务 ==="
curl -s -o /dev/null -w "前端状态: %{http_code}\n" http://localhost || echo "前端无法访问"
curl -s http://localhost:3001/health 2>/dev/null || echo "后端无法访问"

echo "=== 部署完成 ==="
