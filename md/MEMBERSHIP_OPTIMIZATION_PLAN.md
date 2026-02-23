# 会员体系优化方案

**文档版本：** v1.0.0  
**创建时间：** 2026-02-22  
**优先级：** P0  

---

## 📊 执行摘要

### 当前会员体系评分：65/100

| 维度 | 评分 | 问题 |
|------|------|------|
| 权益设计 | 70/100 | 权益划分不够细粒度 |
| 价格策略 | 60/100 | 缺少订阅和动态定价 |
| 付费流程 | 65/100 | 流程可以更简化 |
| 权益展示 | 60/100 | 缺少剩余额度显示 |
| 升级引导 | 65/100 | 引导不够明显 |

---

## 🔍 问题分析

### 1. 权益系统问题

#### 现状
```javascript
// backend/src/constants/entitlements.js
PLAN_ENTITLEMENTS_ZH = {
  free: {
    ats_check: { limit: 1 },
    ai_polish: { limit: 1 },
    // ...
  },
  pro: {
    ats_check: { limit: -1 }, // 无限次
    ai_polish: { limit: -1 },
    // ...
  },
  career: {
    // 所有权益都是 -1（无限次）
  }
}
```

**问题：**
- ❌ 权益划分过于简单（只有有限/无限）
- ❌ 缺少中间层级（如每月 10 次）
- ❌ 无法实现"Pro 版每月 5 次完整检测"
- ❌ 权益配置硬编码，无法动态调整

**影响：**
- 运营灵活性低
- 无法做 A/B 测试
- 无法实现差异化定价

#### 解决方案

**1.1 增加权益层级**

```javascript
// 新的权益配置
PLAN_ENTITLEMENTS_ZH = {
  free: {
    ats_check: { limit: 1, period: 'monthly' },
    ai_polish: { limit: 1, period: 'monthly' },
    resume_storage: { limit: 2, period: 'never' },
  },
  
  pro: {
    ats_check: { limit: 10, period: 'monthly' }, // 每月 10 次
    ai_polish: { limit: 20, period: 'monthly' }, // 每月 20 次
    resume_storage: { limit: 10, period: 'never' },
    resume_export: { limit: 5, period: 'monthly' },
  },
  
  pro_unlimited: {
    ats_check: { limit: -1 }, // 无限次
    ai_polish: { limit: -1 },
    // ...
  },
  
  career: {
    // 所有权益无限次 + 人工服务
    career_consulting: { limit: 2, period: 'monthly' },
    resume_review_human: { limit: 1, period: 'monthly' },
  }
}
```

**1.2 数据库设计优化**

```sql
-- 增强 user_entitlements 表
ALTER TABLE user_entitlements 
ADD COLUMN IF NOT EXISTS custom_entitlements JSONB,
ADD COLUMN IF NOT EXISTS bonus_quota JSONB,
ADD COLUMN IF NOT EXISTS last_reset_at TIMESTAMPTZ;

-- 创建权益调整历史表
CREATE TABLE IF NOT EXISTS entitlement_adjustments (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL,
  feature_key VARCHAR(100) NOT NULL,
  adjustment_type VARCHAR(20) NOT NULL, -- 'bonus', 'penalty', 'custom'
  amount INTEGER NOT NULL,
  reason TEXT,
  expires_at TIMESTAMPTZ,
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_entitlement_adjustments_user ON entitlement_adjustments(user_id);
CREATE INDEX idx_entitlement_adjustments_feature ON entitlement_adjustments(feature_key);
```

**1.3 动态权益计算**

```javascript
// backend/src/services/entitlementService.js

async getUserEntitlements(userId, lang = 'zh') {
  // 1. 获取基础权益（从套餐）
  const baseEntitlements = await this.getBaseEntitlements(userId, lang);
  
  // 2. 获取自定义权益
  const customEntitlements = await this.getCustomEntitlements(userId);
  
  // 3. 获取奖励额度
  const bonusQuota = await this.getBonusQuota(userId);
  
  // 4. 合并计算
  return this.mergeEntitlements(baseEntitlements, customEntitlements, bonusQuota);
}

async mergeEntitlements(base, custom, bonus) {
  const merged = { ...base };
  
  // 应用自定义权益
  for (const [key, value] of Object.entries(custom)) {
    if (merged[key]) {
      merged[key] = { ...merged[key], ...value };
    } else {
      merged[key] = value;
    }
  }
  
  // 应用奖励额度
  for (const [key, value] of Object.entries(bonus)) {
    if (merged[key]) {
      merged[key].limit += value.amount;
    }
  }
  
  return merged;
}
```

---

### 2. 价格策略问题

#### 现状
```javascript
// 价格硬编码在前端
const plans = [
  { name: '专业版', price: 49 },
  { name: '加速版', price: 199 },
];
```

**问题：**
- ❌ 价格变更需要修改代码
- ❌ 无法做 A/B 测试
- ❌ 无法针对不同用户群体差异化定价
- ❌ 缺少订阅模式

#### 解决方案

**2.1 数据库价格表**

```sql
-- pricing_plans 表（已存在，增强字段）
ALTER TABLE pricing_plans 
ADD COLUMN IF NOT EXISTS test_group VARCHAR(50), -- A/B 测试分组
ADD COLUMN IF NOT EXISTS target_audience VARCHAR(50), -- 目标用户群体
ADD COLUMN IF NOT EXISTS promo_code VARCHAR(50), -- 优惠码
ADD COLUMN IF NOT EXISTS auto_renew BOOLEAN DEFAULT false; -- 是否自动续费

-- 创建价格历史表
CREATE TABLE IF NOT EXISTS pricing_history (
  id SERIAL PRIMARY KEY,
  plan_id INTEGER REFERENCES pricing_plans(id),
  old_price DECIMAL(10,2),
  new_price DECIMAL(10,2),
  changed_by UUID,
  changed_at TIMESTAMPTZ DEFAULT NOW(),
  reason TEXT
);

CREATE INDEX idx_pricing_history_plan ON pricing_history(plan_id);
```

**2.2 动态定价 API**

```javascript
// backend/src/api/pricing/dynamic.js

/**
 * 获取个性化价格
 * GET /api/pricing/personalized
 */
router.get('/personalized', async (req, res) => {
  const userId = req.user?.id;
  const region = req.query.region || 'CN';
  
  // 1. 获取基础价格
  const basePlans = await pricingService.getPublicPlans(region);
  
  // 2. 检查用户是否有特殊价格
  if (userId) {
    const customPrice = await pricingService.getCustomPrice(userId);
    if (customPrice) {
      return res.json({
        success: true,
        data: {
          plans: customPrice,
          type: 'custom',
        },
      });
    }
    
    // 3. 检查是否在 A/B 测试组
    const testGroup = await abTestService.getUserTestGroup(userId, 'pricing');
    if (testGroup) {
      const testPlans = basePlans.map(plan => ({
        ...plan,
        price: testGroup === 'B' ? plan.price * 0.9 : plan.price, // B 组 9 折
        testGroup,
      }));
      
      return res.json({
        success: true,
        data: {
          plans: testPlans,
          type: 'test',
          testGroup,
        },
      });
    }
  }
  
  // 4. 返回基础价格
  res.json({
    success: true,
    data: {
      plans: basePlans,
      type: 'public',
    },
  });
});
```

**2.3 订阅模式**

```javascript
// backend/src/api/subscriptions/index.js

/**
 * 创建订阅
 * POST /api/subscriptions
 */
router.post('/', requireAuth, async (req, res) => {
  const { planId, billingCycle } = req.body;
  const userId = req.user.id;
  
  try {
    // 1. 获取价格方案
    const plan = await pricingService.getPlanById(planId);
    
    // 2. 创建 Stripe 订阅
    const subscription = await stripe.subscriptions.create({
      customer: req.user.stripe_customer_id,
      items: [{ price: plan.stripe_price_id }],
      billing_cycle_anchor: billingCycle === 'yearly' ? 'yearly' : 'month',
    });
    
    // 3. 更新用户权益
    await entitlementService.upgradeUserPlan(
      userId,
      plan.planType,
      subscription.current_period_end,
    );
    
    // 4. 创建订单
    const order = await orderService.create({
      userId,
      planId,
      subscriptionId: subscription.id,
      status: 'active',
    });
    
    res.json({
      success: true,
      data: {
        subscription,
        order,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'SUBSCRIPTION_ERROR',
        message: error.message,
      },
    });
  }
});
```

---

### 3. 付费流程问题

#### 现状
```
用户点击购买 → 选择支付方式 → 填写信息 → 支付 → 完成
```

**问题：**
- ❌ 步骤过多
- ❌ 需要填写太多信息
- ❌ 支付方式选择复杂

#### 解决方案

**3.1 简化付费流程**

```
优化后流程：
用户点击购买 → 选择支付方式 → 支付（自动填充） → 完成
```

**3.2 一键购买**

```typescript
// src/components/OneClickPurchase.tsx

export function OneClickPurchase({ planId }: { planId: string }) {
  const [loading, setLoading] = useState(false);
  
  const handlePurchase = async () => {
    setLoading(true);
    try {
      // 1. 检查是否有默认支付方式
      const defaultPayment = await paymentsApi.getDefaultPayment();
      
      if (defaultPayment) {
        // 2. 直接使用默认支付方式
        const result = await paymentsApi.quickPurchase({ planId });
        toast.success('购买成功');
      } else {
        // 3. 弹出支付方式选择
        setShowPaymentDialog(true);
      }
    } catch (error) {
      toast.error('购买失败');
    } finally {
      setLoading(false);
    }
  };
  
  return (
    <Button onClick={handlePurchase} disabled={loading}>
      {loading ? '处理中...' : '一键购买'}
    </Button>
  );
}
```

**3.3 自动填充**

```javascript
// 保存用户支付信息
await paymentsApi.savePaymentInfo({
  email: user.email,
  phone: user.phone,
  company: user.company,
});

// 下次购买自动填充
const savedInfo = await paymentsApi.getSavedPaymentInfo();
```

---

### 4. 权益展示问题

#### 现状
```typescript
// 只显示套餐名称
<Badge>{plan === 'pro' ? '专业版' : '免费版'}</Badge>
```

**问题：**
- ❌ 用户不知道剩余额度
- ❌ 没有权益使用说明
- ❌ 缺少到期提醒

#### 解决方案

**4.1 权益展示组件**

```typescript
// src/components/EntitlementsDisplay.tsx

export function EntitlementsDisplay() {
  const { entitlements, isLoading } = useEntitlements();
  
  if (isLoading) return <Skeleton />;
  
  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <CardTitle>我的权益</CardTitle>
          <Badge>{entitlements.planType}</Badge>
        </div>
        {entitlements.planExpiresAt && (
          <p className="text-xs text-muted-foreground">
            有效期至 {new Date(entitlements.planExpiresAt).toLocaleDateString()}
          </p>
        )}
      </CardHeader>
      <CardContent>
        <div className="space-y-3">
          {Object.entries(entitlements.entitlements).map(([key, config]) => {
            const usage = entitlements.usageCurrent?.[key]?.count || 0;
            const remaining = config.limit === -1 ? -1 : config.limit - usage;
            
            return (
              <div key={key} className="space-y-2">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <Icon name={key} className="w-4 h-4" />
                    <span className="text-sm font-medium">{config.name}</span>
                  </div>
                  <div className="text-xs">
                    {remaining === -1 ? (
                      <Badge variant="secondary">无限次</Badge>
                    ) : remaining > 0 ? (
                      <span className="text-green-600">剩余{remaining}次</span>
                    ) : (
                      <span className="text-red-600">已用完</span>
                    )}
                  </div>
                </div>
                {config.limit !== -1 && (
                  <Progress value={(usage / config.limit) * 100} className="h-2" />
                )}
              </div>
            );
          })}
        </div>
      </CardContent>
    </Card>
  );
}
```

**4.2 到期提醒**

```typescript
// src/components/PlanExpiryReminder.tsx

export function PlanExpiryReminder() {
  const { entitlements } = useEntitlements();
  const daysLeft = calculateDaysLeft(entitlements.planExpiresAt);
  
  if (!entitlements.planExpiresAt || daysLeft > 7) return null;
  
  return (
    <Alert>
      <AlertCircle className="h-4 w-4" />
      <AlertTitle>会员即将到期</AlertTitle>
      <AlertDescription>
        剩余 {daysLeft} 天，续费享 9 折优惠
        <Button size="sm" onClick={() => navigate('/pricing')}>
          立即续费
        </Button>
      </AlertDescription>
    </Alert>
  );
}
```

---

### 5. 升级引导问题

#### 现状
```typescript
// 简单的 alert 提示
alert('该功能为专业版会员专享，请在首页升级套餐后使用。');
```

**问题：**
- ❌ 体验差（使用 alert）
- ❌ 没有权益对比
- ❌ 缺少紧迫感

#### 解决方案

**5.1 升级对话框**

```typescript
// src/components/UpgradeDialog.tsx

export function UpgradeDialog({ open, onClose, feature }) {
  const navigate = useNavigate();
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Lock className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            解锁{feature}功能
          </DialogTitle>
        </DialogHeader>
        
        <div className="space-y-4">
          {/* 权益对比 */}
          <div className="bg-muted rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">无限次 AI 润色</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">PDF 导出</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">高级模板</span>
            </div>
          </div>
          
          {/* 价格展示 */}
          <div className="text-center">
            <p className="text-2xl font-bold">$19.9<span className="text-sm">/月</span></p>
            <p className="text-xs text-muted-foreground">或 $149/年（省 38%）</p>
          </div>
          
          {/* 行动按钮 */}
          <div className="flex flex-col gap-3">
            <Button className="w-full" onClick={() => navigate('/pricing')}>
              立即升级
            </Button>
            <Button variant="outline" className="w-full" onClick={onClose}>
              下次再说
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
```

**5.2 功能受限提示**

```typescript
// src/components/FeatureLocked.tsx

export function FeatureLocked({ feature, onUpgrade }) {
  const { checkFeature } = useEntitlements();
  const [checkResult, setCheckResult] = useState(null);
  
  useEffect(() => {
    checkFeature(feature).then(setCheckResult);
  }, [feature]);
  
  if (!checkResult || checkResult.allowed) return null;
  
  return (
    <div className="relative">
      <div className="absolute inset-0 bg-background/80 backdrop-blur-sm z-10 flex items-center justify-center">
        <Card className="w-64">
          <CardContent className="p-4 text-center space-y-3">
            <Lock className="w-8 h-8 mx-auto text-muted-foreground" />
            <p className="text-sm font-medium">需要{checkResult.featureName}</p>
            <p className="text-xs text-muted-foreground">
              剩余：{checkResult.remaining}/{checkResult.limit}
            </p>
            <Button size="sm" onClick={onUpgrade}>
              升级套餐
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
```

---

## 📋 实施清单

### P0 - 立即实施（1-2 周）

- [ ] 增加权益层级配置
- [ ] 数据库增强（custom_entitlements, bonus_quota）
- [ ] 动态权益计算
- [ ] 权益展示组件
- [ ] 升级对话框

### P1 - 本周实施（2-3 周）

- [ ] 动态定价 API
- [ ] A/B 测试框架
- [ ] 订阅模式
- [ ] 一键购买
- [ ] 到期提醒

### P2 - 本月实施（1 个月）

- [ ] 权益调整历史
- [ ] 价格历史追踪
- [ ] 个性化推荐
- [ ] 自动续费

---

## 📊 预期效果

| 指标 | 当前 | 目标 | 提升 |
|------|------|------|------|
| 付费转化率 | 2% | 5% | +150% |
| 用户留存率 | 30% | 60% | +100% |
| 平均订单价值 | $19.9 | $29.9 | +50% |
| 订阅续费率 | N/A | 80% | - |

---

**文档状态：** 待实施  
**下次更新：** 实施完成后
