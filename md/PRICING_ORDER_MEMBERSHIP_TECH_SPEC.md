# 商业化系统完整技术方案

## 目录
1. [价格管理系统](#一价格管理系统)
2. [订单系统](#二订单系统)
3. [会员权益系统](#三会员权益系统)

---

## 一、价格管理系统

### 1.1 数据库设计

#### pricing_plans 表
```sql
CREATE TABLE pricing_plans (
  id SERIAL PRIMARY KEY,
  code VARCHAR(50) UNIQUE NOT NULL,           -- 唯一标识: cn_pro, cn_career, us_pro, etc.
  name VARCHAR(100) NOT NULL,                  -- 显示名称
  description TEXT,                            -- 描述
  
  -- 价格配置
  price DECIMAL(10,2) NOT NULL,               -- 价格金额
  currency VARCHAR(3) NOT NULL DEFAULT 'CNY', -- 货币: CNY, USD, etc.
  billing_cycle VARCHAR(20) NOT NULL DEFAULT 'one_time', -- 计费周期: one_time, monthly, yearly
  
  -- 地区配置
  region VARCHAR(10) NOT NULL DEFAULT 'CN',   -- 适用地区: CN, US, GLOBAL
  locale VARCHAR(10) NOT NULL DEFAULT 'zh-CN', -- 语言: zh-CN, en-US
  
  -- 会员等级
  plan_type VARCHAR(20) NOT NULL DEFAULT 'pro', -- 类型: free, pro, career
  
  -- 权益配置 (JSONB灵活配置)
  entitlements JSONB DEFAULT '{}',            -- 包含的具体权益
  features JSONB DEFAULT '[]',                -- 功能列表 (用于前端展示)
  limitations JSONB DEFAULT '{}',             -- 限制条件
  
  -- Stripe配置
  stripe_price_id VARCHAR(100),               -- Stripe Price ID
  stripe_product_id VARCHAR(100),             -- Stripe Product ID
  
  -- 促销配置
  is_promotional BOOLEAN DEFAULT false,       -- 是否促销价
  original_price DECIMAL(10,2),               -- 原价
  promotional_ends_at TIMESTAMP,              -- 促销结束时间
  
  -- 状态管理
  is_active BOOLEAN DEFAULT true,             -- 是否启用
  sort_order INTEGER DEFAULT 0,               -- 排序权重
  is_popular BOOLEAN DEFAULT false,           -- 是否标记为"最受欢迎"
  
  -- 元数据
  metadata JSONB DEFAULT '{}',                -- 扩展字段
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  deleted_at TIMESTAMP                        -- 软删除
);

-- 索引
CREATE INDEX idx_pricing_plans_region ON pricing_plans(region);
CREATE INDEX idx_pricing_plans_locale ON pricing_plans(locale);
CREATE INDEX idx_pricing_plans_active ON pricing_plans(is_active);
CREATE INDEX idx_pricing_plans_type ON pricing_plans(plan_type);
CREATE INDEX idx_pricing_plans_stripe ON pricing_plans(stripe_price_id);
```

#### pricing_plan_features 表 (功能特性明细)
```sql
CREATE TABLE pricing_plan_features (
  id SERIAL PRIMARY KEY,
  plan_id INTEGER REFERENCES pricing_plans(id) ON DELETE CASCADE,
  
  feature_key VARCHAR(50) NOT NULL,           -- 功能标识
  feature_name VARCHAR(100) NOT NULL,         -- 功能名称
  feature_description TEXT,                   -- 功能描述
  
  is_included BOOLEAN DEFAULT true,           -- 是否包含
  limit_value INTEGER,                        -- 限制数量 (如每月5次)
  limit_period VARCHAR(20),                   -- 限制周期: monthly, yearly, total
  
  display_order INTEGER DEFAULT 0,            -- 展示顺序
  highlight BOOLEAN DEFAULT false             -- 是否高亮显示
);
```

### 1.2 API 接口设计

#### 公共接口 (无需认证)

**GET /api/pricing/plans**
```typescript
// 获取当前地区的价格方案列表
Request: {
  region?: string;      // 地区筛选: CN, US
  locale?: string;      // 语言: zh-CN, en-US
  includeInactive?: boolean; // 内部使用
}

Response: {
  success: true,
  data: {
    plans: PricingPlan[];
    currency: string;
    region: string;
  }
}

// PricingPlan 结构
interface PricingPlan {
  id: number;
  code: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: 'one_time' | 'monthly' | 'yearly';
  planType: 'free' | 'pro' | 'career';
  features: PlanFeature[];
  limitations: {
    atsChecksPerMonth?: number;
    aiRewritesPerMonth?: number;
    storageLimit?: number;
  };
  isPopular: boolean;
  isPromotional: boolean;
  originalPrice?: number;
  promotionalEndsAt?: string;
}
```

**GET /api/pricing/plans/:code**
```typescript
// 获取单个价格方案详情
Response: {
  success: true,
  data: PricingPlan
}
```

#### 管理后台接口 (需管理员权限)

**GET /api/admin/pricing/plans**
```typescript
// 获取所有价格方案 (支持分页、筛选)
Request: {
  page?: number;
  limit?: number;
  region?: string;
  isActive?: boolean;
  search?: string;
}

Response: {
  success: true,
  data: {
    items: PricingPlan[];
    pagination: {
      page: number;
      limit: number;
      total: number;
      totalPages: number;
    }
  }
}
```

**POST /api/admin/pricing/plans**
```typescript
// 创建新价格方案
Request: {
  code: string;
  name: string;
  description?: string;
  price: number;
  currency: string;
  billingCycle: string;
  region: string;
  locale: string;
  planType: string;
  features: PlanFeatureInput[];
  limitations?: Record<string, number>;
  stripePriceId?: string;
  isPopular?: boolean;
  sortOrder?: number;
}

Response: {
  success: true,
  data: PricingPlan,
  message: '价格方案创建成功'
}
```

**PUT /api/admin/pricing/plans/:id**
```typescript
// 更新价格方案
Request: {
  name?: string;
  description?: string;
  price?: number;
  isActive?: boolean;
  features?: PlanFeatureInput[];
  limitations?: Record<string, number>;
  stripePriceId?: string;
  isPopular?: boolean;
  sortOrder?: number;
}

// 注意: code, region, locale 创建后不可修改
```

**POST /api/admin/pricing/plans/:id/clone**
```typescript
// 复制价格方案 (用于快速创建促销版本)
Response: {
  success: true,
  data: PricingPlan,  // 新创建的方案，code自动添加_copy后缀
  message: '价格方案复制成功'
}
```

**POST /api/admin/pricing/plans/:id/toggle-active**
```typescript
// 启用/禁用价格方案
Response: {
  success: true,
  data: { isActive: boolean },
  message: '状态更新成功'
}
```

### 1.3 后端实现代码

#### Service 层
```typescript
// src/services/pricingService.ts
import { query } from '../database/db.js';

export class PricingService {
  // 获取公共价格列表
  async getPublicPlans(region: string, locale: string) {
    const result = await query(
      `SELECT * FROM pricing_plans 
       WHERE region = $1 
       AND locale = $2 
       AND is_active = true 
       AND (deleted_at IS NULL OR deleted_at > NOW())
       ORDER BY sort_order ASC, price ASC`,
      [region, locale]
    );
    
    return result.rows.map(this.formatPlan);
  }
  
  // 获取单个方案
  async getPlanByCode(code: string) {
    const result = await query(
      `SELECT * FROM pricing_plans WHERE code = $1 AND is_active = true`,
      [code]
    );
    
    if (result.rows.length === 0) {
      throw new Error('价格方案不存在');
    }
    
    return this.formatPlan(result.rows[0]);
  }
  
  // 创建方案
  async createPlan(data: CreatePlanInput) {
    // 检查code是否已存在
    const existing = await query(
      'SELECT id FROM pricing_plans WHERE code = $1',
      [data.code]
    );
    
    if (existing.rows.length > 0) {
      throw new Error('价格方案代码已存在');
    }
    
    const result = await query(
      `INSERT INTO pricing_plans 
       (code, name, description, price, currency, billing_cycle, 
        region, locale, plan_type, features, limitations, 
        stripe_price_id, stripe_product_id, sort_order, is_popular)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14, $15)
       RETURNING *`,
      [data.code, data.name, data.description, data.price, 
       data.currency, data.billingCycle, data.region, data.locale,
       data.planType, JSON.stringify(data.features), 
       JSON.stringify(data.limitations), data.stripePriceId,
       data.stripeProductId, data.sortOrder || 0, data.isPopular || false]
    );
    
    return this.formatPlan(result.rows[0]);
  }
  
  // 更新方案
  async updatePlan(id: number, data: UpdatePlanInput) {
    const fields: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (data.name !== undefined) {
      fields.push(`name = $${paramIndex++}`);
      values.push(data.name);
    }
    if (data.price !== undefined) {
      fields.push(`price = $${paramIndex++}`);
      values.push(data.price);
    }
    if (data.isActive !== undefined) {
      fields.push(`is_active = $${paramIndex++}`);
      values.push(data.isActive);
    }
    if (data.features !== undefined) {
      fields.push(`features = $${paramIndex++}`);
      values.push(JSON.stringify(data.features));
    }
    // ... 其他字段
    
    fields.push(`updated_at = CURRENT_TIMESTAMP`);
    values.push(id);
    
    const result = await query(
      `UPDATE pricing_plans SET ${fields.join(', ')} WHERE id = $${paramIndex} RETURNING *`,
      values
    );
    
    return this.formatPlan(result.rows[0]);
  }
  
  // 格式化返回数据
  private formatPlan(row: any): PricingPlan {
    return {
      id: row.id,
      code: row.code,
      name: row.name,
      description: row.description,
      price: parseFloat(row.price),
      currency: row.currency,
      billingCycle: row.billing_cycle,
      planType: row.plan_type,
      region: row.region,
      locale: row.locale,
      features: row.features || [],
      limitations: row.limitations || {},
      stripePriceId: row.stripe_price_id,
      isActive: row.is_active,
      isPopular: row.is_popular,
      sortOrder: row.sort_order,
      isPromotional: row.is_promotional,
      originalPrice: row.original_price ? parseFloat(row.original_price) : null,
      promotionalEndsAt: row.promotional_ends_at,
      createdAt: row.created_at,
      updatedAt: row.updated_at,
    };
  }
}

export const pricingService = new PricingService();
```

#### Controller 层
```typescript
// src/api/pricing/index.js
import express from 'express';
import { pricingService } from '../../services/pricingService.js';

const router = express.Router();

// 公共接口: 获取价格列表
router.get('/plans', async (req, res) => {
  try {
    const region = req.query.region || 'CN';
    const locale = req.query.locale || 'zh-CN';
    
    const plans = await pricingService.getPublicPlans(region, locale);
    
    res.json({
      success: true,
      data: {
        plans,
        currency: plans[0]?.currency || 'CNY',
        region,
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: error.message,
    });
  }
});

// 公共接口: 获取单个方案
router.get('/plans/:code', async (req, res) => {
  try {
    const plan = await pricingService.getPlanByCode(req.params.code);
    res.json({ success: true, data: plan });
  } catch (error) {
    res.status(404).json({
      success: false,
      message: error.message,
    });
  }
});

export default router;
```

### 1.4 管理后台前端组件

```typescript
// src/pages/admin/PricingManagement.tsx
import { useState, useEffect } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';

interface PricingPlanFormData {
  code: string;
  name: string;
  description: string;
  price: number;
  currency: string;
  billingCycle: 'one_time' | 'monthly' | 'yearly';
  region: string;
  locale: string;
  planType: 'free' | 'pro' | 'career';
  features: PlanFeatureInput[];
  stripePriceId?: string;
  isPopular: boolean;
  sortOrder: number;
}

export default function PricingManagement() {
  const queryClient = useQueryClient();
  const [isDialogOpen, setIsDialogOpen] = useState(false);
  const [editingPlan, setEditingPlan] = useState<PricingPlan | null>(null);
  
  // 获取价格列表
  const { data: plans, isLoading } = useQuery({
    queryKey: ['admin', 'pricing-plans'],
    queryFn: async () => {
      const res = await fetch('/api/admin/pricing/plans?limit=100');
      const data = await res.json();
      return data.data.items;
    },
  });
  
  // 创建/更新mutation
  const saveMutation = useMutation({
    mutationFn: async (formData: PricingPlanFormData) => {
      const url = editingPlan 
        ? `/api/admin/pricing/plans/${editingPlan.id}`
        : '/api/admin/pricing/plans';
      
      const res = await fetch(url, {
        method: editingPlan ? 'PUT' : 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(formData),
      });
      
      if (!res.ok) throw new Error('保存失败');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pricing-plans'] });
      toast.success(editingPlan ? '更新成功' : '创建成功');
      setIsDialogOpen(false);
      setEditingPlan(null);
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  // 切换状态mutation
  const toggleMutation = useMutation({
    mutationFn: async ({ id, isActive }: { id: number; isActive: boolean }) => {
      const res = await fetch(`/api/admin/pricing/plans/${id}/toggle-active`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ isActive }),
      });
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pricing-plans'] });
      toast.success('状态更新成功');
    },
  });
  
  const columns = [
    { key: 'code', title: '代码', width: 120 },
    { key: 'name', title: '名称' },
    { 
      key: 'price', 
      title: '价格',
      render: (value: number, row: PricingPlan) => 
        `${row.currency} ${value.toFixed(2)}`,
    },
    { 
      key: 'billingCycle', 
      title: '计费周期',
      render: (value: string) => ({
        'one_time': '一次性',
        'monthly': '月付',
        'yearly': '年付',
      }[value] || value),
    },
    { 
      key: 'region', 
      title: '地区',
      render: (value: string) => ({
        'CN': '🇨🇳 中国',
        'US': '🇺🇸 美国',
        'GLOBAL': '🌍 全球',
      }[value] || value),
    },
    { 
      key: 'isActive', 
      title: '状态',
      render: (value: boolean, row: PricingPlan) => (
        <Switch
          checked={value}
          onCheckedChange={(checked) => 
            toggleMutation.mutate({ id: row.id, isActive: checked })
          }
        />
      ),
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: any, row: PricingPlan) => (
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => {
              setEditingPlan(row);
              setIsDialogOpen(true);
            }}
          >
            编辑
          </Button>
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => handleClone(row.id)}
          >
            复制
          </Button>
        </div>
      ),
    },
  ];
  
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">价格管理</h1>
        <Button onClick={() => {
          setEditingPlan(null);
          setIsDialogOpen(true);
        }}>
          新建价格方案
        </Button>
      </div>
      
      <DataTable
        columns={columns}
        data={plans || []}
        loading={isLoading}
      />
      
      <Dialog open={isDialogOpen} onOpenChange={setIsDialogOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPlan ? '编辑价格方案' : '新建价格方案'}
            </DialogTitle>
          </DialogHeader>
          
          <PricingPlanForm
            initialData={editingPlan}
            onSubmit={(data) => saveMutation.mutate(data)}
            onCancel={() => {
              setIsDialogOpen(false);
              setEditingPlan(null);
            }}
            isSubmitting={saveMutation.isPending}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}

// 表单组件
function PricingPlanForm({ 
  initialData, 
  onSubmit, 
  onCancel,
  isSubmitting 
}: {
  initialData: PricingPlan | null;
  onSubmit: (data: PricingPlanFormData) => void;
  onCancel: () => void;
  isSubmitting: boolean;
}) {
  const [formData, setFormData] = useState<PricingPlanFormData>({
    code: initialData?.code || '',
    name: initialData?.name || '',
    description: initialData?.description || '',
    price: initialData?.price || 0,
    currency: initialData?.currency || 'CNY',
    billingCycle: initialData?.billingCycle || 'one_time',
    region: initialData?.region || 'CN',
    locale: initialData?.locale || 'zh-CN',
    planType: initialData?.planType || 'pro',
    features: initialData?.features || [],
    stripePriceId: initialData?.stripePriceId || '',
    isPopular: initialData?.isPopular || false,
    sortOrder: initialData?.sortOrder || 0,
  });
  
  // 添加/删除功能特性
  const addFeature = () => {
    setFormData(prev => ({
      ...prev,
      features: [...prev.features, { key: '', name: '', isIncluded: true }],
    }));
  };
  
  const updateFeature = (index: number, field: string, value: any) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.map((f, i) => 
        i === index ? { ...f, [field]: value } : f
      ),
    }));
  };
  
  const removeFeature = (index: number) => {
    setFormData(prev => ({
      ...prev,
      features: prev.features.filter((_, i) => i !== index),
    }));
  };
  
  return (
    <form onSubmit={(e) => {
      e.preventDefault();
      onSubmit(formData);
    }} className="space-y-4">
      {/* 基本信息 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>方案代码 *</Label>
          <Input
            value={formData.code}
            onChange={(e) => setFormData({ ...formData, code: e.target.value })}
            placeholder="如: cn_pro_2024"
            disabled={!!initialData} // 编辑时不可修改
            required
          />
          <p className="text-xs text-gray-500">唯一标识，创建后不可修改</p>
        </div>
        
        <div className="space-y-2">
          <Label>方案名称 *</Label>
          <Input
            value={formData.name}
            onChange={(e) => setFormData({ ...formData, name: e.target.value })}
            placeholder="如: 专业版"
            required
          />
        </div>
      </div>
      
      {/* 价格配置 */}
      <div className="grid grid-cols-3 gap-4">
        <div className="space-y-2">
          <Label>价格 *</Label>
          <Input
            type="number"
            step="0.01"
            value={formData.price}
            onChange={(e) => setFormData({ ...formData, price: parseFloat(e.target.value) })}
            required
          />
        </div>
        
        <div className="space-y-2">
          <Label>货币 *</Label>
          <select
            className="w-full h-10 px-3 border rounded-md"
            value={formData.currency}
            onChange={(e) => setFormData({ ...formData, currency: e.target.value })}
          >
            <option value="CNY">CNY - 人民币</option>
            <option value="USD">USD - 美元</option>
            <option value="TWD">TWD - 新台币</option>
            <option value="HKD">HKD - 港币</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <Label>计费周期 *</Label>
          <select
            className="w-full h-10 px-3 border rounded-md"
            value={formData.billingCycle}
            onChange={(e) => setFormData({ ...formData, billingCycle: e.target.value as any })}
          >
            <option value="one_time">一次性</option>
            <option value="monthly">月付</option>
            <option value="yearly">年付</option>
          </select>
        </div>
      </div>
      
      {/* 地区配置 */}
      <div className="grid grid-cols-2 gap-4">
        <div className="space-y-2">
          <Label>适用地区 *</Label>
          <select
            className="w-full h-10 px-3 border rounded-md"
            value={formData.region}
            onChange={(e) => setFormData({ ...formData, region: e.target.value })}
          >
            <option value="CN">🇨🇳 中国大陆</option>
            <option value="US">🇺🇸 美国</option>
            <option value="TW">🇹🇼 台湾</option>
            <option value="HK">🇭🇰 香港</option>
            <option value="GLOBAL">🌍 全球</option>
          </select>
        </div>
        
        <div className="space-y-2">
          <Label>语言 *</Label>
          <select
            className="w-full h-10 px-3 border rounded-md"
            value={formData.locale}
            onChange={(e) => setFormData({ ...formData, locale: e.target.value })}
          >
            <option value="zh-CN">简体中文</option>
            <option value="zh-TW">繁体中文</option>
            <option value="en-US">English (US)</option>
          </select>
        </div>
      </div>
      
      {/* 功能特性列表 */}
      <div className="space-y-2">
        <div className="flex justify-between items-center">
          <Label>功能特性</Label>
          <Button type="button" size="sm" variant="outline" onClick={addFeature}>
            添加功能
          </Button>
        </div>
        
        <div className="space-y-2">
          {formData.features.map((feature, index) => (
            <div key={index} className="flex gap-2 items-start p-3 border rounded-md">
              <div className="flex-1 grid grid-cols-3 gap-2">
                <Input
                  placeholder="功能标识"
                  value={feature.key}
                  onChange={(e) => updateFeature(index, 'key', e.target.value)}
                />
                <Input
                  placeholder="功能名称"
                  value={feature.name}
                  onChange={(e) => updateFeature(index, 'name', e.target.value)}
                />
                <div className="flex items-center gap-2">
                  <Switch
                    checked={feature.isIncluded}
                    onCheckedChange={(v) => updateFeature(index, 'isIncluded', v)}
                  />
                  <span className="text-sm">包含</span>
                </div>
              </div>
              <Button
                type="button"
                size="sm"
                variant="ghost"
                onClick={() => removeFeature(index)}
              >
                删除
              </Button>
            </div>
          ))}
        </div>
      </div>
      
      {/* Stripe配置 */}
      <div className="space-y-2">
        <Label>Stripe Price ID</Label>
        <Input
          value={formData.stripePriceId}
          onChange={(e) => setFormData({ ...formData, stripePriceId: e.target.value })}
          placeholder="price_xxxxxxxxxxxxx"
        />
        <p className="text-xs text-gray-500">留空则无法通过Stripe购买</p>
      </div>
      
      {/* 其他配置 */}
      <div className="flex gap-4">
        <div className="flex items-center gap-2">
          <Switch
            checked={formData.isPopular}
            onCheckedChange={(v) => setFormData({ ...formData, isPopular: v })}
          />
          <Label>标记为"最受欢迎"</Label>
        </div>
        
        <div className="flex items-center gap-2">
          <Label>排序权重</Label>
          <Input
            type="number"
            className="w-20"
            value={formData.sortOrder}
            onChange={(e) => setFormData({ ...formData, sortOrder: parseInt(e.target.value) })}
          />
        </div>
      </div>
      
      {/* 操作按钮 */}
      <div className="flex justify-end gap-2 pt-4">
        <Button type="button" variant="outline" onClick={onCancel}>
          取消
        </Button>
        <Button type="submit" disabled={isSubmitting}>
          {isSubmitting ? '保存中...' : '保存'}
        </Button>
      </div>
    </form>
  );
}
```

---

## 二、订单系统

### 2.1 数据库设计

#### orders 表
```sql
CREATE TABLE orders (
  id SERIAL PRIMARY KEY,
  order_no VARCHAR(50) UNIQUE NOT NULL,       -- 订单号: ORD20240221123456
  
  -- 用户信息
  user_id INTEGER REFERENCES users(id),
  user_email VARCHAR(255),                     -- 冗余存储，方便查询
  
  -- 价格方案信息
  plan_id INTEGER REFERENCES pricing_plans(id),
  plan_code VARCHAR(50),                       -- 冗余: cn_pro, cn_career
  plan_name VARCHAR(100),                      -- 冗余
  
  -- 支付信息
  amount DECIMAL(10,2) NOT NULL,              -- 支付金额
  currency VARCHAR(3) NOT NULL,               -- 货币
  payment_method VARCHAR(20),                  -- 支付方式: stripe, paypal, alipay, wechat
  payment_status VARCHAR(20) DEFAULT 'pending', -- 支付状态: pending, paid, failed, refunded
  
  -- Stripe相关
  stripe_session_id VARCHAR(255),             -- Stripe Checkout Session ID
  stripe_payment_intent_id VARCHAR(255),      -- PaymentIntent ID
  stripe_invoice_id VARCHAR(255),             -- Invoice ID (订阅)
  
  -- 订阅信息 (如果是订阅)
  is_subscription BOOLEAN DEFAULT false,      -- 是否订阅
  subscription_id INTEGER,                    -- 关联的subscription记录
  
  -- 退款信息
  refund_amount DECIMAL(10,2),                -- 退款金额
  refund_reason TEXT,                          -- 退款原因
  refunded_at TIMESTAMP,                       -- 退款时间
  
  -- 订单元数据
  metadata JSONB DEFAULT '{}',                -- 扩展信息
  client_ip VARCHAR(45),                       -- 客户端IP
  user_agent TEXT,                             -- 用户代理
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  paid_at TIMESTAMP,                           -- 支付时间
  expires_at TIMESTAMP,                        -- 订单过期时间(未支付)
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_orders_user ON orders(user_id);
CREATE INDEX idx_orders_status ON orders(payment_status);
CREATE INDEX idx_orders_stripe ON orders(stripe_session_id);
CREATE INDEX idx_orders_created ON orders(created_at DESC);
CREATE INDEX idx_orders_no ON orders(order_no);
```

#### subscriptions 表 (订阅管理)
```sql
CREATE TABLE subscriptions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  
  -- 订阅信息
  stripe_subscription_id VARCHAR(255) UNIQUE, -- Stripe订阅ID
  status VARCHAR(20) DEFAULT 'active',        -- active, canceled, past_due, unpaid
  
  -- 价格方案
  plan_id INTEGER REFERENCES pricing_plans(id),
  
  -- 计费信息
  current_period_start TIMESTAMP,
  current_period_end TIMESTAMP,
  cancel_at_period_end BOOLEAN DEFAULT false,
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  canceled_at TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);
```

### 2.2 Webhook 处理 (安全版本)

```typescript
// src/api/payments/webhook.js
import express from 'express';
import Stripe from 'stripe';
import crypto from 'crypto';
import { query } from '../../database/db.js';
import { userService } from '../../services/userService.js';

const router = express.Router();
const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);

// Stripe Webhook 处理
router.post('/stripe', express.raw({ type: 'application/json' }), async (req, res) => {
  const sig = req.headers['stripe-signature'];
  const endpointSecret = process.env.STRIPE_WEBHOOK_SECRET;
  
  let event;
  
  try {
    // 验证签名
    event = stripe.webhooks.constructEvent(req.body, sig, endpointSecret);
  } catch (err) {
    console.error('Webhook signature verification failed:', err.message);
    return res.status(400).send(`Webhook Error: ${err.message}`);
  }
  
  console.log('Received Stripe event:', event.type);
  
  try {
    switch (event.type) {
      case 'checkout.session.completed': {
        const session = event.data.object;
        await handleCheckoutCompleted(session);
        break;
      }
      
      case 'invoice.paid': {
        const invoice = event.data.object;
        await handleInvoicePaid(invoice);
        break;
      }
      
      case 'invoice.payment_failed': {
        const invoice = event.data.object;
        await handleInvoiceFailed(invoice);
        break;
      }
      
      case 'customer.subscription.deleted': {
        const subscription = event.data.object;
        await handleSubscriptionCanceled(subscription);
        break;
      }
      
      default:
        console.log(`Unhandled event type: ${event.type}`);
    }
    
    res.json({ received: true });
  } catch (error) {
    console.error('Webhook handler error:', error);
    // 返回200防止Stripe重试，但记录错误
    res.json({ received: true, error: error.message });
  }
});

// 处理支付成功
async function handleCheckoutCompleted(session) {
  const { userId, planCode } = session.metadata;
  
  if (!userId || !planCode) {
    throw new Error('Missing metadata in session');
  }
  
  // 更新订单状态
  await query(
    `UPDATE orders 
     SET payment_status = 'paid', 
         paid_at = NOW(),
         stripe_payment_intent_id = $1,
         updated_at = NOW()
     WHERE stripe_session_id = $2`,
    [session.payment_intent, session.id]
  );
  
  // 获取价格方案信息
  const planResult = await query(
    'SELECT plan_type FROM pricing_plans WHERE code = $1',
    [planCode]
  );
  
  if (planResult.rows.length === 0) {
    throw new Error(`Plan not found: ${planCode}`);
  }
  
  const planType = planResult.rows[0].plan_type;
  
  // 更新用户会员等级
  await userService.updateUserPlan(parseInt(userId), planType);
  
  // 发送确认邮件 (异步)
  sendPaymentConfirmationEmail(parseInt(userId), session.amount_total / 100, planCode);
  
  console.log(`Payment completed for user ${userId}, plan: ${planCode}`);
}

// 处理订阅续费成功
async function handleInvoicePaid(invoice) {
  if (!invoice.subscription) return; // 不是订阅的invoice
  
  const subscriptionId = invoice.subscription;
  
  // 更新订阅记录
  await query(
    `UPDATE subscriptions 
     SET current_period_start = $1,
         current_period_end = $2,
         status = 'active',
         updated_at = NOW()
     WHERE stripe_subscription_id = $3`,
    [
      new Date(invoice.period_start * 1000),
      new Date(invoice.period_end * 1000),
      subscriptionId,
    ]
  );
  
  console.log(`Subscription renewed: ${subscriptionId}`);
}

// 处理订阅续费失败
async function handleInvoiceFailed(invoice) {
  const subscriptionId = invoice.subscription;
  
  // 更新订阅状态
  await query(
    `UPDATE subscriptions 
     SET status = 'past_due',
         updated_at = NOW()
     WHERE stripe_subscription_id = $1`,
    [subscriptionId]
  );
  
  // 发送提醒邮件
  const userResult = await query(
    `SELECT u.email 
     FROM subscriptions s
     JOIN users u ON s.user_id = u.id
     WHERE s.stripe_subscription_id = $1`,
    [subscriptionId]
  );
  
  if (userResult.rows.length > 0) {
    sendPaymentFailedEmail(userResult.rows[0].email);
  }
  
  console.log(`Subscription payment failed: ${subscriptionId}`);
}

// 处理订阅取消
async function handleSubscriptionCanceled(subscription) {
  await query(
    `UPDATE subscriptions 
     SET status = 'canceled',
         canceled_at = NOW(),
         updated_at = NOW()
     WHERE stripe_subscription_id = $1`,
    [subscription.id]
  );
  
  // 降级用户到免费版
  const userResult = await query(
    'SELECT user_id FROM subscriptions WHERE stripe_subscription_id = $1',
    [subscription.id]
  );
  
  if (userResult.rows.length > 0) {
    await userService.updateUserPlan(userResult.rows[0].user_id, 'free');
  }
  
  console.log(`Subscription canceled: ${subscription.id}`);
}

export default router;
```

### 2.3 订单管理 Service

```typescript
// src/services/orderService.ts
import { query } from '../database/db.js';

export class OrderService {
  // 创建订单
  async createOrder(data: CreateOrderInput): Promise<Order> {
    const orderNo = this.generateOrderNo();
    
    const result = await query(
      `INSERT INTO orders 
       (order_no, user_id, user_email, plan_id, plan_code, plan_name,
        amount, currency, payment_method, stripe_session_id, 
        metadata, client_ip, user_agent, expires_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13, $14)
       RETURNING *`,
      [
        orderNo,
        data.userId,
        data.userEmail,
        data.planId,
        data.planCode,
        data.planName,
        data.amount,
        data.currency,
        data.paymentMethod,
        data.stripeSessionId,
        JSON.stringify(data.metadata || {}),
        data.clientIp,
        data.userAgent,
        new Date(Date.now() + 30 * 60 * 1000), // 30分钟后过期
      ]
    );
    
    return this.formatOrder(result.rows[0]);
  }
  
  // 查询订单列表
  async listOrders(filters: OrderFilters): Promise<PaginatedOrders> {
    const conditions: string[] = [];
    const values: any[] = [];
    let paramIndex = 1;
    
    if (filters.userId) {
      conditions.push(`user_id = $${paramIndex++}`);
      values.push(filters.userId);
    }
    if (filters.status) {
      conditions.push(`payment_status = $${paramIndex++}`);
      values.push(filters.status);
    }
    if (filters.startDate) {
      conditions.push(`created_at >= $${paramIndex++}`);
      values.push(filters.startDate);
    }
    if (filters.endDate) {
      conditions.push(`created_at <= $${paramIndex++}`);
      values.push(filters.endDate);
    }
    
    const whereClause = conditions.length > 0 
      ? 'WHERE ' + conditions.join(' AND ')
      : '';
    
    // 查询总数
    const countResult = await query(
      `SELECT COUNT(*) FROM orders ${whereClause}`,
      values
    );
    const total = parseInt(countResult.rows[0].count);
    
    // 查询数据
    const limit = filters.limit || 20;
    const offset = ((filters.page || 1) - 1) * limit;
    
    const result = await query(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       ${whereClause}
       ORDER BY o.created_at DESC
       LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`,
      [...values, limit, offset]
    );
    
    return {
      items: result.rows.map(this.formatOrder),
      pagination: {
        page: filters.page || 1,
        limit,
        total,
        totalPages: Math.ceil(total / limit),
      },
    };
  }
  
  // 获取订单详情
  async getOrderById(orderId: number): Promise<Order | null> {
    const result = await query(
      `SELECT o.*, u.name as user_name, u.email as user_email
       FROM orders o
       LEFT JOIN users u ON o.user_id = u.id
       WHERE o.id = $1`,
      [orderId]
    );
    
    if (result.rows.length === 0) return null;
    return this.formatOrder(result.rows[0]);
  }
  
  // 退款处理
  async refundOrder(orderId: number, amount?: number, reason?: string): Promise<Order> {
    const order = await this.getOrderById(orderId);
    if (!order) throw new Error('订单不存在');
    if (order.paymentStatus !== 'paid') throw new Error('订单未支付');
    if (order.paymentStatus === 'refunded') throw new Error('订单已退款');
    
    const refundAmount = amount || order.amount;
    
    // Stripe退款
    if (order.stripePaymentIntentId) {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      await stripe.refunds.create({
        payment_intent: order.stripePaymentIntentId,
        amount: Math.round(refundAmount * 100), // 转为分
        reason: 'requested_by_customer',
      });
    }
    
    // 更新订单状态
    const result = await query(
      `UPDATE orders 
       SET payment_status = 'refunded',
           refund_amount = $1,
           refund_reason = $2,
           refunded_at = NOW(),
           updated_at = NOW()
       WHERE id = $3
       RETURNING *`,
      [refundAmount, reason, orderId]
    );
    
    // 如果全额退款，降级用户
    if (refundAmount >= order.amount) {
      await userService.updateUserPlan(order.userId, 'free');
    }
    
    return this.formatOrder(result.rows[0]);
  }
  
  // 生成订单号
  private generateOrderNo(): string {
    const date = new Date();
    const dateStr = date.toISOString().slice(0, 10).replace(/-/g, '');
    const random = Math.floor(Math.random() * 1000000).toString().padStart(6, '0');
    return `ORD${dateStr}${random}`;
  }
  
  // 格式化订单数据
  private formatOrder(row: any): Order {
    return {
      id: row.id,
      orderNo: row.order_no,
      userId: row.user_id,
      userName: row.user_name,
      userEmail: row.user_email,
      planId: row.plan_id,
      planCode: row.plan_code,
      planName: row.plan_name,
      amount: parseFloat(row.amount),
      currency: row.currency,
      paymentMethod: row.payment_method,
      paymentStatus: row.payment_status,
      stripeSessionId: row.stripe_session_id,
      stripePaymentIntentId: row.stripe_payment_intent_id,
      refundAmount: row.refund_amount ? parseFloat(row.refund_amount) : null,
      refundReason: row.refund_reason,
      refundedAt: row.refunded_at,
      metadata: row.metadata || {},
      createdAt: row.created_at,
      paidAt: row.paid_at,
    };
  }
}

export const orderService = new OrderService();
```

### 2.4 管理后台订单界面

```typescript
// src/pages/admin/OrderManagement.tsx
import { useState } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { DataTable } from '@/components/admin/DataTable';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';
import { formatDate } from '@/lib/utils';

const statusColors: Record<string, string> = {
  pending: 'bg-yellow-500',
  paid: 'bg-green-500',
  failed: 'bg-red-500',
  refunded: 'bg-gray-500',
};

const statusLabels: Record<string, string> = {
  pending: '待支付',
  paid: '已支付',
  failed: '支付失败',
  refunded: '已退款',
};

export default function OrderManagement() {
  const queryClient = useQueryClient();
  const [filters, setFilters] = useState({
    page: 1,
    limit: 20,
    status: '',
    search: '',
  });
  const [selectedOrder, setSelectedOrder] = useState<Order | null>(null);
  const [isRefundDialogOpen, setIsRefundDialogOpen] = useState(false);
  const [refundAmount, setRefundAmount] = useState('');
  const [refundReason, setRefundReason] = useState('');
  
  const { data: ordersData, isLoading } = useQuery({
    queryKey: ['admin', 'orders', filters],
    queryFn: async () => {
      const params = new URLSearchParams();
      Object.entries(filters).forEach(([key, value]) => {
        if (value) params.append(key, String(value));
      });
      
      const res = await fetch(`/api/admin/orders?${params}`);
      return res.json();
    },
  });
  
  const refundMutation = useMutation({
    mutationFn: async ({ orderId, amount, reason }: { orderId: number; amount?: number; reason: string }) => {
      const res = await fetch(`/api/admin/orders/${orderId}/refund`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ amount, reason }),
      });
      
      if (!res.ok) throw new Error('退款失败');
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'orders'] });
      toast.success('退款成功');
      setIsRefundDialogOpen(false);
      setRefundAmount('');
      setRefundReason('');
    },
    onError: (error) => {
      toast.error(error.message);
    },
  });
  
  const columns = [
    { key: 'orderNo', title: '订单号', width: 150 },
    { 
      key: 'userEmail', 
      title: '用户',
      render: (_: any, row: Order) => (
        <div>
          <div className="font-medium">{row.userName || '未知'}</div>
          <div className="text-sm text-gray-500">{row.userEmail}</div>
        </div>
      ),
    },
    { 
      key: 'planName', 
      title: '方案',
      render: (_: any, row: Order) => (
        <div>
          <div>{row.planName}</div>
          <div className="text-sm text-gray-500">{row.planCode}</div>
        </div>
      ),
    },
    { 
      key: 'amount', 
      title: '金额',
      render: (value: number, row: Order) => 
        `${row.currency} ${value.toFixed(2)}`,
    },
    { 
      key: 'paymentStatus', 
      title: '状态',
      render: (value: string) => (
        <Badge className={statusColors[value]}>
          {statusLabels[value]}
        </Badge>
      ),
    },
    { 
      key: 'createdAt', 
      title: '创建时间',
      render: (value: string) => formatDate(value),
    },
    {
      key: 'actions',
      title: '操作',
      render: (_: any, row: Order) => (
        <div className="flex gap-2">
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => setSelectedOrder(row)}
          >
            详情
          </Button>
          {row.paymentStatus === 'paid' && (
            <Button 
              size="sm" 
              variant="destructive"
              onClick={() => {
                setSelectedOrder(row);
                setRefundAmount(String(row.amount));
                setIsRefundDialogOpen(true);
              }}
            >
              退款
            </Button>
          )}
        </div>
      ),
    },
  ];
  
  return (
    <div className="p-6">
      <div className="flex justify-between items-center mb-6">
        <h1 className="text-2xl font-bold">订单管理</h1>
        <div className="flex gap-2">
          <Input
            placeholder="搜索订单号或用户邮箱"
            value={filters.search}
            onChange={(e) => setFilters({ ...filters, search: e.target.value, page: 1 })}
            className="w-64"
          />
          <select
            className="border rounded-md px-3"
            value={filters.status}
            onChange={(e) => setFilters({ ...filters, status: e.target.value, page: 1 })}
          >
            <option value="">全部状态</option>
            <option value="pending">待支付</option>
            <option value="paid">已支付</option>
            <option value="failed">支付失败</option>
            <option value="refunded">已退款</option>
          </select>
        </div>
      </div>
      
      <DataTable
        columns={columns}
        data={ordersData?.data?.items || []}
        loading={isLoading}
        pagination={ordersData?.data?.pagination}
        onPageChange={(page) => setFilters({ ...filters, page })}
      />
      
      {/* 订单详情弹窗 */}
      <Dialog open={!!selectedOrder && !isRefundDialogOpen} onOpenChange={() => setSelectedOrder(null)}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>订单详情</DialogTitle>
          </DialogHeader>
          {selectedOrder && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4 text-sm">
                <div>
                  <span className="text-gray-500">订单号:</span>
                  <div className="font-medium">{selectedOrder.orderNo}</div>
                </div>
                <div>
                  <span className="text-gray-500">状态:</span>
                  <div>
                    <Badge className={statusColors[selectedOrder.paymentStatus]}>
                      {statusLabels[selectedOrder.paymentStatus]}
                    </Badge>
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">用户:</span>
                  <div>{selectedOrder.userEmail}</div>
                </div>
                <div>
                  <span className="text-gray-500">方案:</span>
                  <div>{selectedOrder.planName}</div>
                </div>
                <div>
                  <span className="text-gray-500">金额:</span>
                  <div className="text-lg font-bold">
                    {selectedOrder.currency} {selectedOrder.amount.toFixed(2)}
                  </div>
                </div>
                <div>
                  <span className="text-gray-500">支付方式:</span>
                  <div>{selectedOrder.paymentMethod || '-'}</div>
                </div>
                <div>
                  <span className="text-gray-500">创建时间:</span>
                  <div>{formatDate(selectedOrder.createdAt)}</div>
                </div>
                {selectedOrder.paidAt && (
                  <div>
                    <span className="text-gray-500">支付时间:</span>
                    <div>{formatDate(selectedOrder.paidAt)}</div>
                  </div>
                )}
              </div>
              
              {selectedOrder.refundAmount && (
                <div className="p-3 bg-red-50 rounded-md">
                  <div className="text-red-600 font-medium">退款信息</div>
                  <div className="text-sm">
                    退款金额: {selectedOrder.currency} {selectedOrder.refundAmount.toFixed(2)}
                  </div>
                  <div className="text-sm">
                    退款原因: {selectedOrder.refundReason || '未说明'}
                  </div>
                </div>
              )}
            </div>
          )}
        </DialogContent>
      </Dialog>
      
      {/* 退款弹窗 */}
      <Dialog open={isRefundDialogOpen} onOpenChange={setIsRefundDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>订单退款</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label>退款金额</Label>
              <Input
                type="number"
                value={refundAmount}
                onChange={(e) => setRefundAmount(e.target.value)}
                placeholder={`最大可退: ${selectedOrder?.amount}`}
              />
              <p className="text-xs text-gray-500">
                订单金额: {selectedOrder?.currency} {selectedOrder?.amount}
              </p>
            </div>
            <div>
              <Label>退款原因</Label>
              <Input
                value={refundReason}
                onChange={(e) => setRefundReason(e.target.value)}
                placeholder="请输入退款原因"
              />
            </div>
            <div className="flex justify-end gap-2">
              <Button variant="outline" onClick={() => setIsRefundDialogOpen(false)}>
                取消
              </Button>
              <Button
                variant="destructive"
                onClick={() => {
                  if (!selectedOrder) return;
                  refundMutation.mutate({
                    orderId: selectedOrder.id,
                    amount: parseFloat(refundAmount),
                    reason: refundReason,
                  });
                }}
                disabled={refundMutation.isPending}
              >
                {refundMutation.isPending ? '处理中...' : '确认退款'}
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
```

---

## 三、会员权益系统

### 3.1 数据库设计

#### user_entitlements 表 (用户权益)
```sql
CREATE TABLE user_entitlements (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id) UNIQUE NOT NULL,
  
  -- 会员等级
  plan_type VARCHAR(20) DEFAULT 'free',       -- free, pro, career
  plan_expires_at TIMESTAMP,                   -- 会员过期时间
  
  -- 权益配置 (JSONB灵活配置)
  entitlements JSONB DEFAULT '{}',            -- 具体权益内容
  
  -- 使用额度 (每月重置)
  usage_quota JSONB DEFAULT '{}',             -- 额度配置
  usage_current JSONB DEFAULT '{}',           -- 当前使用情况
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  updated_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP
);

-- 索引
CREATE INDEX idx_user_entitlements_user ON user_entitlements(user_id);
CREATE INDEX idx_user_entitlements_plan ON user_entitlements(plan_type);
```

#### usage_records 表 (使用记录)
```sql
CREATE TABLE usage_records (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  
  -- 使用信息
  feature_key VARCHAR(50) NOT NULL,           -- 功能标识: ats_check, ai_rewrite, etc.
  usage_type VARCHAR(20) NOT NULL,            -- 类型: check, rewrite, download
  
  -- 数量
  quantity INTEGER DEFAULT 1,                  -- 使用数量
  
  -- 关联信息
  metadata JSONB DEFAULT '{}',                -- 扩展信息 (如简历ID、检测结果等)
  
  -- 时间戳
  created_at TIMESTAMP DEFAULT CURRENT_TIMESTAMP,
  usage_period VARCHAR(7)                     -- 使用周期: 2024-02 (用于月度统计)
);

-- 索引
CREATE INDEX idx_usage_records_user ON usage_records(user_id);
CREATE INDEX idx_usage_records_feature ON usage_records(feature_key);
CREATE INDEX idx_usage_records_period ON usage_records(usage_period);
CREATE INDEX idx_usage_records_created ON usage_records(created_at DESC);
```

### 3.2 权益配置定义

```typescript
// src/constants/entitlements.ts

// 权益定义
export const ENTITLEMENT_DEFINITIONS = {
  // ATS检测
  ats_check: {
    key: 'ats_check',
    name: 'ATS简历检测',
    description: '检测简历ATS兼容性',
    unit: '次',
    resetPeriod: 'monthly', // monthly, yearly, never
  },
  
  // AI润色
  ai_rewrite: {
    key: 'ai_rewrite',
    name: 'AI智能润色',
    description: 'AI辅助优化简历内容',
    unit: '次',
    resetPeriod: 'monthly',
  },
  
  // 简历存储
  resume_storage: {
    key: 'resume_storage',
    name: '简历存储',
    description: '可保存的简历数量',
    unit: '份',
    resetPeriod: 'never',
  },
  
  // 模板使用
  template_access: {
    key: 'template_access',
    name: '高级模板',
    description: '访问高级简历模板',
    unit: 'boolean', // 布尔型权益
    resetPeriod: 'never',
  },
  
  // AI面试
  ai_interview: {
    key: 'ai_interview',
    name: 'AI模拟面试',
    description: 'AI模拟面试练习',
    unit: '次',
    resetPeriod: 'monthly',
  },
  
  // 1对1咨询
  career_consulting: {
    key: 'career_consulting',
    name: '职业咨询',
    description: '1对1职业咨询服务',
    unit: '次',
    resetPeriod: 'monthly',
  },
} as const;

// 各套餐权益配置
export const PLAN_ENTITLEMENTS = {
  free: {
    ats_check: { limit: 3, period: 'monthly' },
    ai_rewrite: { limit: 1, period: 'monthly' },
    resume_storage: { limit: 3, period: 'never' },
    template_access: { limit: 0, period: 'never' },
    ai_interview: { limit: 0, period: 'monthly' },
    career_consulting: { limit: 0, period: 'monthly' },
  },
  
  pro: {
    ats_check: { limit: -1, period: 'monthly' }, // -1 表示无限
    ai_rewrite: { limit: -1, period: 'monthly' },
    resume_storage: { limit: -1, period: 'never' },
    template_access: { limit: -1, period: 'never' },
    ai_interview: { limit: 5, period: 'monthly' },
    career_consulting: { limit: 0, period: 'monthly' },
  },
  
  career: {
    ats_check: { limit: -1, period: 'monthly' },
    ai_rewrite: { limit: -1, period: 'monthly' },
    resume_storage: { limit: -1, period: 'never' },
    template_access: { limit: -1, period: 'never' },
    ai_interview: { limit: -1, period: 'monthly' },
    career_consulting: { limit: 2, period: 'monthly' },
  },
} as const;
```

### 3.3 权益检查 Service

```typescript
// src/services/entitlementService.ts
import { query } from '../database/db.js';
import { PLAN_ENTITLEMENTS, ENTITLEMENT_DEFINITIONS } from '../constants/entitlements.js';

export class EntitlementService {
  // 获取用户权益
  async getUserEntitlements(userId: number): Promise<UserEntitlements> {
    // 查询或创建用户权益记录
    let result = await query(
      'SELECT * FROM user_entitlements WHERE user_id = $1',
      [userId]
    );
    
    if (result.rows.length === 0) {
      // 创建默认免费权益
      result = await query(
        `INSERT INTO user_entitlements (user_id, plan_type, entitlements, usage_quota)
         VALUES ($1, 'free', $2, $3)
         RETURNING *`,
        [userId, JSON.stringify(PLAN_ENTITLEMENTS.free), JSON.stringify({})]
      );
    }
    
    const record = result.rows[0];
    
    // 检查是否过期
    if (record.plan_expires_at && new Date(record.plan_expires_at) < new Date()) {
      // 已过期，降级为免费版
      await this.downgradeToFree(userId);
      return this.getUserEntitlements(userId);
    }
    
    return {
      userId: record.user_id,
      planType: record.plan_type,
      planExpiresAt: record.plan_expires_at,
      entitlements: record.entitlements,
      usageQuota: record.usage_quota,
      usageCurrent: record.usage_current,
    };
  }
  
  // 检查是否可以使用某功能
  async checkEntitlement(userId: number, featureKey: string): Promise<EntitlementCheckResult> {
    const userEntitlements = await this.getUserEntitlements(userId);
    const entitlementConfig = userEntitlements.entitlements[featureKey];
    
    if (!entitlementConfig) {
      return {
        allowed: false,
        reason: '该功能不在您的套餐范围内',
        currentUsage: 0,
        limit: 0,
        remaining: 0,
      };
    }
    
    // 布尔型权益
    if (entitlementConfig.limit === -1) {
      return {
        allowed: true,
        currentUsage: 0,
        limit: -1,
        remaining: -1,
        unlimited: true,
      };
    }
    
    // 获取当前使用量
    const currentUsage = await this.getCurrentUsage(userId, featureKey, entitlementConfig.period);
    const remaining = entitlementConfig.limit - currentUsage;
    
    return {
      allowed: remaining > 0,
      reason: remaining <= 0 ? '本月使用额度已用完' : undefined,
      currentUsage,
      limit: entitlementConfig.limit,
      remaining: Math.max(0, remaining),
    };
  }
  
  // 记录使用
  async recordUsage(userId: number, featureKey: string, quantity: number = 1, metadata?: any): Promise<void> {
    const entitlementDef = ENTITLEMENT_DEFINITIONS[featureKey];
    if (!entitlementDef) {
      throw new Error(`Unknown feature: ${featureKey}`);
    }
    
    // 先检查是否可以使用
    const check = await this.checkEntitlement(userId, featureKey);
    if (!check.allowed) {
      throw new Error(check.reason || '无权使用该功能');
    }
    
    // 记录使用
    const now = new Date();
    const usagePeriod = entitlementDef.resetPeriod === 'monthly' 
      ? `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`
      : 'total';
    
    await query(
      `INSERT INTO usage_records 
       (user_id, feature_key, usage_type, quantity, metadata, usage_period)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [userId, featureKey, 'usage', quantity, JSON.stringify(metadata || {}), usagePeriod]
    );
    
    // 更新用户权益表的当前使用量
    await this.updateCurrentUsage(userId, featureKey);
  }
  
  // 升级用户权益
  async upgradeUserPlan(userId: number, planType: 'free' | 'pro' | 'career', expiresAt?: Date): Promise<void> {
    const entitlements = PLAN_ENTITLEMENTS[planType];
    if (!entitlements) {
      throw new Error(`Unknown plan type: ${planType}`);
    }
    
    await query(
      `UPDATE user_entitlements 
       SET plan_type = $1,
           plan_expires_at = $2,
           entitlements = $3,
           usage_current = '{}',
           updated_at = NOW()
       WHERE user_id = $4`,
      [planType, expiresAt || null, JSON.stringify(entitlements), userId]
    );
  }
  
  // 降级到免费版
  private async downgradeToFree(userId: number): Promise<void> {
    await this.upgradeUserPlan(userId, 'free');
  }
  
  // 获取当前使用量
  private async getCurrentUsage(userId: number, featureKey: string, period: string): Promise<number> {
    const now = new Date();
    
    if (period === 'monthly') {
      const currentMonth = `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}`;
      const result = await query(
        `SELECT COALESCE(SUM(quantity), 0) as total
         FROM usage_records
         WHERE user_id = $1 
         AND feature_key = $2
         AND usage_period = $3`,
        [userId, featureKey, currentMonth]
      );
      return parseInt(result.rows[0].total);
    } else {
      // 总计
      const result = await query(
        `SELECT COALESCE(SUM(quantity), 0) as total
         FROM usage_records
         WHERE user_id = $1 
         AND feature_key = $2`,
        [userId, featureKey]
      );
      return parseInt(result.rows[0].total);
    }
  }
  
  // 更新当前使用量缓存
  private async updateCurrentUsage(userId: number, featureKey: string): Promise<void> {
    const entitlementDef = ENTITLEMENT_DEFINITIONS[featureKey];
    const usage = await this.getCurrentUsage(userId, featureKey, entitlementDef.resetPeriod);
    
    await query(
      `UPDATE user_entitlements 
       SET usage_current = jsonb_set(
         COALESCE(usage_current, '{}'),
         $1,
         $2::jsonb
       )
       WHERE user_id = $3`,
      [`{${featureKey}}`, JSON.stringify({ count: usage, updatedAt: new Date().toISOString() }), userId]
    );
  }
  
  // 获取用户使用统计
  async getUsageStats(userId: number, startDate?: Date, endDate?: Date): Promise<UsageStats> {
    const params: any[] = [userId];
    let dateFilter = '';
    
    if (startDate && endDate) {
      dateFilter = 'AND created_at BETWEEN $2 AND $3';
      params.push(startDate, endDate);
    }
    
    const result = await query(
      `SELECT 
         feature_key,
         SUM(quantity) as total_usage,
         COUNT(*) as usage_count,
         MAX(created_at) as last_used_at
       FROM usage_records
       WHERE user_id = $1 ${dateFilter}
       GROUP BY feature_key`,
      params
    );
    
    return {
      byFeature: result.rows.map(row => ({
        featureKey: row.feature_key,
        totalUsage: parseInt(row.total_usage),
        usageCount: parseInt(row.usage_count),
        lastUsedAt: row.last_used_at,
      })),
    };
  }
}

export const entitlementService = new EntitlementService();
```

### 3.4 前端 Hook (useEntitlements)

```typescript
// src/hooks/useEntitlements.ts
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { toast } from 'sonner';

export function useEntitlements() {
  const queryClient = useQueryClient();
  
  // 获取用户权益
  const { data: entitlements, isLoading } = useQuery({
    queryKey: ['user', 'entitlements'],
    queryFn: async () => {
      const res = await fetch('/api/user/entitlements');
      const data = await res.json();
      return data.data;
    },
    staleTime: 5 * 60 * 1000, // 5分钟缓存
  });
  
  // 检查特定功能权限
  const checkFeature = async (featureKey: string): Promise<EntitlementCheckResult> => {
    const res = await fetch(`/api/user/entitlements/check/${featureKey}`);
    const data = await res.json();
    return data.data;
  };
  
  // 获取使用统计
  const { data: usageStats } = useQuery({
    queryKey: ['user', 'usage-stats'],
    queryFn: async () => {
      const res = await fetch('/api/user/entitlements/usage-stats');
      const data = await res.json();
      return data.data;
    },
  });
  
  return {
    entitlements,
    isLoading,
    checkFeature,
    usageStats,
    // 快捷判断
    isPro: entitlements?.planType === 'pro' || entitlements?.planType === 'career',
    isCareer: entitlements?.planType === 'career',
    planType: entitlements?.planType,
    planExpiresAt: entitlements?.planExpiresAt,
  };
}

// 使用示例的组件
export function useFeatureAccess(featureKey: string) {
  const { checkFeature, entitlements } = useEntitlements();
  const [checkResult, setCheckResult] = useState<EntitlementCheckResult | null>(null);
  const [isChecking, setIsChecking] = useState(false);
  
  const check = async () => {
    setIsChecking(true);
    try {
      const result = await checkFeature(featureKey);
      setCheckResult(result);
      return result.allowed;
    } finally {
      setIsChecking(false);
    }
  };
  
  useEffect(() => {
    check();
  }, [featureKey, entitlements]);
  
  return {
    allowed: checkResult?.allowed ?? false,
    isChecking,
    checkResult,
    check,
  };
}
```

### 3.5 权益展示组件 (个人中心)

```typescript
// src/components/profile/EntitlementCard.tsx
import { useEntitlements } from '@/hooks/useEntitlements';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ENTITLEMENT_DEFINITIONS } from '@/constants/entitlements';

export function EntitlementCard() {
  const { entitlements, isLoading, planType, planExpiresAt } = useEntitlements();
  
  if (isLoading) {
    return <div>加载中...</div>;
  }
  
  const planLabels: Record<string, string> = {
    free: '免费版',
    pro: '专业版',
    career: '求职加速版',
  };
  
  return (
    <Card>
      <CardHeader>
        <CardTitle className="flex items-center justify-between">
          <span>我的权益</span>
          <Badge variant={planType === 'free' ? 'secondary' : 'default'}>
            {planLabels[planType || 'free']}
          </Badge>
        </CardTitle>
      </CardHeader>
      <CardContent className="space-y-4">
        {/* 会员到期提醒 */}
        {planExpiresAt && (
          <div className="p-3 bg-yellow-50 rounded-md text-sm">
            会员有效期至: {new Date(planExpiresAt).toLocaleDateString('zh-CN')}
          </div>
        )}
        
        {/* 权益列表 */}
        <div className="space-y-3">
          {Object.entries(entitlements?.entitlements || {}).map(([key, config]: [string, any]) => {
            const definition = ENTITLEMENT_DEFINITIONS[key];
            if (!definition) return null;
            
            const currentUsage = entitlements?.usageCurrent?.[key]?.count || 0;
            const isUnlimited = config.limit === -1;
            const percentage = isUnlimited ? 100 : Math.min(100, (currentUsage / config.limit) * 100);
            
            return (
              <div key={key} className="space-y-1">
                <div className="flex justify-between text-sm">
                  <span>{definition.name}</span>
                  <span className="text-gray-500">
                    {isUnlimited ? (
                      <span className="text-green-600">无限使用</span>
                    ) : (
                      <span>{currentUsage} / {config.limit} {definition.unit}</span>
                    )}
                  </span>
                </div>
                {!isUnlimited && (
                  <Progress value={percentage} className="h-2" />
                )}
              </div>
            );
          })}
        </div>
        
        {/* 升级提示 */}
        {planType === 'free' && (
          <div className="pt-4 border-t">
            <p className="text-sm text-gray-500 mb-2">
              升级到专业版，解锁无限次数和更多功能
            </p>
            <Button className="w-full" onClick={() => navigate('/pricing')}>
              查看升级方案
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}
```

---

## 四、系统集成与部署

### 4.1 数据库迁移脚本

```sql
-- migrations/006_commercial_system.sql

-- 1. 价格方案表
CREATE TABLE pricing_plans (...);

-- 2. 订单表
CREATE TABLE orders (...);

-- 3. 订阅表
CREATE TABLE subscriptions (...);

-- 4. 用户权益表
CREATE TABLE user_entitlements (...);

-- 5. 使用记录表
CREATE TABLE usage_records (...);

-- 6. 迁移现有用户数据
INSERT INTO user_entitlements (user_id, plan_type, entitlements)
SELECT 
  id,
  COALESCE(plan, 'free'),
  CASE 
    WHEN plan = 'pro' THEN '{"ats_check": {"limit": -1}, "ai_rewrite": {"limit": -1}, ...}'::jsonb
    WHEN plan = 'career' THEN '{"ats_check": {"limit": -1}, ...}'::jsonb
    ELSE '{"ats_check": {"limit": 3}, "ai_rewrite": {"limit": 1}, ...}'::jsonb
  END
FROM users
WHERE id NOT IN (SELECT user_id FROM user_entitlements);
```

### 4.2 API 路由注册

```typescript
// src/index.js

// 公共价格API
import pricingRouter from './api/pricing/index.js';
app.use('/api/pricing', pricingRouter);

// 订单管理API
import orderRouter from './api/orders/index.js';
app.use('/api/orders', authenticateToken, orderRouter);

// 权益API
import entitlementRouter from './api/entitlements/index.js';
app.use('/api/user/entitlements', authenticateToken, entitlementRouter);

// 管理后台API
import adminPricingRouter from './api/admin/pricing.js';
app.use('/api/admin/pricing', authenticateToken, requireAdmin, adminPricingRouter);

import adminOrderRouter from './api/admin/orders.js';
app.use('/api/admin/orders', authenticateToken, requireAdmin, adminOrderRouter);

// Webhook (保持原有)
import webhookRouter from './api/payments/webhook.js';
app.use('/api/webhooks', webhookRouter);
```

### 4.3 环境变量配置

```bash
# .env

# Stripe配置
STRIPE_SECRET_KEY=sk_live_xxxxxxxxxxxxx
STRIPE_PUBLISHABLE_KEY=pk_live_xxxxxxxxxxxxx
STRIPE_WEBHOOK_SECRET=whsec_xxxxxxxxxxxxx

# 支付配置
PAYMENT_CURRENCY_DEFAULT=CNY
PAYMENT_REGION_DEFAULT=CN
```

---

## 五、总结

本方案提供了完整的商业化系统实现：

1. **价格管理系统**: 支持动态配置、多地区定价、促销管理
2. **订单系统**: 持久化存储、安全Webhook、退款管理
3. **会员权益系统**: 细粒度权益控制、使用记录、额度管理

预估开发工作量: **3-4周**
- 数据库设计和迁移: 2天
- 后端API开发: 1周
- 管理后台界面: 1周
- 前端集成和测试: 1周
