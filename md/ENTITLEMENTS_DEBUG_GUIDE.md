# 权益定义保存问题诊断指南

## 🔍 问题：点击保存后没反应

请按照以下步骤逐步排查：

---

## 步骤 1: 检查是否登录且有管理员权限

**操作：**
```
1. 访问：http://localhost:5173/admin
2. 确认能看到后台管理界面
3. 打开浏览器 Console（F12）
4. 运行：localStorage.getItem('token')
```

**预期结果：**
```
✅ 应该看到：一串 token 字符串
❌ 如果看到 null：说明未登录，请先登录
```

---

## 步骤 2: 测试后端 API 是否可访问

**操作：**
```bash
# 在终端运行
curl http://localhost:3001/health
```

**预期结果：**
```json
✅ {"success": true, ...}
❌ 如果连接失败：后端服务未启动
```

**解决：**
```bash
cd /Users/zhangyang/Downloads/app/backend
npm run dev
```

---

## 步骤 3: 测试权益配置 API

**操作：**
```bash
# 替换 YOUR_TOKEN 为实际的 token
curl http://localhost:3001/api/admin/entitlements/config \
  -H "Authorization: Bearer YOUR_TOKEN"
```

**预期结果：**
```json
✅ {
  "success": true,
  "data": {
    "definitions": [...],
    "plans": [...]
  }
}
```

**❌ 如果返回 401/403：**
- Token 无效或过期
- 用户不是管理员

**❌ 如果返回 500：**
- 数据库连接失败
- 后端代码错误

---

## 步骤 4: 前端调试 - 查看点击保存时的日志

**操作：**
```
1. 访问：http://localhost:5173/admin/entitlements
2. 按 F12 打开开发者工具
3. 切换到 Console 标签
4. 点击「权益定义」标签
5. 点击「添加权益」
6. 填写简单信息：
   - Key: test_123
   - 名称：测试
   - 重置周期：每月
7. 点击「保存」
8. 观察 Console 输出
```

**应该看到的日志：**
```javascript
=== 开始保存 ===
保存的数据：{ key: 'test_123', name: '测试', ... }
```

**❌ 如果什么都没看到：**
- 按钮点击事件未触发
- 验证失败提前返回
- 组件未正确渲染

**✅ 如果看到了：**
继续下一步...

---

## 步骤 5: 检查 Network 请求

**操作：**
```
1. 在开发者工具中切换到 Network 标签
2. 再次点击「保存」
3. 查找请求：definitions
4. 点击查看详情
```

**检查项：**

### 请求 URL
```
✅ 应该是：http://localhost:3001/api/admin/entitlements/definitions
❌ 如果是其他：API 地址配置错误
```

### 请求方法
```
✅ 应该是：POST
❌ 如果是 GET：代码错误
```

### 请求头
```
✅ 应该包含：
   Content-Type: application/json
   Authorization: Bearer xxx
❌ 如果缺少：请求配置错误
```

### 请求体
```json
✅ 应该包含：
{
  "key": "test_123",
  "name": "测试",
  "resetPeriod": "monthly",
  ...
}
❌ 如果是空：数据未正确传递
```

### 响应状态码
```
✅ 200 OK - 成功
❌ 400 Bad Request - 请求参数错误
❌ 401 Unauthorized - 未授权
❌ 403 Forbidden - 权限不足
❌ 500 Internal Server Error - 后端错误
```

### 响应内容
```json
✅ 成功：
{
  "success": true,
  "message": "权益定义已创建",
  "data": {...}
}

❌ 失败：
{
  "success": false,
  "message": "错误信息"
}
```

---

## 步骤 6: 检查后端日志

**操作：**
```bash
# 如果后端在终端运行
# 直接查看终端输出

# 或者查看日志文件
tail -f /Users/zhangyang/Downloads/app/backend/logs/app.log
```

**应该看到的日志：**
```
收到保存请求：{ key: 'test_123', name: '测试', ... }
已创建权益定义：{ id: '...', key: 'test_123', ... }
```

**❌ 如果没看到：**
- 请求未到达后端
- 路由未正确注册
- 中间件拦截了请求

---

## 步骤 7: 检查数据库表

**操作：**
```bash
# 如果有 psql
psql $DATABASE_URL -c "\dt entitlement*"

# 或者用其他数据库客户端
```

**应该看到：**
```
entitlement_definitions
plan_entitlements
```

**❌ 如果表不存在：**
```bash
# 运行数据库迁移
cd /Users/zhangyang/Downloads/app/backend
psql $DATABASE_URL -f migrations/007_entitlements_system.sql
```

---

## 步骤 8: 前端刷新机制

**操作：**
```javascript
// 在浏览器 Console 中运行
// 手动触发刷新
window.__reactQueryClient.invalidateQueries({
  queryKey: ['admin', 'entitlements-config']
});
```

**检查：**
```
✅ 列表刷新 - queryClient 工作正常
❌ 不刷新 - React Query 配置问题
```

---

## 🐛 常见问题及解决方案

### 问题 1: 401 Unauthorized

**原因：** Token 无效或过期

**解决：**
```javascript
// 在 Console 中检查
console.log(localStorage.getItem('token'));

// 如果为 null，重新登录
// 如果不为 null，尝试刷新
```

### 问题 2: 403 Forbidden

**原因：** 用户不是管理员

**解决：**
```javascript
// 检查用户角色
// 需要 super_admin 或 admin 权限
```

### 问题 3: 500 Internal Server Error

**原因：** 后端代码错误

**解决：**
```bash
# 查看后端日志
# 检查数据库连接
# 检查表是否存在
```

### 问题 4: Network Error

**原因：** 后端服务未运行

**解决：**
```bash
# 启动后端
cd /Users/zhangyang/Downloads/app/backend
npm run dev
```

### 问题 5: 保存成功但不刷新

**原因：** React Query 缓存问题

**解决：**
```typescript
// 修改 onSuccess
onSuccess: (data) => {
  console.log('保存成功:', data);
  // 强制刷新
  queryClient.invalidateQueries({ 
    queryKey: ['admin', 'entitlements-config'],
    type: 'all',
    exact: false
  });
  // 或者重新加载页面
  window.location.reload();
};
```

---

## 📋 完整测试清单

**请按顺序勾选：**

- [ ] 后端服务运行在 3001 端口
- [ ] 前端服务运行在 5173 端口
- [ ] 已登录且有管理员权限
- [ ] 能访问 `/admin/entitlements` 页面
- [ ] Console 无 JavaScript 错误
- [ ] Network 能看到 API 请求
- [ ] API 返回 200 状态码
- [ ] 响应包含 `success: true`
- [ ] 对话框自动关闭
- [ ] 显示"保存成功"提示
- [ ] 列表刷新显示新权益

---

## 🆘 仍然无法解决？

**请提供以下信息：**

1. **浏览器 Console 截图**
   - 包含所有日志和错误

2. **Network 请求详情**
   - 请求 URL
   - 请求头
   - 请求体
   - 响应状态码
   - 响应内容

3. **后端日志**
   - 保存时的日志输出
   - 任何错误信息

4. **数据库状态**
   - 表是否存在
   - 是否有连接错误

---

**更新时间：** 2026-02-22  
**版本：** v1.2.1
