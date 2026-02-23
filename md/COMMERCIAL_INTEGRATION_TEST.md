# 商业化系统链接验证指南

## 快速验证步骤

### 1. 验证后端API正常工作

```bash
# 1. 启动后端服务
cd backend
npm run dev

# 2. 测试获取价格方案API
curl http://localhost:3001/api/payments/plans?region=CN&locale=zh-CN

# 期望返回: 包含cn_pro、cn_career等价格方案
```

### 2. 验证前端定价页面

1. 访问 http://localhost:5173/pricing
2. 打开浏览器开发者工具 (F12)
3. 查看 Network 标签
4. 应该能看到对 `/api/payments/plans` 的请求
5. 价格卡片应该显示从数据库获取的价格（而不是硬编码的¥49）

### 3. 验证支付流程（测试模式）

#### 步骤1: 确保已登录
```javascript
// 在浏览器控制台检查
localStorage.getItem('token')  // 应该返回token字符串
```

#### 步骤2: 点击专业版"开始专业检查"按钮
- 未登录用户会被跳转到登录页
- 已登录用户会调用 `POST /api/payments/checkout`

#### 步骤3: 检查订单创建
```bash
# 在数据库中查看刚创建的订单
psql -U your_user -d your_db -c "SELECT * FROM orders ORDER BY created_at DESC LIMIT 1;"
```

#### 步骤4: 使用Stripe测试卡
- 在Stripe支付页面使用测试卡号: `4242 4242 4242 4242`
- 任意未来日期 + 任意3位CVC

#### 步骤5: 验证支付成功
- 应该跳转到 `/payment/success?order_id=cs_test_xxx`
- 页面应该显示订单详情
- 数据库中订单状态应该为 `paid`

### 4. 验证会员权益升级

```bash
# 检查用户权益是否已更新
psql -U your_user -d your_db -c "SELECT user_id, plan_type, entitlements FROM user_entitlements WHERE user_id = YOUR_USER_ID;"
```

## 常见问题排查

### 问题1: 定价页面显示"暂无可用的价格方案"

**原因**: 数据库中没有价格方案数据

**解决**:
```bash
# 重新运行迁移脚本
psql -U your_user -d your_db -f backend/migrations/006_commercial_system.sql
```

### 问题2: 点击购买提示"该方案未配置Stripe价格"

**原因**: pricing_plans 表中的 stripe_price_id 为空

**解决**:
1. 在Stripe Dashboard中创建产品价格
2. 更新数据库:
```sql
UPDATE pricing_plans SET stripe_price_id = 'price_xxxxxxxxxxxxx' WHERE code = 'cn_pro';
```

### 问题3: 支付成功后权益未更新

**原因**: Webhook未正确配置或签名验证失败

**解决**:
1. 检查 `.env` 中的 `STRIPE_WEBHOOK_SECRET`
2. 查看后端日志中的webhook处理信息
3. 使用Stripe CLI测试:
```bash
stripe listen --forward-to localhost:3001/api/webhooks/stripe
```

### 问题4: 跨域错误 (CORS)

**原因**: 前端和后端域名不匹配

**解决**:
1. 检查 `backend/.env` 中的 `FRONTEND_URL`
2. 检查 `frontend/.env` 中的 `VITE_API_BASE_URL`

## API端点速查表

### 公共端点（无需登录）
```
GET /api/payments/plans?region=CN&locale=zh-CN
```

### 需要登录
```
POST /api/payments/checkout
GET  /api/payments/check-session?session_id=xxx
GET  /api/user/entitlements
GET  /api/orders
```

### 需要管理员权限
```
GET  /api/admin/pricing/plans
POST /api/admin/pricing/plans
GET  /api/admin/orders
POST /api/admin/orders/:id/refund
```

## Webhook事件处理验证

### 检查Webhook是否收到事件

在后端日志中应该能看到:
```
Received Stripe event: checkout.session.completed
Payment completed for user 123, upgraded to pro
```

### 手动测试Webhook

```bash
# 使用Stripe CLI
curl -X POST http://localhost:3001/api/webhooks/stripe \
  -H "Content-Type: application/json" \
  -H "Stripe-Signature: 无效签名" \
  -d '{"type":"test"}'

# 应该返回 400 (签名验证失败)
```

## 数据库状态检查

### 检查核心表数据

```sql
-- 价格方案
SELECT code, name, price, currency, is_active, stripe_price_id 
FROM pricing_plans 
WHERE is_active = true;

-- 最近的订单
SELECT order_no, user_email, plan_name, amount, payment_status, created_at 
FROM orders 
ORDER BY created_at DESC 
LIMIT 5;

-- 用户权益
SELECT u.email, ue.plan_type, ue.plan_expires_at 
FROM user_entitlements ue 
JOIN users u ON ue.user_id = u.id 
LIMIT 5;

-- 使用记录
SELECT feature_key, COUNT(*), SUM(quantity) 
FROM usage_records 
GROUP BY feature_key;
```

## 性能检查

### 定价页面加载时间

目标: API响应时间 < 200ms

```bash
# 测试API性能
curl -o /dev/null -s -w "Total time: %{time_total}s\n" \
  http://localhost:3001/api/payments/plans?region=CN
```

## 功能完整性检查清单

- [ ] 定价页面显示动态价格
- [ ] 点击购买创建订单
- [ ] Stripe支付页面正常跳转
- [ ] 支付成功后权益自动升级
- [ ] 支付成功页面显示订单详情
- [ ] 管理后台价格管理可编辑价格
- [ ] 管理后台订单管理显示订单列表
- [ ] 管理后台可执行退款
- [ ] 用户个人中心显示权益卡片
- [ ] Webhook事件正确处理
