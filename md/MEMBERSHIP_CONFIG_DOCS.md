# 会员权益系统配置文档

## 📋 概述

会员权益系统允许为不同套餐（免费版、专业版、求职加速版）配置不同的功能使用限制。所有配置可通过后台管理界面实时调整，无需重启服务。

---

## 🎯 核心概念

### 1. 权益定义 (Entitlement Definitions)

权益定义是系统中所有可用功能的列表。

| 字段 | 说明 | 示例 |
|------|------|------|
| `key` | 权益唯一标识符 | `ats_check` |
| `name` | 中文名称 | ATS 简历检测 |
| `name_en` | 英文名称 | ATS Resume Check |
| `description` | 中文描述 | 检测简历 ATS 兼容性 |
| `unit` | 中文单位 | 次 |
| `reset_period` | 重置周期 | monthly/yearly/never |

### 2. 套餐类型 (Plan Types)

| 套餐 | Key | 说明 |
|------|-----|------|
| 免费版 | `free` | 基础功能，有限额度 |
| 专业版 | `pro` | 无限使用 + 高级功能 |
| 求职加速版 | `career` | 全部功能无限使用 + 咨询服务 |

### 3. 限制值规则

| 值 | 含义 | 显示 |
|----|------|------|
| `-1` | 无限制 | ♾️ 无限 |
| `0` | 不可用 | ❌ 不可用 |
| `正整数` | 限制次数 | 🔢 X 次/月 |

---

## 🔧 后台配置

### 访问路径

```
http://localhost:5173/admin/entitlements
```

### 配置步骤

#### 1. 权益定义管理

1. 访问后台 → 会员权益配置
2. 点击「权益定义」标签
3. 点击「添加权益」或编辑现有权益
4. 填写必填项：
   - **Key**: 唯一标识符（如：`ats_check`）
   - **中文名称**: 功能显示名称
   - **重置周期**: 选择每月/每年/永久
5. 点击「保存」

#### 2. 套餐权益配置

1. 切换到「套餐配置」标签
2. 选择要编辑的套餐（免费版/专业版/求职加速版）
3. 修改各权益的限制值：
   - 输入 `-1` 表示无限制
   - 输入 `0` 表示不可用
   - 输入正整数表示限制次数
4. 修改后自动保存

---

## 📊 默认配置

### 免费版权益

| 权益项目 | 限制 | 重置周期 |
|---------|------|---------|
| ATS 简历检测 | 3 次/月 | 每月 |
| AI 智能润色 | 1 次/月 | 每月 |
| 简历存储 | 3 份 | 永久 |
| 高级模板 | 不可用 | - |
| AI 模拟面试 | 0 次/月 | 每月 |
| 职业咨询 | 0 次/月 | 每月 |

### 专业版权益

| 权益项目 | 限制 | 重置周期 |
|---------|------|---------|
| ATS 简历检测 | 无限 | - |
| AI 智能润色 | 无限 | - |
| 简历存储 | 无限 | - |
| 高级模板 | 可用 | - |
| AI 模拟面试 | 5 次/月 | 每月 |
| 职业咨询 | 0 次/月 | 每月 |

### 求职加速版权益

| 权益项目 | 限制 | 重置周期 |
|---------|------|---------|
| ATS 简历检测 | 无限 | - |
| AI 智能润色 | 无限 | - |
| 简历存储 | 无限 | - |
| 高级模板 | 可用 | - |
| AI 模拟面试 | 无限 | - |
| 职业咨询 | 2 次/月 | 每月 |

---

## 🔌 API 接口

### 获取权益配置

```http
GET /api/admin/entitlements/config
Authorization: Bearer <token>
```

响应：
```json
{
  "success": true,
  "data": {
    "definitions": [
      {
        "key": "ats_check",
        "name": "ATS 简历检测",
        "name_en": "ATS Resume Check",
        "unit": "次",
        "reset_period": "monthly"
      }
    ],
    "plans": [
      {
        "planType": "free",
        "entitlements": {
          "ats_check": { "limit": 3, "period": "monthly" }
        }
      }
    ]
  }
}
```

### 保存权益定义

```http
POST /api/admin/entitlements/definitions
Authorization: Bearer <token>
Content-Type: application/json

{
  "key": "ats_check",
  "name": "ATS 简历检测",
  "name_en": "ATS Resume Check",
  "description": "检测简历 ATS 兼容性",
  "unit": "次",
  "unit_en": "times",
  "reset_period": "monthly"
}
```

### 更新套餐权益

```http
POST /api/admin/entitlements/plans/update
Authorization: Bearer <token>
Content-Type: application/json

{
  "planType": "free",
  "entitlementKey": "ats_check",
  "limit": 5
}
```

### 检查用户权益

```http
GET /api/user/entitlements/check/:featureKey
Authorization: Bearer <token>
```

响应：
```json
{
  "success": true,
  "data": {
    "allowed": true,
    "currentUsage": 2,
    "limit": 3,
    "remaining": 1,
    "featureName": "ATS 简历检测",
    "unlimited": false
  }
}
```

---

## 🗄️ 数据库表结构

### entitlement_definitions (权益定义表)

```sql
CREATE TABLE entitlement_definitions (
  id              UUID PRIMARY KEY,
  key             VARCHAR(100) UNIQUE NOT NULL,
  name            VARCHAR(200) NOT NULL,
  name_en         VARCHAR(200),
  description     TEXT,
  reset_period    VARCHAR(20) DEFAULT 'monthly',
  is_active       BOOLEAN DEFAULT true
);
```

### plan_entitlements (套餐权益配置表)

```sql
CREATE TABLE plan_entitlements (
  id              UUID PRIMARY KEY,
  plan_type       VARCHAR(50) NOT NULL, -- free/pro/career
  entitlement_key VARCHAR(100) REFERENCES entitlement_definitions(key),
  limit_value     INTEGER DEFAULT 0, -- -1=无限，0=不可用，正数=限制
  period          VARCHAR(20) DEFAULT 'monthly'
);
```

### user_entitlements (用户权益表)

```sql
CREATE TABLE user_entitlements (
  id              UUID PRIMARY KEY,
  user_id         UUID NOT NULL,
  plan_type       VARCHAR(50) DEFAULT 'free',
  entitlements    JSONB DEFAULT '{}',
  usage_quota     JSONB DEFAULT '{}',
  usage_current   JSONB DEFAULT '{}'
);
```

---

## 🔄 重置机制

### 自动重置

系统在每月 1 日 0 点自动重置用户的月度额度：

```javascript
// 后端定时任务（每天凌晨检查）
async function resetMonthlyQuotas() {
  const today = new Date();
  if (today.getDate() === 1) {
    // 重置所有月度权益
    await query(`
      UPDATE user_entitlements
      SET usage_current = '{}'::jsonb
      WHERE plan_type IN ('free', 'pro', 'career')
    `);
  }
}
```

### 手动重置

管理员可以在后台手动重置特定用户的额度：

```http
POST /api/admin/entitlements/reset/:userId
Authorization: Bearer <token>
```

---

## 📝 最佳实践

### 1. 配置建议

- **免费版**: 提供基础功能体验，限制次数引导升级
- **专业版**: 核心功能无限使用，高级功能适度限制
- **求职加速版**: 全部功能无限 + 人工服务

### 2. 监控指标

定期检查以下指标：
- 各功能的使用率
- 免费用户的转化率
- 付费用户的续费率
- 额度耗尽的用户比例

### 3. 调整策略

根据数据调整权益配置：
- 使用率低的功能 → 降低额度或移除
- 使用率高且成本可控 → 增加额度
- 转化率低 → 调整免费版额度或付费版价格

---

## ⚠️ 注意事项

### 1. 修改生效时间

- **立即生效**: 修改套餐权益配置后立即对所有用户生效
- **已使用额度**: 修改不会影响用户已使用的额度
- **新配置**: 新配置只影响修改后的使用

### 2. 权限要求

- 只有 `super_admin` 和 `admin` 角色可以访问后台配置
- 普通用户只能查看自己的权益使用情况

### 3. 数据备份

修改前建议导出当前配置：

```sql
-- 导出权益定义
COPY (SELECT * FROM entitlement_definitions) 
TO '/backup/entitlements_definitions.csv' WITH CSV HEADER;

-- 导出套餐配置
COPY (SELECT * FROM plan_entitlements) 
TO '/backup/plan_entitlements.csv' WITH CSV HEADER;
```

---

## 🐛 故障排查

### 问题 1: 用户权益不生效

**检查步骤**:
1. 检查用户套餐类型：`SELECT plan_type FROM user_entitlements WHERE user_id = ?`
2. 检查套餐配置：`SELECT * FROM plan_entitlements WHERE plan_type = ?`
3. 检查使用记录：`SELECT * FROM usage_records WHERE user_id = ?`

### 问题 2: 后台配置无法保存

**可能原因**:
- 数据库连接失败
- 权限不足（需要管理员角色）
- 参数验证失败（检查 limit 是否为数字）

### 问题 3: 额度没有重置

**检查步骤**:
1. 检查定时任务是否运行
2. 检查 `reset_period` 字段是否正确
3. 手动触发重置：`UPDATE user_entitlements SET usage_current = '{}'`

---

## 📚 相关文件

- 前端页面：`/src/pages/admin/EntitlementsConfig.tsx`
- 后端 API: `/backend/src/api/admin/entitlements.js`
- 数据库迁移：`/backend/migrations/007_entitlements_system.sql`
- 权益常量：`/backend/src/constants/entitlements.js`

---

**文档版本**: v1.0.0  
**更新时间**: 2026-02-22
