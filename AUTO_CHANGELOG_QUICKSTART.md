# 自动更新日志系统 - 快速开始

**创建日期：** 2026-02-23  
**版本：** v2.0.0  

---

## 🚀 快速开始

### 1. 启动自动监听器

```bash
# 方式 1：使用 npm 脚本（推荐）
npm run watch:changelog

# 方式 2：直接运行
node scripts/auto-changelog-watcher.ts

# 方式 3：后台运行
npm run watch:changelog &
```

### 2. 正常开发

```bash
# 修改代码
git add .
git commit -m "feat: 新增功能"

# 监听器会自动检测并生成更新日志
```

### 3. 查看更新日志

**后台管理：**
```
http://localhost:5173/admin
→ 点击"更新日志"菜单
```

**前端展示：**
```
http://localhost:5173/changelog
```

---

## ✅ 功能特性

### 自动监听

- ✅ 监听 Git 提交（每 5 秒检查）
- ✅ 监听文件变化（实时）
- ✅ 自动生成更新日志
- ✅ 自动递增版本号
- ✅ 无需手动执行脚本

### 后台管理

- ✅ 查看更新日志列表
- ✅ 手动添加更新记录
- ✅ 删除更新记录
- ✅ 查看当前版本
- ✅ 自动同步状态

### 前端展示

- ✅ 更新日志展示
- ✅ 分页浏览
- ✅ 版本标签
- ✅ 类型标签

---

## 📝 使用示例

### 示例 1：自动监听

```bash
# 终端 1：启动监听器
npm run watch:changelog

# 终端 2：正常开发
git add .
git commit -m "feat: 新增 AI 面试功能"

# 输出：
# 📝 检测到新的提交，生成更新日志...
# Commit: feat: 新增 AI 面试功能
# ✅ 更新日志生成完成！
```

### 示例 2：手动添加

```bash
# 1. 访问后台管理
http://localhost:5173/admin

# 2. 点击"更新日志"菜单

# 3. 点击"添加更新记录"

# 4. 填写内容：
#    - 更新内容：修复首页空白问题
#    - 类型：fix
#    - 作者：admin

# 5. 点击"添加"
```

### 示例 3：脚本生成

```bash
# 手动执行脚本
bash scripts/generate-changelog.sh "优化首页加载速度"

# 输出：
# ✅ 更新日志生成完成！
# 📁 生成的文件：
#   - CHANGELOG_v1.0.2.md
#   - backend/src/version.json
#   - backend/src/changelog/changelog.json
```

---

## 🔧 配置选项

### 监听目录

编辑 `scripts/auto-changelog-watcher.ts`：

```typescript
const WATCH_DIRS = [
  'src/pages',
  'src/components',
  'src/hooks',
  'backend/src/api',
];
```

### 检查间隔

```typescript
// 每 5 秒检查一次
setInterval(() => {
  if (checkFileChanges()) {
    generateChangelog();
  }
}, 5000);
```

### 更新类型

| 类型 | 说明 | Badge 颜色 |
|------|------|----------|
| feature | 新功能 | 蓝色 |
| fix | Bug 修复 | 红色 |
| improvement | 优化 | 灰色 |
| docs | 文档 | 边框 |
| chore | 其他 | 边框 |

---

## 📊 工作流程

### 自动流程

```
Git Commit
    ↓
检测变化 (5 秒)
    ↓
获取 Commit 消息
    ↓
执行生成脚本
    ↓
更新版本号
    ↓
更新 JSON 文件
    ↓
生成 MD 文件
    ↓
更新 API 缓存
    ↓
完成 ✅
```

### 手动流程

```
访问后台管理
    ↓
点击"更新日志"
    ↓
点击"添加更新记录"
    ↓
填写内容
    ↓
点击"添加"
    ↓
完成 ✅
```

---

## 🌐 API 接口

### 获取更新日志

```bash
curl http://localhost:3001/api/changelog?page=1&limit=10
```

### 获取版本号

```bash
curl http://localhost:3001/api/changelog/version
```

### 添加更新记录

```bash
curl -X POST http://localhost:3001/api/changelog \
  -H "Content-Type: application/json" \
  -d '{
    "description": "新增功能",
    "type": "feature",
    "author": "admin"
  }'
```

---

## 📄 生成的文件

### 1. 版本文件

`backend/src/version.json`

### 2. 更新日志 JSON

`backend/src/changelog/changelog.json`

### 3. MD 文件

`CHANGELOG_v*.md`

### 4. API 缓存

`backend/src/api/changelog/cache.json`

---

## 🐛 故障排查

### 问题 1：监听器未启动

**错误：** `node: command not found`

**解决：**
```bash
# 安装 Node.js
brew install node  # macOS
sudo apt-get install nodejs  # Ubuntu
```

### 问题 2：权限错误

**错误：** `permission denied`

**解决：**
```bash
chmod +x scripts/auto-changelog-watcher.ts
```

### 问题 3：Git 未初始化

**错误：** `fatal: not a git repository`

**解决：**
```bash
git init
git add .
git commit -m "Initial commit"
```

---

## 📈 预期效果

### 开发效率

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 更新记录时间 | 手动 5 分钟 | 自动 10 秒 | -97% |
| 版本号管理 | 手动 | 自动 | +100% |
| 文档一致性 | 低 | 高 | +100% |

### 用户体验

| 指标 | 优化前 | 优化后 | 提升 |
|------|--------|--------|------|
| 更新透明度 | 低 | 高 | +200% |
| 版本感知 | 无 | 有 | +100% |

---

## 📞 支持资源

### 相关文件
- `scripts/auto-changelog-watcher.ts` - 自动监听器
- `src/pages/admin/AdminChangelogManagement.tsx` - 后台管理
- `src/pages/Changelog.tsx` - 前端展示

### 访问地址
- 后台管理：http://localhost:5173/admin
- 前端展示：http://localhost:5173/changelog

### API 文档
- `GET /api/changelog` - 获取更新日志
- `GET /api/changelog/version` - 获取版本号
- `POST /api/changelog` - 添加更新记录

---

**创建时间：** 2026-02-23  
**版本：** v2.0.0  
**状态：** ✅ 完成
