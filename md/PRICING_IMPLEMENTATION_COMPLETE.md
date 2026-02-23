# 定价方案实施完成文档

## 概述

已完成中英文两套定价方案的预置和动态管理功能。定价数据存储在数据库中，支持后台实时编辑。

---

## 📊 预置定价方案

### 中文定价方案 (CNY)

| 套餐 | 月付 | 年付 | 折扣 | 定位 |
|------|------|------|------|------|
| **免费版** | ¥0 | ¥0 | - | 初次体验 |
| **专业版** | ¥29 | ¥199 | 省43% | 积极求职人士 ⭐推荐 |
| **求职加速版** | ¥99 | ¥699 | 省41% | VIP服务 |

**中文功能亮点：**
- 免费版：5次ATS、3次AI润色、1次生成
- 专业版：无限ATS、无限润色、10次生成、全部模板
- 求职版：全部无限 + 人工服务（职业咨询、简历精修、真人面试）

### 英文定价方案 (USD)

| 套餐 | 月付 | 年付 | 折扣 | 定位 |
|------|------|------|------|------|
| **Free** | $0 | $0 | - | Getting Started |
| **Pro** | $9.9 | $79 | 省33% | Active Job Seekers ⭐Recommended |
| **Career** | $29 | $249 | 省28% | VIP Service |

**英文功能亮点：**
- Free：10次ATS、5次润色、3次生成（比中文更慷慨）
- Pro：无限ATS、无限润色、20次生成、LinkedIn优化
- Career：全部无限 + 更多人工服务次数

---

## 🗄️ 数据库表结构

```sql
pricing_plans
├── id: UUID (主键)
├── plan_type: varchar (free/pro/career)
├── lang: varchar (zh/en)
├── name: varchar (套餐名称)
├── subtitle: varchar (副标题)
├── monthly_price: integer (月付价格，单位：分)
├── yearly_price: integer (年付价格，单位：分)
├── yearly_discount: integer (折扣百分比)
├── currency: varchar (CNY/USD)
├── currency_symbol: varchar (¥/$)
├── sort_order: integer (排序)
├── is_active: boolean (是否启用)
├── is_recommended: boolean (是否推荐)
├── features: jsonb (功能亮点列表)
├── feature_tags: jsonb (标签，如["推荐"])
├── created_at/updated_at: 时间戳
```

---

## 🔌 API 接口

### 获取定价方案
```
GET /api/admin/entitlements/pricing?lang=zh

Response:
{
  "success": true,
  "data": [
    {
      "plan_type": "pro",
      "name": "专业版",
      "monthly_price": 2900,
      "monthly_price_decimal": 29.00,
      "yearly_discount": 43,
      "features": ["无限次 ATS", ...],
      ...
    }
  ]
}
```

### 保存定价方案
```
POST /api/admin/entitlements/pricing
Body: {
  "plan_type": "pro",
  "lang": "zh",
  "name": "专业版",
  "monthly_price": 2900,
  "yearly_price": 19900,
  "features": ["功能1", "功能2"]
}
```

### 同步默认定价
```
POST /api/admin/entitlements/pricing/sync-defaults
Body: { "lang": "zh" }
```

---

## 🎨 后台管理界面

### 定价方案 Tab
- ✅ 三列卡片展示 Free/Pro/Career
- ✅ 显示月付/年付价格
- ✅ 显示年付折扣标签
- ✅ 功能亮点列表
- ✅ "推荐"角标
- ✅ 点击编辑按钮修改

### 编辑功能
- ✅ 套餐名称
- ✅ 副标题
- ✅ 月付价格（分）
- ✅ 年付价格（分）
- ✅ 年付折扣（%）
- ✅ 是否推荐
- ✅ 功能亮点（每行一个）

---

## 🚀 部署步骤

### 1. 执行 Migration
```bash
psql -d your_database -f backend/src/database/migrations/007_pricing_plans.sql
```

### 2. 验证数据插入
```sql
SELECT plan_type, name, monthly_price/100 as price 
FROM pricing_plans 
WHERE lang = 'zh';
```

预期结果：
- free: 免费版, ¥0
- pro: 专业版, ¥29
- career: 求职加速版, ¥99

### 3. 访问后台
```
/admin/entitlements
```

默认显示"定价方案"标签，可直接查看和编辑。

---

## 📝 使用说明

### 修改价格
1. 点击定价卡片右上角的编辑按钮
2. 修改价格（注意单位是**分**，¥29 = 2900）
3. 点击保存

### 修改功能亮点
1. 在编辑对话框中找到"功能亮点"文本框
2. 每行输入一个功能点
3. 点击保存

### 设置推荐套餐
1. 编辑目标套餐
2. 开启"推荐套餐"开关
3. 保存后会显示"推荐"标签

### 同步默认定价
如果不小心改错了，点击顶部的"同步定价"按钮可恢复默认配置。

---

## 💡 设计说明

### 为什么价格用"分"存储？
- 避免浮点数精度问题
- 符合支付接口习惯（Stripe/支付宝都使用最小货币单位）
- 方便计算

### 中英文定价差异
| 维度 | 中文 | 英文 |
|------|------|------|
| Free ATS | 5次 | 10次 |
| Free AI | 3次 | 5次 |
| Pro价格 | ¥29 | $9.9 |
| 策略 | 国内市场 | 海外竞争更激烈 |

### 第三方服务定价
Career套餐包含的人工服务：
- 职业咨询（第三方对接中）
- 简历精修（第三方对接中）
- 真人面试（第三方对接中）

这些服务在实际对接第三方平台后才可使用，目前标记为"即将上线"。

---

## 🔮 后续扩展

1. **促销码系统** - 在pricing_plans基础上添加promo_codes表
2. **区域定价** - 添加region字段支持不同国家定价
3. **A/B测试** - 添加variant字段支持定价实验
4. **企业版** - 添加team/enterprise套餐类型
