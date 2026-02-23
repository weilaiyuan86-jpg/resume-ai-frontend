# 首页定价模块集成指南

## 问题分析

首页价格模块显示"暂无可用的价格方案"，是因为：
1. 现有支付系统使用 `pricing_plans` 表（带 region/locale/stripe_price_id 字段）
2. 我们之前创建的新表结构与现有表不兼容
3. 需要统一使用现有表结构

## 解决方案

复用现有的 `pricing_plans` 表，添加 Admin 需要的扩展字段：
- `monthly_price` / `yearly_price` - 月付/年付价格（分）
- `yearly_discount` - 年付折扣
- `subtitle` - 副标题
- `feature_tags` - 标签数组
- `lang` - 简化语言标识

## 数据流向

```
┌─────────────────────────────────────────────────────────────┐
│  数据库 pricing_plans (统一表)                                │
│  - 现有字段: code, name, price, currency, stripe_price_id    │
│  - 新增字段: monthly_price, yearly_price, yearly_discount    │
│              subtitle, feature_tags, lang                    │
└──────────────┬──────────────────────────────────────────────┘
               │
       ┌───────┴───────┐
       ▼               ▼
┌─────────────┐  ┌─────────────────┐
│ 支付系统 API │  │ Admin 管理 API   │
│ /payments/* │  │ /admin/pricing/* │
└──────┬──────┘  └────────┬────────┘
       │                  │
       ▼                  ▼
┌─────────────┐  ┌─────────────────┐
│ 首页价格模块 │  │ Admin 后台定价页 │
│ Pricing.tsx │  │ Entitlements.tsx │
└─────────────┘  └─────────────────┘
```

## 部署步骤

### 1. 执行 Migration

```bash
psql -d your_database -f backend/src/database/migrations/007_pricing_plans.sql
```

这会：
- 扩展现有 `pricing_plans` 表
- 添加缺失字段
- 插入默认中英文定价方案

### 2. 重启后端服务

```bash
npm run dev
# 或
pm2 restart app
```

### 3. 验证数据

```sql
-- 检查定价方案是否插入
SELECT code, name, monthly_price/100 as monthly, currency, lang 
FROM pricing_plans 
WHERE lang = 'zh';

-- 应看到:
-- pro_monthly_cn    专业版      29   CNY   zh
-- career_monthly_cn 求职加速版  99   CNY   zh
```

### 4. 访问首页验证

打开首页，价格模块应显示：
- 专业版: ¥29/月
- 求职加速版: ¥99/月

## 后台管理

访问 `/admin/entitlements`

### 定价方案 Tab
- 显示当前语言的定价卡片
- 点击编辑按钮修改价格
- 支持新增/编辑/删除定价方案

### 修改价格步骤
1. 点击定价卡片上的编辑按钮
2. 修改月付/年付价格（单位：分）
3. 点击保存
4. 首页立即显示新价格

## 价格单位说明

| 显示 | 数据库存储 | 示例 |
|------|-----------|------|
| ¥29/月 | monthly_price: 2900 | 2900分 = 29元 |
| $9.9/月 | monthly_price: 990 | 990分 = 9.9美元 |

## API 端点

### 公开 API（首页使用）
```
GET /api/payments/plans?region=CN&locale=zh-CN
```

### Admin API（后台使用）
```
GET    /api/admin/entitlements/pricing?lang=zh
POST   /api/admin/entitlements/pricing        # 创建/更新
DELETE /api/admin/entitlements/pricing/:id    # 删除
POST   /api/admin/entitlements/pricing/sync-defaults  # 同步默认
```

## 中英文定价差异

| 套餐 | 中文价格 | 英文价格 | 差异说明 |
|------|---------|---------|---------|
| Free | ¥0 | $0 | 英文Free版功能更慷慨 |
| Pro | ¥29/月 | $9.9/月 | 对标Jobscan $49.95 |
| Career | ¥99/月 | $29/月 | 海外市场竞争激烈 |

## 故障排查

### 首页仍显示"暂无可用的价格方案"

1. 检查数据库是否有数据:
```sql
SELECT COUNT(*) FROM pricing_plans WHERE lang='zh' AND is_active=true;
```

2. 检查 API 是否正常:
```bash
curl /api/payments/plans?region=CN&locale=zh-CN
```

3. 检查字段是否存在:
```sql
SELECT column_name FROM information_schema.columns 
WHERE table_name='pricing_plans' AND column_name='monthly_price';
```

### 后台修改价格后首页未更新

检查 Admin API 是否保存成功:
```sql
SELECT name, monthly_price FROM pricing_plans WHERE code='pro_monthly_cn';
```

## 总结

- ✅ 复用现有 `pricing_plans` 表
- ✅ 首页和后台使用同一数据源
- ✅ 后台修改后首页实时更新
- ✅ 支持中英文两套独立定价
