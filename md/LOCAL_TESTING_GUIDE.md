# 本地测试指南

## 📦 预设数据同步

首次运行项目时，需要同步以下预设数据：

### 1. 会员权益数据（定价方案、权益定义、套餐配置）

**方法A：后台一键同步（推荐）**
1. 登录后台 → 会员权益
2. 点击右上角 **"同步所有预设"** 按钮
3. 等待页面刷新，即可看到完整数据

**方法B：命令行同步**
```bash
cd backend
npm run seed:entitlements
```

### 2. 简历模板数据

**方法A：后台一键同步（推荐）**
1. 登录后台 → 内容管理 → 简历模板
2. 点击右上角 **"同步预设模板"** 按钮
3. 等待页面刷新，即可看到5套模板

**方法B：命令行同步**
```bash
cd backend
npm run seed:templates
```

---

## 登录问题排查

## 快速诊断

### 方法1：运行诊断脚本（推荐）

```bash
node scripts/test-connection.js
```

这个脚本会自动检测：
- ✅ 后端服务是否运行
- ✅ API 端点是否正常
- ✅ 登录接口是否返回 JSON
- ✅ 前端代理是否配置正确

### 方法2：访问测试页面

**`http://localhost:5173/test-api.html`**

这个页面会：
1. 测试后端健康检查
2. 测试 API 连通性
3. 测试登录接口
4. 显示浏览器信息

---

## 常见错误："服务器返回了非 JSON 响应"

这个错误表示前端收到的是 HTML 页面而不是 JSON 数据，通常是因为：

### 原因 1：后端服务未启动
**现象：** 测试页面显示 "Failed to fetch" 或 404

**解决：**
```bash
cd backend
npm run dev
```

### 原因 2：代理配置错误
**现象：** 返回的是 Vite 的 404 页面 HTML

**解决：**
1. 检查 `.env` 文件：`VITE_API_URL=/api`（不是完整URL）
2. 重启前端：`Ctrl+C` 然后 `npm run dev`

### 原因 3：后端返回错误页面
**现象：** 返回的是 Express 错误页面 HTML

**解决：** 查看后端控制台错误日志

---

## 快速修复

如果你遇到"网络连接失败，请检查网络设置"错误，请按以下步骤操作：

### 1. 确认后端服务已启动

```bash
# 进入后端目录
cd backend

# 安装依赖（如果还没安装）
npm install

# 启动后端服务
npm run dev
```

后端默认运行在 `http://localhost:3001`，你会看到类似输出：
```
Server running on port 3001
Database connected successfully
```

### 2. 确认前端配置正确

`.env` 文件应该包含：
```env
VITE_API_URL=/api
```

如果之前设置为 `http://localhost:3001/api`，请改为 `/api`，让 Vite 代理生效。

### 3. 重启前端开发服务器

```bash
# 在前端项目根目录
npm run dev
```

前端默认运行在 `http://localhost:5173`

### 4. 测试登录

访问 `http://localhost:5173/login`，使用以下测试账号：

**管理员账号：**
- 邮箱：zhangyang_0105@qq.com
- 密码：Zy929931114@

**普通用户账号：**
- 在登录页点击"免费注册"创建新账号

---

## 详细排查步骤

### 检查后端是否运行

```bash
# 方法1：查看端口占用
lsof -i :3001

# 方法2：直接访问健康检查接口
curl http://localhost:3001/health

# 应该返回：
# {"status":"ok","timestamp":"2024-..."}
```

### 检查 Vite 代理是否生效

打开浏览器开发者工具（F12）→ Network 标签：

1. 尝试登录
2. 查看登录请求的 URL：
   - ✅ 正确：`/api/auth/login` → 代理生效
   - ❌ 错误：`http://localhost:3001/api/auth/login` → 代理未生效

如果代理未生效，检查：
1. `.env` 文件中 `VITE_API_URL` 是否为 `/api`
2. 是否重启了前端服务器
3. `vite.config.ts` 中 proxy 配置是否正确

### 浏览器控制台快速测试

在浏览器控制台（F12 → Console）粘贴以下代码测试API：

```javascript
// 测试1：健康检查
fetch('/health')
  .then(r => r.text())
  .then(t => console.log('健康检查:', t))
  .catch(e => console.error('健康检查失败:', e));

// 测试2：API测试端点
fetch('/api/test')
  .then(r => r.json())
  .then(j => console.log('API测试:', j))
  .catch(e => console.error('API测试失败:', e));

// 测试3：登录接口
fetch('/api/auth/login', {
  method: 'POST',
  headers: { 'Content-Type': 'application/json' },
  body: JSON.stringify({ email: 'zhangyang_0105@qq.com', password: 'Zy929931114@' })
})
  .then(r => r.text().then(t => ({ status: r.status, text: t })))
  .then(result => console.log('登录测试:', result))
  .catch(e => console.error('登录测试失败:', e));
```

### 检查数据库连接

如果后端启动但登录报错，可能是数据库问题：

```bash
# 检查后端日志
# 如果看到 "User database not available, using in-memory storage"
# 说明数据库未连接，但可以使用内存存储（仅开发测试）
```

---

## 常见问题

### Q: 提示 "Cannot POST /api/auth/login"

**原因：** 后端路由未正确加载

**解决：**
```bash
# 重启后端服务
cd backend
npm run dev
```

### Q: CORS 错误

**原因：** 前端地址不在后端 CORS 允许列表中

**解决：** 
检查 `backend/src/index.js` 中的 CORS 配置，确保包含你的前端地址：
```javascript
const allowedOrigins = NODE_ENV === 'production'
  ? [...]
  : ['http://localhost:5173', 'http://localhost:3000', 'http://127.0.0.1:5173'];
```

### Q: 数据库连接失败

**原因：** PostgreSQL 未启动或配置错误

**解决：**
1. 确保 PostgreSQL 服务已启动
2. 检查 `backend/.env` 中的 `DATABASE_URL`
3. 或使用内存存储模式（无需数据库，仅测试用）

---

## 完整启动命令

### 终端1：启动后端
```bash
cd /Users/zhangyang/Downloads/app/backend
npm install  # 首次运行
npm run dev
```

### 终端2：启动前端
```bash
cd /Users/zhangyang/Downloads/app
npm install  # 首次运行
npm run dev
```

### 终端3：启动 AI 服务（可选）
```bash
cd /Users/zhangyang/Downloads/app/ai-service
npm install  # 首次运行
npm run dev
```

---

## 验证所有服务

访问以下地址检查服务状态：

| 服务 | 地址 | 预期响应 |
|------|------|---------|
| 前端 | http://localhost:5173 | 正常显示页面 |
| 后端 | http://localhost:3001/health | `{"status":"ok"}` |
| AI服务 | http://localhost:3002/health | `{"status":"ok"}` |

---

## 仍然无法解决？

请提供以下信息：

1. 后端启动日志（前20行）
2. 前端启动日志（前20行）
3. 浏览器开发者工具 Console 的错误信息
4. 浏览器开发者工具 Network 中失败的请求详情
