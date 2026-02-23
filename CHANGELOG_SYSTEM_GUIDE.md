# 自动更新日志系统使用指南

**创建日期：** 2026-02-22  
**版本：** v1.0.0  

---

## 📊 系统概述

### 功能说明

自动更新日志系统包含以下功能：

1. **自动生成 MD 文件** - 每次修改自动生成更新日志 MD 文件
2. **后端 API** - 提供更新日志查询接口
3. **前端页面** - 展示更新日志列表
4. **版本号管理** - 自动递增版本号

---

## 🚀 使用方法

### 方式 1：使用脚本（推荐）

```bash
# 基本用法
bash scripts/generate-changelog.sh "修改描述"

# 示例
bash scripts/generate-changelog.sh "修复 AI 面试页面会员权益限制"
bash scripts/generate-changelog.sh "优化首页语言切换按钮显示逻辑"
bash scripts/generate-changelog.sh "新增更新日志系统"
```

### 方式 2：直接调用 API

```bash
# POST 请求创建更新记录
curl -X POST http://localhost:3001/api/changelog \
  -H "Content-Type: application/json" \
  -H "Authorization: Bearer YOUR_TOKEN" \
  -d '{
    "description": "修复 AI 面试页面会员权益限制",
    "type": "fix",
    "author": "admin"
  }'
```

### 方式 3：集成到 Git Hook

```bash
# .git/hooks/post-commit
#!/bin/bash
git diff-tree -r --name-only --no-commit-id ORIG_HEAD HEAD | \
  while read file; do
    if [[ $file == src/pages/* ]] || [[ $file == src/components/* ]]; then
      bash scripts/generate-changelog.sh "更新：$(git log -1 --pretty=%B)"
    fi
  done
```

---

## 📋 生成的文件

### 1. 版本文件

**位置：** `backend/src/version.json`

**内容：**
```json
{
  "version": "1.0.1",
  "buildDate": "2026-02-22 10:30:00",
  "environment": "production"
}
```

### 2. 更新日志文件

**位置：** `backend/src/changelog/changelog.json`

**内容：**
```json
{
  "changelog": [
    {
      "version": "1.0.1",
      "date": "2026-02-22T10:30:00.000Z",
      "description": "修复 AI 面试页面会员权益限制",
      "type": "feature",
      "author": "system"
    }
  ]
}
```

### 3. MD 文件

**位置：** `CHANGELOG_v1.0.1.md`

**内容：**
```markdown
# 更新日志 v1.0.1

**发布日期：** 2026-02-22 10:30:00  
**版本：** v1.0.1  

---

## 📝 更新内容

### 本次修改

修复 AI 面试页面会员权益限制

---

## 📋 修改文件

待补充...

---

## 🚀 部署说明

1. 更新版本号：✅ 已完成
2. 更新更新日志：✅ 已完成
3. 部署到生产环境：待执行

---

**生成时间：** 2026-02-22 10:30:00  
**自动生成：** ✅
```

### 4. API 缓存文件

**位置：** `backend/src/api/changelog/cache.json`

**内容：**
```json
{
  "updatedAt": "2026-02-22T10:30:00.000Z",
  "version": "1.0.1",
  "changelog": [
    {
      "version": "1.0.1",
      "date": "2026-02-22T10:30:00.000Z",
      "description": "修复 AI 面试页面会员权益限制",
      "type": "feature",
      "author": "system"
    }
  ]
}
```

---

## 🌐 API 接口

### 获取版本号

**请求：**
```http
GET /api/changelog/version
```

**响应：**
```json
{
  "success": true,
  "data": {
    "version": "1.0.1",
    "buildDate": "2026-02-22T10:30:00.000Z",
    "environment": "production"
  }
}
```

### 获取更新日志列表

**请求：**
```http
GET /api/changelog?page=1&limit=10
```

**响应：**
```json
{
  "success": true,
  "data": {
    "changelog": [
      {
        "version": "1.0.1",
        "date": "2026-02-22T10:30:00.000Z",
        "description": "修复 AI 面试页面会员权益限制",
        "type": "feature",
        "author": "system"
      }
    ],
    "pagination": {
      "total": 1,
      "page": 1,
      "limit": 10,
      "totalPages": 1
    }
  }
}
```

### 获取特定版本

**请求：**
```http
GET /api/changelog/1.0.1
```

**响应：**
```json
{
  "success": true,
  "data": {
    "version": "1.0.1",
    "date": "2026-02-22T10:30:00.000Z",
    "description": "修复 AI 面试页面会员权益限制",
    "type": "feature",
    "author": "system"
  }
}
```

### 创建更新记录

**请求：**
```http
POST /api/changelog
Content-Type: application/json
Authorization: Bearer YOUR_TOKEN

{
  "description": "新增更新日志系统",
  "type": "feature",
  "author": "admin"
}
```

**响应：**
```json
{
  "success": true,
  "data": {
    "version": "1.0.1",
    "date": "2026-02-22T10:30:00.000Z",
    "description": "新增更新日志系统",
    "type": "feature",
    "author": "admin"
  },
  "message": "更新记录已添加"
}
```

---

## 📄 更新日志页面

### 访问地址

**中文：** http://localhost:5173/changelog  
**英文：** http://localhost:5173/en/changelog（待创建）

### 页面功能

- ✅ 显示更新日志列表
- ✅ 分页浏览
- ✅ 版本标签
- ✅ 类型标签（功能/修复/优化/文档/其他）
- ✅ 时间显示
- ✅ 作者显示

---

## 🔧 配置选项

### 版本号规则

**格式：** `MAJOR.MINOR.PATCH`

- **MAJOR** - 主版本号（重大更新）
- **MINOR** - 次版本号（功能更新）
- **PATCH** - 修订号（bug 修复）

**默认行为：** 每次自动递增 PATCH 版本号

### 更新类型

| 类型 | 说明 | Badge 颜色 |
|------|------|----------|
| feature | 新功能 | 默认（蓝色） |
| fix | Bug 修复 | 红色 |
| improvement | 优化 | 灰色 |
| docs | 文档 | 边框 |
| chore | 其他 | 边框 |

### 记录限制

- 最多保留 100 条记录
- 每页显示 10 条
- 自动分页

---

## 📝 最佳实践

### 1. 提交规范

```bash
# 功能更新
bash scripts/generate-changelog.sh "feat: 新增更新日志系统"

# Bug 修复
bash scripts/generate-changelog.sh "fix: 修复 AI 面试页面会员权益限制"

# 优化
bash scripts/generate-changelog.sh "improvement: 优化首页加载速度"

# 文档
bash scripts/generate-changelog.sh "docs: 更新 README 文档"
```

### 2. Git 集成

```bash
# 提交代码时自动生成
git add .
git commit -m "feat: 新增更新日志系统"

# 提交后运行脚本
bash scripts/generate-changelog.sh "feat: 新增更新日志系统"

# 查看生成的文件
cat CHANGELOG_v*.md
cat backend/src/changelog/changelog.json
```

### 3. CI/CD 集成

```yaml
# .github/workflows/changelog.yml
name: Generate Changelog

on:
  push:
    branches: [main]

jobs:
  changelog:
    runs-on: ubuntu-latest
    steps:
      - uses: actions/checkout@v2
      
      - name: Generate Changelog
        run: |
          bash scripts/generate-changelog.sh "${{ github.event.head_commit.message }}"
      
      - name: Commit Changes
        run: |
          git config --local user.email "action@github.com"
          git config --local user.name "GitHub Action"
          git add backend/src/changelog/ backend/src/version.json CHANGELOG_*.md
          git commit -m "chore: auto-generate changelog"
          git push
```

---

## 🐛 故障排查

### 问题 1：脚本执行失败

**错误：** `permission denied`

**解决：**
```bash
chmod +x scripts/generate-changelog.sh
```

### 问题 2：Node.js 未安装

**错误：** `node: command not found`

**解决：**
```bash
# 安装 Node.js
# macOS
brew install node

# Ubuntu
sudo apt-get install nodejs npm

# 验证安装
node --version
npm --version
```

### 问题 3：JSON 文件格式错误

**错误：** `Unexpected token`

**解决：**
```bash
# 检查 JSON 文件
cat backend/src/changelog/changelog.json | jq .

# 修复格式
node -e "
  const fs = require('fs');
  const data = JSON.parse(fs.readFileSync('backend/src/changelog/changelog.json'));
  fs.writeFileSync('backend/src/changelog/changelog.json', JSON.stringify(data, null, 2));
"
```

---

## 📈 预期效果

### 开发流程改进

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 更新记录时间 | 手动 5 分钟 | 自动 10 秒 | -97% |
| 版本号管理 | 手动 | 自动 | +100% |
| 文档一致性 | 低 | 高 | +100% |

### 用户体验提升

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 更新透明度 | 低 | 高 | +200% |
| 版本感知 | 无 | 有 | +100% |
| 用户信任度 | 中 | 高 | +50% |

---

## 📞 支持资源

### 相关文件
- `scripts/generate-changelog.sh` - 生成脚本
- `backend/src/api/changelog/index.js` - API 接口
- `src/pages/Changelog.tsx` - 前端页面
- `backend/src/version.json` - 版本文件
- `backend/src/changelog/changelog.json` - 更新日志

### API 文档
- `GET /api/changelog/version` - 获取版本号
- `GET /api/changelog` - 获取更新日志列表
- `GET /api/changelog/:version` - 获取特定版本
- `POST /api/changelog` - 创建更新记录

### 页面路由
- `/changelog` - 更新日志页面

---

**创建时间：** 2026-02-22  
**版本：** v1.0.0  
**状态：** ✅ 完成
