/**
 * 管理后台 - 会员权益配置页面
 * Admin - Membership Entitlements Configuration
 * 支持中英文两套独立配置的动态管理
 */

import { useState, useMemo } from 'react';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Textarea } from '@/components/ui/textarea';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import { toast } from 'sonner';
import {
  Plus,
  Edit2,
  Save,
  Trash2,
  BookOpen,
  Settings,
  RefreshCw,
  RotateCcw,
  AlertTriangle,
  CheckCircle,
  ExternalLink,
  DollarSign,
  HelpCircle,
  Info,
  Lightbulb,
  Sparkles,
} from 'lucide-react';

// 类型定义
interface EntitlementDefinition {
  key: string;
  name: string;
  description: string;
  unit: string;
  resetPeriod: string;
  category?: string;
  external?: boolean;
  comingSoon?: boolean;
}

interface PlanEntitlement {
  limit: number;
  period: string;
  note?: string;
}

interface PlanConfig {
  planType: 'free' | 'pro' | 'career';
  entitlements: Record<string, PlanEntitlement>;
}

interface PricingPlan {
  id?: number;
  code: string;
  name: string;
  subtitle: string;
  description?: string;
  price?: number;
  monthly_price: number;
  yearly_price: number;
  yearly_discount: number;
  currency: string;
  currency_symbol?: string;
  billing_cycle?: string;
  plan_type: 'free' | 'pro' | 'career';
  region?: string;
  locale?: string;
  lang?: string;
  sort_order: number;
  is_active: boolean;
  is_popular: boolean;
  is_recommended?: boolean;
  features: string[];
  feature_tags: string[];
  stripe_price_id?: string;
  monthly_price_decimal?: number;
  yearly_price_decimal?: number;
}

interface EntitlementConfig {
  zh: {
    definitions: EntitlementDefinition[];
    plans: PlanConfig[];
    labels: { free: string; pro: string; career: string };
  };
  en: {
    definitions: EntitlementDefinition[];
    plans: PlanConfig[];
    labels: { free: string; pro: string; career: string };
  };
}

const languageLabels = {
  zh: { name: '中文', flag: '🇨🇳' },
  en: { name: 'English', flag: '🇺🇸' },
};

const planColors = {
  free: 'bg-gray-100 text-gray-700 border-gray-300',
  pro: 'bg-blue-100 text-blue-700 border-blue-300',
  career: 'bg-purple-100 text-purple-700 border-purple-300',
};

const categoryLabels: Record<string, string> = {
  resume: '简历工具',
  interview: '面试工具',
  job_search: '求职管理',
  external: '外部服务',
  other: '其他',
};

const categoryColors: Record<string, string> = {
  resume: 'bg-green-100 text-green-700',
  interview: 'bg-orange-100 text-orange-700',
  job_search: 'bg-cyan-100 text-cyan-700',
  external: 'bg-amber-100 text-amber-700',
  other: 'bg-gray-100 text-gray-700',
};

export default function EntitlementsConfig() {
  const queryClient = useQueryClient();
  
  // 状态
  const [activeLang, setActiveLang] = useState<'zh' | 'en'>('zh');
  const [editingDefinition, setEditingDefinition] = useState<Partial<EntitlementDefinition> | null>(null);
  const [isDefinitionDialogOpen, setIsDefinitionDialogOpen] = useState(false);
  const [isResetDialogOpen, setIsResetDialogOpen] = useState(false);
  const [selectedPlan, setSelectedPlan] = useState<'free' | 'pro' | 'career'>('free');
  const [editingEntitlements, setEditingEntitlements] = useState<Record<string, PlanEntitlement>>({});
  const [editingPricing, setEditingPricing] = useState<Partial<PricingPlan> | null>(null);
  const [isPricingDialogOpen, setIsPricingDialogOpen] = useState(false);

  // 获取权益配置
  const { data: configData, isLoading: isLoadingConfig } = useQuery<EntitlementConfig>({
    queryKey: ['admin', 'entitlements-config'],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      if (!token) throw new Error('未找到登录 Token');
      
      const res = await fetch('/api/admin/entitlements/config', {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      
      if (res.status === 401) throw new Error('登录已过期');
      if (!res.ok) throw new Error('获取权益配置失败');
      const data = await res.json();
      return data.data as EntitlementConfig;
    },
  });

  // 获取定价方案
  const { data: pricingData, isLoading: isLoadingPricing } = useQuery<PricingPlan[]>({
    queryKey: ['admin', 'pricing', activeLang],
    queryFn: async () => {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/entitlements/pricing?lang=${activeLang}`, {
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) throw new Error('获取定价方案失败');
      const data = await res.json();
      return data.data as PricingPlan[];
    },
  });

  // 当前语言的配置
  const currentConfig = configData?.[activeLang];
  const definitions = currentConfig?.definitions || [];
  const labels = currentConfig?.labels || { free: '免费版', pro: '专业版', career: '求职加速版' };

  const currentPlan = useMemo(
    () => (currentConfig?.plans || []).find((p) => p.planType === selectedPlan),
    [currentConfig, selectedPlan]
  );

  // 保存权益定义 mutation
  const saveDefinitionMutation = useMutation({
    mutationFn: async ({ lang, definition }: { lang: string; definition: Partial<EntitlementDefinition> }) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/definitions', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ lang, definition }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '保存失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'entitlements-config'] });
      toast.success('保存成功');
      setIsDefinitionDialogOpen(false);
      setEditingDefinition(null);
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 删除权益定义 mutation
  const deleteDefinitionMutation = useMutation({
    mutationFn: async ({ lang, key }: { lang: string; key: string }) => {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/entitlements/definitions/${key}?lang=${lang}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '删除失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'entitlements-config'] });
      toast.success('删除成功');
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 批量更新套餐权益 mutation
  const bulkUpdatePlansMutation = useMutation({
    mutationFn: async ({ lang, planType, entitlements }: { lang: string; planType: string; entitlements: Record<string, PlanEntitlement> }) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/plans/bulk-update', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ lang, planType, entitlements }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '保存失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'entitlements-config'] });
      toast.success('套餐配置已保存');
      setEditingEntitlements({});
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 保存定价方案 mutation
  const savePricingMutation = useMutation({
    mutationFn: async (pricing: Partial<PricingPlan>) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/pricing', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify(pricing),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '保存失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pricing', activeLang] });
      toast.success('定价方案已保存');
      setIsPricingDialogOpen(false);
      setEditingPricing(null);
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 删除定价方案 mutation
  const deletePricingMutation = useMutation({
    mutationFn: async (id: number) => {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/admin/entitlements/pricing/${id}`, {
        method: 'DELETE',
        headers: { 'Authorization': `Bearer ${token}` },
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '删除失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pricing', activeLang] });
      toast.success('定价方案已删除');
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 同步默认定价 mutation
  const syncPricingMutation = useMutation({
    mutationFn: async (lang: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/pricing/sync-defaults', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ lang }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '同步失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'pricing', activeLang] });
      toast.success('默认定价已同步');
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 同步权益配置 mutation
  const syncConfigMutation = useMutation({
    mutationFn: async (lang: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/sync', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ lang }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '同步失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'entitlements-config'] });
      toast.success('同步成功');
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 重置配置 mutation
  const resetConfigMutation = useMutation({
    mutationFn: async (lang: string) => {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/admin/entitlements/reset-to-default', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', 'Authorization': `Bearer ${token}` },
        body: JSON.stringify({ lang, confirm: true }),
      });
      if (!res.ok) { const err = await res.json(); throw new Error(err.message || '重置失败'); }
      return res.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['admin', 'entitlements-config'] });
      toast.success('重置成功');
      setIsResetDialogOpen(false);
    },
    onError: (error: Error) => { toast.error(error.message); },
  });

  // 处理套餐权益变更
  const handleEntitlementChange = (
    key: string,
    field: keyof PlanEntitlement,
    value: PlanEntitlement[keyof PlanEntitlement],
  ) => {
    setEditingEntitlements(prev => ({
      ...prev,
      [key]: { ...prev[key], ...currentPlan?.entitlements?.[key], [field]: value },
    }));
  };

  // 保存当前套餐的修改
  const handleSavePlanChanges = () => {
    const entitlementsToSave: Record<string, PlanEntitlement> = {};
    definitions.forEach(def => {
      const edited = editingEntitlements[def.key];
      const original = currentPlan?.entitlements?.[def.key];
      entitlementsToSave[def.key] = {
        limit: edited?.limit ?? original?.limit ?? 0,
        period: edited?.period ?? original?.period ?? 'monthly',
        note: edited?.note ?? original?.note,
      };
    });
    bulkUpdatePlansMutation.mutate({ lang: activeLang, planType: selectedPlan, entitlements: entitlementsToSave });
  };

  const hasUnsavedChanges = Object.keys(editingEntitlements).length > 0;

  // 获取当前定价
  const getPricingForPlan = (planType: string) => {
    return pricingData?.find(p => p.plan_type === planType);
  };

  if (isLoadingConfig || isLoadingPricing) {
    return (
      <div className="flex items-center justify-center h-64">
        <div className="text-center">
          <div className="animate-spin w-8 h-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4" />
          <p className="text-muted-foreground">{activeLang === 'zh' ? '加载中...' : 'Loading...'}</p>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-start justify-between">
        <div>
          <h1 className="text-3xl font-bold mb-2">{activeLang === 'zh' ? '会员权益配置' : 'Membership Configuration'}</h1>
          <p className="text-muted-foreground">
            {activeLang === 'zh' ? '管理中英文两套独立的会员权益与定价方案' : 'Manage membership entitlements and pricing for Chinese/English'}
          </p>
        </div>
      </div>

      {/* 语言切换 */}
      <div className="flex items-center justify-between">
        <div className="flex items-center gap-2 bg-muted p-1 rounded-lg">
          {(['zh', 'en'] as const).map((lang) => (
            <button
              key={lang}
              onClick={() => { setActiveLang(lang); setEditingEntitlements({}); }}
              className={`flex items-center gap-2 px-4 py-2 rounded-md text-sm font-medium transition-all ${
                activeLang === lang ? 'bg-white text-primary shadow-sm' : 'text-muted-foreground hover:text-foreground'
              }`}
            >
              <span>{languageLabels[lang].flag}</span>
              <span>{languageLabels[lang].name}</span>
            </button>
          ))}
        </div>
        <div className="flex items-center gap-2">
          <Button 
            variant="default" 
            size="sm" 
            onClick={async () => {
              if (!confirm('这将同步所有预设数据（定价、权益定义、套餐配置），确定继续吗？')) return;
              try {
                const res = await fetch('/api/admin/entitlements/seed-all', { method: 'POST' });
                const data = await res.json();
                if (data.success) {
                  toast.success(data.message);
                  window.location.reload();
                } else {
                  toast.error(data.message || '同步失败');
                }
              } catch {
                toast.error('同步失败，请检查网络');
              }
            }}
          >
            <Sparkles className="w-4 h-4 mr-2" />
            {activeLang === 'zh' ? '同步所有预设' : 'Seed All'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => syncConfigMutation.mutate(activeLang)} disabled={syncConfigMutation.isPending}>
            <RefreshCw className={`w-4 h-4 mr-2 ${syncConfigMutation.isPending ? 'animate-spin' : ''}`} />
            {activeLang === 'zh' ? '同步权益' : 'Sync Entitlements'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => syncPricingMutation.mutate(activeLang)} disabled={syncPricingMutation.isPending}>
            <DollarSign className="w-4 h-4 mr-2" />
            {activeLang === 'zh' ? '同步定价' : 'Sync Pricing'}
          </Button>
          <Button variant="outline" size="sm" onClick={() => setIsResetDialogOpen(true)}>
            <RotateCcw className="w-4 h-4 mr-2" />
            {activeLang === 'zh' ? '重置' : 'Reset'}
          </Button>
        </div>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="pricing" className="w-full">
        <TabsList className="grid w-full grid-cols-4 lg:w-[520px]">
          <TabsTrigger value="pricing" className="flex items-center gap-2">
            <DollarSign className="w-4 h-4" />
            {activeLang === 'zh' ? '定价方案' : 'Pricing'}
          </TabsTrigger>
          <TabsTrigger value="definitions" className="flex items-center gap-2">
            <BookOpen className="w-4 h-4" />
            {activeLang === 'zh' ? '权益定义' : 'Definitions'}
          </TabsTrigger>
          <TabsTrigger value="plans" className="flex items-center gap-2">
            <Settings className="w-4 h-4" />
            {activeLang === 'zh' ? '套餐配置' : 'Plans'}
          </TabsTrigger>
          <TabsTrigger value="guide" className="flex items-center gap-2">
            <HelpCircle className="w-4 h-4" />
            {activeLang === 'zh' ? '使用教程' : 'Guide'}
          </TabsTrigger>
        </TabsList>

        {/* 定价方案 Tab */}
        <TabsContent value="pricing" className="mt-6">
          {(!pricingData || pricingData.length === 0) && (
            <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <Info className="w-5 h-5 text-amber-600 mt-0.5" />
                <div>
                  <p className="font-medium text-amber-800">暂无定价数据</p>
                  <p className="text-sm text-amber-700 mt-1">
                    数据库中还没有{activeLang === 'zh' ? '中文' : '英文'}定价方案数据。
                  </p>
                  <Button 
                    size="sm" 
                    variant="outline"
                    className="mt-2 border-amber-300 text-amber-700 hover:bg-amber-100"
                    onClick={async () => {
                      if (!confirm('这将同步所有预设数据，确定继续吗？')) return;
                      try {
                        const res = await fetch('/api/admin/entitlements/seed-all', { method: 'POST' });
                        const data = await res.json();
                        if (data.success) {
                          toast.success(data.message);
                          window.location.reload();
                        } else {
                          toast.error(data.message || '同步失败');
                        }
                      } catch {
                        toast.error('同步失败，请检查网络');
                      }
                    }}
                  >
                    <Sparkles className="w-4 h-4 mr-1" />
                    点击同步预设数据
                  </Button>
                </div>
              </div>
            </div>
          )}
          <div className="grid gap-6 md:grid-cols-3">
            {(['free', 'pro', 'career'] as const).map((planType) => {
              const pricing = getPricingForPlan(planType);
              const isPopular = pricing?.is_popular;
              
              return (
                <Card key={planType} className={`relative ${isPopular ? 'ring-2 ring-blue-500' : ''}`}>
                  {isPopular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2">
                      <Badge className="bg-blue-500 text-white">
                        {pricing?.feature_tags?.[0] || (activeLang === 'zh' ? '推荐' : 'Recommended')}
                      </Badge>
                    </div>
                  )}
                  <CardHeader>
                    <CardTitle className="flex items-center justify-between">
                      <span>{pricing?.name || labels[planType]}</span>
                      <div className="flex items-center gap-1">
                        <Button variant="ghost" size="sm" onClick={() => {
                          setEditingPricing(pricing || { 
                            code: `${planType}_monthly_${activeLang}`, 
                            name: labels[planType],
                            plan_type: planType, 
                            lang: activeLang, 
                            currency: activeLang === 'zh' ? 'CNY' : 'USD',
                            monthly_price: 0,
                            yearly_price: 0,
                            yearly_discount: 0,
                            features: [],
                            feature_tags: [],
                            is_active: true,
                            is_popular: false
                          });
                          setIsPricingDialogOpen(true);
                        }}>
                          <Edit2 className="w-4 h-4" />
                        </Button>
                        {pricing?.id && (
                          <Button variant="ghost" size="sm" onClick={() => {
                            if (confirm(`${activeLang === 'zh' ? '确定删除' : 'Delete'} "${pricing.name}"?`)) {
                              deletePricingMutation.mutate(pricing.id!);
                            }
                          }}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        )}
                      </div>
                    </CardTitle>
                    <CardDescription>{pricing?.subtitle || ''}</CardDescription>
                  </CardHeader>
                  <CardContent className="space-y-4">
                    <div className="flex items-baseline gap-1">
                      <span className="text-3xl font-bold">
                        {pricing?.currency === 'CNY' ? '¥' : '$'}{pricing?.monthly_price_decimal?.toFixed(2) || '0.00'}
                      </span>
                      <span className="text-muted-foreground">{activeLang === 'zh' ? '/月' : '/mo'}</span>
                    </div>
                    {(pricing?.yearly_price ?? 0) > 0 && (
                      <div className="text-sm text-muted-foreground">
                        {activeLang === 'zh' ? '年付' : 'Yearly'}: {pricing?.currency === 'CNY' ? '¥' : '$'}{pricing?.yearly_price_decimal?.toFixed(2)}
                        {(pricing?.yearly_discount ?? 0) > 0 && (
                          <Badge variant="outline" className="ml-2 text-green-600">
                            {activeLang === 'zh' ? '省' : 'Save'} {pricing?.yearly_discount}%
                          </Badge>
                        )}
                      </div>
                    )}
                    <Separator />
                    <ul className="space-y-2">
                      {(pricing?.features || []).map((feature, idx) => (
                        <li key={idx} className="flex items-start gap-2 text-sm">
                          <CheckCircle className="w-4 h-4 text-green-500 mt-0.5 shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </CardContent>
                </Card>
              );
            })}
          </div>
        </TabsContent>

        {/* 权益定义 Tab */}
        <TabsContent value="definitions" className="mt-6">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between">
              <div>
                <CardTitle>{activeLang === 'zh' ? `权益定义 (${languageLabels[activeLang].name})` : `Entitlement Definitions (${languageLabels[activeLang].name})`}</CardTitle>
                <CardDescription>{activeLang === 'zh' ? '管理权益项名称、描述和单位' : 'Manage entitlement names, descriptions, and units'}</CardDescription>
              </div>
              <Button onClick={() => {
                setEditingDefinition({ unit: activeLang === 'zh' ? '次' : 'times', resetPeriod: 'monthly', category: 'resume', external: false, comingSoon: false });
                setIsDefinitionDialogOpen(true);
              }}>
                <Plus className="w-4 h-4 mr-2" />
                {activeLang === 'zh' ? '添加权益' : 'Add Entitlement'}
              </Button>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Key</TableHead>
                    <TableHead>{activeLang === 'zh' ? '名称' : 'Name'}</TableHead>
                    <TableHead>{activeLang === 'zh' ? '分类' : 'Category'}</TableHead>
                    <TableHead>{activeLang === 'zh' ? '单位' : 'Unit'}</TableHead>
                    <TableHead>{activeLang === 'zh' ? '状态' : 'Status'}</TableHead>
                    <TableHead className="w-24">{activeLang === 'zh' ? '操作' : 'Actions'}</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {definitions.map((def) => (
                    <TableRow key={def.key} className={def.external ? 'bg-amber-50/30' : ''}>
                      <TableCell className="font-mono text-sm">{def.key}</TableCell>
                      <TableCell className="font-medium">
                        <div className="flex items-center gap-2">
                          {def.name}
                          {def.external && <Badge variant="outline" className="text-amber-600 text-xs">{activeLang === 'zh' ? '第三方' : 'External'}</Badge>}
                          {def.comingSoon && <Badge variant="outline" className="text-blue-600 text-xs">{activeLang === 'zh' ? '即将上线' : 'Soon'}</Badge>}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge className={categoryColors[def.category || 'other']}>{categoryLabels[def.category || 'other']}</Badge>
                      </TableCell>
                      <TableCell>{def.unit}</TableCell>
                      <TableCell>
                        {def.external ? (
                          <span className="text-amber-600 text-sm flex items-center gap-1"><ExternalLink className="w-3 h-3" />{activeLang === 'zh' ? '外部' : 'Ext'}</span>
                        ) : (
                          <span className="text-green-600 text-sm flex items-center gap-1"><CheckCircle className="w-3 h-3" />{activeLang === 'zh' ? '自研' : 'Built-in'}</span>
                        )}
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Button variant="ghost" size="sm" onClick={() => { setEditingDefinition({ ...def }); setIsDefinitionDialogOpen(true); }}>
                            <Edit2 className="w-4 h-4" />
                          </Button>
                          <Button variant="ghost" size="sm" onClick={() => { if (confirm(`${activeLang === 'zh' ? '确定删除' : 'Confirm delete'} "${def.name}"?`)) { deleteDefinitionMutation.mutate({ lang: activeLang, key: def.key }); } }}>
                            <Trash2 className="w-4 h-4 text-red-500" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 套餐配置 Tab */}
        <TabsContent value="plans" className="mt-6 space-y-6">
          <div className="flex items-center gap-4">
            <span className="text-sm font-medium">{activeLang === 'zh' ? '选择套餐：' : 'Select Plan:'}</span>
            <div className="flex gap-2">
              {(['free', 'pro', 'career'] as const).map((plan) => (
                <button key={plan} onClick={() => { setSelectedPlan(plan); setEditingEntitlements({}); }}
                  className={`px-4 py-2 rounded-lg text-sm font-medium transition-colors ${selectedPlan === plan ? planColors[plan] : 'bg-muted hover:bg-muted/80'}`}>
                  {labels[plan]}
                </button>
              ))}
            </div>
            {hasUnsavedChanges && (
              <div className="flex items-center gap-2 ml-auto">
                <Button variant="outline" size="sm" onClick={() => setEditingEntitlements({})}>{activeLang === 'zh' ? '取消' : 'Cancel'}</Button>
                <Button size="sm" onClick={handleSavePlanChanges} disabled={bulkUpdatePlansMutation.isPending}>
                  {bulkUpdatePlansMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
                  {activeLang === 'zh' ? '保存修改' : 'Save Changes'}
                </Button>
              </div>
            )}
          </div>

          <Card>
            <CardHeader>
              <CardTitle>{labels[selectedPlan]} {activeLang === 'zh' ? '权益配置' : 'Configuration'}</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {definitions.map((def) => {
                  const planEntitlement = currentPlan?.entitlements?.[def.key];
                  const editedEntitlement = editingEntitlements[def.key];
                  const currentLimit = editedEntitlement?.limit ?? planEntitlement?.limit ?? 0;
                  return (
                    <div key={def.key} className={`flex items-center justify-between p-4 border rounded-lg ${def.external ? 'bg-amber-50/30' : ''} ${editedEntitlement ? 'border-blue-300 bg-blue-50/30' : ''}`}>
                      <div className="flex-1 min-w-0 mr-4">
                        <div className="flex items-center gap-2 mb-1">
                          <span className="font-medium">{def.name}</span>
                          <Badge variant="outline" className="text-xs">{def.unit}</Badge>
                          {def.external && <Badge variant="outline" className="text-amber-600 text-xs">{activeLang === 'zh' ? '第三方' : 'External'}</Badge>}
                        </div>
                        <p className="text-sm text-muted-foreground truncate">{def.description}</p>
                      </div>
                      <div className="flex items-center gap-4">
                        <div className="flex items-center gap-2">
                          <Input type="number" value={currentLimit} onChange={(e) => handleEntitlementChange(def.key, 'limit', parseInt(e.target.value) || 0)} className="w-24 text-center" min={-1} />
                          <span className="text-sm text-muted-foreground whitespace-nowrap w-16">
                            {currentLimit === -1 ? (activeLang === 'zh' ? '无限' : 'Unlimited') : currentLimit === 0 ? (activeLang === 'zh' ? '禁用' : 'Disabled') : `${currentLimit} ${def.unit}`}
                          </span>
                        </div>
                        <Select value={editedEntitlement?.period ?? planEntitlement?.period ?? 'monthly'} onValueChange={(value) => handleEntitlementChange(def.key, 'period', value)}>
                          <SelectTrigger className="w-28"><SelectValue /></SelectTrigger>
                          <SelectContent>
                            <SelectItem value="monthly">{activeLang === 'zh' ? '每月' : 'Monthly'}</SelectItem>
                            <SelectItem value="quarterly">{activeLang === 'zh' ? '每季' : 'Quarterly'}</SelectItem>
                            <SelectItem value="yearly">{activeLang === 'zh' ? '每年' : 'Yearly'}</SelectItem>
                            <SelectItem value="never">{activeLang === 'zh' ? '永久' : 'Never'}</SelectItem>
                          </SelectContent>
                        </Select>
                        <Switch checked={currentLimit !== 0} onCheckedChange={(checked) => { handleEntitlementChange(def.key, 'limit', checked ? (def.external ? 1 : -1) : 0); }} disabled={def.external && selectedPlan !== 'career'} />
                      </div>
                    </div>
                  );
                })}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 使用教程 Tab */}
        <TabsContent value="guide" className="mt-6">
          <div className="space-y-6">
            {/* 快速开始 */}
            <Card>
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <Lightbulb className="w-5 h-5 text-yellow-500" />
                  {activeLang === 'zh' ? '快速开始' : 'Quick Start'}
                </CardTitle>
                <CardDescription>
                  {activeLang === 'zh' 
                    ? '5分钟学会配置会员权益系统' 
                    : 'Learn to configure membership system in 5 minutes'}
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">1</div>
                    <div>
                      <h4 className="font-medium mb-1">
                        {activeLang === 'zh' ? '配置定价方案' : 'Configure Pricing Plans'}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {activeLang === 'zh' 
                          ? '在"定价方案"标签中设置 Free/Pro/Career 三个套餐的价格、货币和功能亮点。价格以"分"为单位存储（如 ¥29 = 2900）。' 
                          : 'Set prices, currency, and features for Free/Pro/Career plans in the "Pricing" tab. Prices are stored in cents (e.g., $9.9 = 990).'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">2</div>
                    <div>
                      <h4 className="font-medium mb-1">
                        {activeLang === 'zh' ? '定义权益项' : 'Define Entitlements'}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {activeLang === 'zh' 
                          ? '在"权益定义"标签中添加系统中所有可用的权益项，如"ATS检测次数"、"AI润色次数"等。标记为"第三方"的权益需要人工交付。' 
                          : 'Add all available entitlements in the "Definitions" tab, such as "ATS Checks", "AI Rewrites", etc. Mark external entitlements for manual delivery.'}
                      </p>
                    </div>
                  </div>
                  <div className="flex gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-blue-100 text-blue-600 flex items-center justify-center font-bold text-sm">3</div>
                    <div>
                      <h4 className="font-medium mb-1">
                        {activeLang === 'zh' ? '配置套餐权益' : 'Configure Plan Entitlements'}
                      </h4>
                      <p className="text-sm text-muted-foreground">
                        {activeLang === 'zh' 
                          ? '在"套餐配置"标签中为每个套餐分配具体的权益配额。支持按月/季/年重置，-1表示无限，0表示禁用。' 
                          : 'Assign specific quotas to each plan in the "Plans" tab. Supports monthly/quarterly/yearly reset. -1 = unlimited, 0 = disabled.'}
                      </p>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            {/* 数据字典 */}
            <div className="grid md:grid-cols-2 gap-6">
              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <Info className="w-5 h-5 text-blue-500" />
                    {activeLang === 'zh' ? '数据说明' : 'Data Reference'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">
                      {activeLang === 'zh' ? '价格单位' : 'Price Unit'}
                    </span>
                    <span className="font-mono">
                      {activeLang === 'zh' ? '分（cents）' : 'cents'}
                    </span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">
                      {activeLang === 'zh' ? '示例' : 'Example'}
                    </span>
                    <span className="font-mono">¥29 = 2900 / $9.9 = 990</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">
                      {activeLang === 'zh' ? '权益限制值' : 'Limit Value'}
                    </span>
                    <span className="font-mono">-1 = ∞, 0 = ✕</span>
                  </div>
                  <div className="flex justify-between py-2 border-b">
                    <span className="text-muted-foreground">
                      {activeLang === 'zh' ? '重置周期' : 'Reset Period'}
                    </span>
                    <span>monthly / quarterly / yearly / never</span>
                  </div>
                  <div className="flex justify-between py-2">
                    <span className="text-muted-foreground">
                      {activeLang === 'zh' ? '第三方权益' : 'External'}
                    </span>
                    <Badge variant="outline" className="text-amber-600">
                      {activeLang === 'zh' ? '需人工处理' : 'Manual'}
                    </Badge>
                  </div>
                </CardContent>
              </Card>

              <Card>
                <CardHeader>
                  <CardTitle className="flex items-center gap-2">
                    <ExternalLink className="w-5 h-5 text-green-500" />
                    {activeLang === 'zh' ? '常用配置' : 'Common Configs'}
                  </CardTitle>
                </CardHeader>
                <CardContent className="space-y-3 text-sm">
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium mb-1">
                      {activeLang === 'zh' ? '中文站价格' : 'CN Pricing'}
                    </div>
                    <div className="text-muted-foreground">
                      Free: ¥0 / Pro: ¥29/月 / Career: ¥99/月
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium mb-1">
                      {activeLang === 'zh' ? '英文站价格' : 'EN Pricing'}
                    </div>
                    <div className="text-muted-foreground">
                      Free: $0 / Pro: $9.9/mo / Career: $29/mo
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded-lg">
                    <div className="font-medium mb-1">
                      {activeLang === 'zh' ? '推荐设置' : 'Recommended'}
                    </div>
                    <div className="text-muted-foreground">
                      {activeLang === 'zh' 
                        ? 'Pro: 无限ATS + 20次AI/月 | Career: 无限全部 + 人工服务' 
                        : 'Pro: ∞ ATS + 20 AI/mo | Career: ∞ all + human services'}
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>

            {/* API 参考 */}
            <Card>
              <CardHeader>
                <CardTitle>
                  {activeLang === 'zh' ? 'API 参考' : 'API Reference'}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-3 font-mono text-sm">
                  <div className="p-3 bg-gray-50 rounded border-l-4 border-blue-500">
                    <div className="text-green-600 font-semibold mb-1">GET /api/payments/plans</div>
                    <div className="text-muted-foreground">
                      {activeLang === 'zh' ? '公开接口 - 获取定价方案（前端展示用）' : 'Public - Get pricing plans for frontend display'}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded border-l-4 border-purple-500">
                    <div className="text-green-600 font-semibold mb-1">GET /api/admin/entitlements/pricing</div>
                    <div className="text-muted-foreground">
                      {activeLang === 'zh' ? '管理接口 - 获取定价配置（后台管理用）' : 'Admin - Get pricing config for admin panel'}
                    </div>
                  </div>
                  <div className="p-3 bg-gray-50 rounded border-l-4 border-orange-500">
                    <div className="text-orange-600 font-semibold mb-1">POST /api/admin/entitlements/pricing/sync-defaults</div>
                    <div className="text-muted-foreground">
                      {activeLang === 'zh' ? '重置为默认配置（恢复初始数据）' : 'Reset to default configuration'}
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>
        </TabsContent>
      </Tabs>

      {/* 定价编辑对话框 */}
      <Dialog open={isPricingDialogOpen} onOpenChange={setIsPricingDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{activeLang === 'zh' ? '编辑定价方案' : 'Edit Pricing Plan'}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            {!editingPricing?.id && (
              <div className="space-y-2">
                <Label>Code * (唯一标识)</Label>
                <Input value={editingPricing?.code || ''} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, code: e.target.value } : null)} placeholder="如: pro_monthly_cn" />
              </div>
            )}
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '套餐名称' : 'Plan Name'}</Label>
              <Input value={editingPricing?.name || ''} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, name: e.target.value } : null)} />
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '副标题' : 'Subtitle'}</Label>
              <Input value={editingPricing?.subtitle || ''} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, subtitle: e.target.value } : null)} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '套餐类型' : 'Plan Type'}</Label>
                <Select value={editingPricing?.plan_type || 'pro'} onValueChange={(value: 'free' | 'pro' | 'career') => setEditingPricing(prev => prev ? { ...prev, plan_type: value } : null)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="free">{activeLang === 'zh' ? '免费版' : 'Free'}</SelectItem>
                    <SelectItem value="pro">{activeLang === 'zh' ? '专业版' : 'Pro'}</SelectItem>
                    <SelectItem value="career">{activeLang === 'zh' ? '求职加速版' : 'Career'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '货币' : 'Currency'}</Label>
                <Select value={editingPricing?.currency || (activeLang === 'zh' ? 'CNY' : 'USD')} onValueChange={(value) => setEditingPricing(prev => prev ? { ...prev, currency: value } : null)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="CNY">CNY (¥)</SelectItem>
                    <SelectItem value="USD">USD ($)</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '月付价格（分）' : 'Monthly Price (cents)'}</Label>
                <Input type="number" value={editingPricing?.monthly_price || 0} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, monthly_price: parseInt(e.target.value) || 0 } : null)} />
                <p className="text-xs text-muted-foreground">¥29 = 2900</p>
              </div>
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '年付价格（分）' : 'Yearly Price (cents)'}</Label>
                <Input type="number" value={editingPricing?.yearly_price || 0} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, yearly_price: parseInt(e.target.value) || 0 } : null)} />
              </div>
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '年付折扣（%）' : 'Yearly Discount (%)'}</Label>
              <Input type="number" value={editingPricing?.yearly_discount || 0} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, yearly_discount: parseInt(e.target.value) || 0 } : null)} />
            </div>
            <div className="space-y-2">
              <Label>Stripe Price ID (可选)</Label>
              <Input value={editingPricing?.stripe_price_id || ''} onChange={(e) => setEditingPricing(prev => prev ? { ...prev, stripe_price_id: e.target.value } : null)} placeholder="price_xxxxxxxxxxxxx" />
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={editingPricing?.is_popular || false} onCheckedChange={(checked) => setEditingPricing(prev => prev ? { ...prev, is_popular: checked } : null)} />
                <Label>{activeLang === 'zh' ? '推荐套餐' : 'Popular'}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={editingPricing?.is_active ?? true} onCheckedChange={(checked) => setEditingPricing(prev => prev ? { ...prev, is_active: checked } : null)} />
                <Label>{activeLang === 'zh' ? '启用' : 'Active'}</Label>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '功能亮点（每行一个）' : 'Features (one per line)'}</Label>
              <Textarea 
                value={(editingPricing?.features || []).join('\n')} 
                onChange={(e) => setEditingPricing(prev => prev ? { ...prev, features: e.target.value.split('\n').filter(Boolean) } : null)}
                rows={6}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsPricingDialogOpen(false)}>{activeLang === 'zh' ? '取消' : 'Cancel'}</Button>
            <Button onClick={() => { 
              if (editingPricing) {
                savePricingMutation.mutate({ 
                  ...editingPricing, 
                  lang: activeLang,
                  region: activeLang === 'zh' ? 'CN' : 'US',
                  locale: activeLang === 'zh' ? 'zh-CN' : 'en-US'
                }); 
              }
            }} disabled={savePricingMutation.isPending || !editingPricing?.code}>
              {savePricingMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {activeLang === 'zh' ? '保存' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 权益定义编辑对话框 */}
      <Dialog open={isDefinitionDialogOpen} onOpenChange={setIsDefinitionDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingDefinition?.key ? (activeLang === 'zh' ? '编辑权益' : 'Edit Entitlement') : (activeLang === 'zh' ? '添加权益' : 'Add Entitlement')}</DialogTitle>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label>Key *</Label>
              <Input value={editingDefinition?.key || ''} onChange={(e) => setEditingDefinition(prev => prev ? { ...prev, key: e.target.value } : null)} disabled={!!editingDefinition?.key} />
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '名称 *' : 'Name *'}</Label>
              <Input value={editingDefinition?.name || ''} onChange={(e) => setEditingDefinition(prev => prev ? { ...prev, name: e.target.value } : null)} />
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '描述' : 'Description'}</Label>
              <Textarea value={editingDefinition?.description || ''} onChange={(e) => setEditingDefinition(prev => prev ? { ...prev, description: e.target.value } : null)} rows={2} />
            </div>
            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '单位' : 'Unit'}</Label>
                <Input value={editingDefinition?.unit || ''} onChange={(e) => setEditingDefinition(prev => prev ? { ...prev, unit: e.target.value } : null)} />
              </div>
              <div className="space-y-2">
                <Label>{activeLang === 'zh' ? '重置周期' : 'Reset Period'}</Label>
                <Select value={editingDefinition?.resetPeriod || 'monthly'} onValueChange={(value) => setEditingDefinition(prev => prev ? { ...prev, resetPeriod: value } : null)}>
                  <SelectTrigger><SelectValue /></SelectTrigger>
                  <SelectContent>
                    <SelectItem value="monthly">{activeLang === 'zh' ? '每月' : 'Monthly'}</SelectItem>
                    <SelectItem value="quarterly">{activeLang === 'zh' ? '每季' : 'Quarterly'}</SelectItem>
                    <SelectItem value="yearly">{activeLang === 'zh' ? '每年' : 'Yearly'}</SelectItem>
                    <SelectItem value="never">{activeLang === 'zh' ? '永久' : 'Never'}</SelectItem>
                  </SelectContent>
                </Select>
              </div>
            </div>
            <div className="space-y-2">
              <Label>{activeLang === 'zh' ? '分类' : 'Category'}</Label>
              <Select value={editingDefinition?.category || 'resume'} onValueChange={(value) => setEditingDefinition(prev => prev ? { ...prev, category: value } : null)}>
                <SelectTrigger><SelectValue /></SelectTrigger>
                <SelectContent>
                  <SelectItem value="resume">{activeLang === 'zh' ? '简历工具' : 'Resume'}</SelectItem>
                  <SelectItem value="interview">{activeLang === 'zh' ? '面试工具' : 'Interview'}</SelectItem>
                  <SelectItem value="job_search">{activeLang === 'zh' ? '求职管理' : 'Job Search'}</SelectItem>
                  <SelectItem value="external">{activeLang === 'zh' ? '外部服务' : 'External'}</SelectItem>
                  <SelectItem value="other">{activeLang === 'zh' ? '其他' : 'Other'}</SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div className="flex items-center gap-4">
              <div className="flex items-center gap-2">
                <Switch checked={editingDefinition?.external || false} onCheckedChange={(checked) => setEditingDefinition(prev => prev ? { ...prev, external: checked } : null)} />
                <Label>{activeLang === 'zh' ? '第三方服务' : 'External Service'}</Label>
              </div>
              <div className="flex items-center gap-2">
                <Switch checked={editingDefinition?.comingSoon || false} onCheckedChange={(checked) => setEditingDefinition(prev => prev ? { ...prev, comingSoon: checked } : null)} />
                <Label>{activeLang === 'zh' ? '即将上线' : 'Coming Soon'}</Label>
              </div>
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setIsDefinitionDialogOpen(false)}>{activeLang === 'zh' ? '取消' : 'Cancel'}</Button>
            <Button onClick={() => { if (editingDefinition) saveDefinitionMutation.mutate({ lang: activeLang, definition: editingDefinition }); }} disabled={saveDefinitionMutation.isPending || !editingDefinition?.key || !editingDefinition?.name}>
              {saveDefinitionMutation.isPending ? <RefreshCw className="w-4 h-4 mr-2 animate-spin" /> : <Save className="w-4 h-4 mr-2" />}
              {activeLang === 'zh' ? '保存' : 'Save'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 重置确认对话框 */}
      <Dialog open={isResetDialogOpen} onOpenChange={setIsResetDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2 text-amber-600">
              <AlertTriangle className="w-5 h-5" />
              {activeLang === 'zh' ? '确认重置配置' : 'Confirm Reset'}
            </DialogTitle>
            <DialogDescription>
              {activeLang === 'zh' ? `确定要将 ${languageLabels[activeLang].name} 的配置重置为系统预设值吗？这将覆盖所有自定义修改。` : `Reset ${languageLabels[activeLang].name} configuration to defaults? This will overwrite all custom changes.`}
            </DialogDescription>
          </DialogHeader>
          <DialogFooter className="gap-2">
            <Button variant="outline" onClick={() => setIsResetDialogOpen(false)}>{activeLang === 'zh' ? '取消' : 'Cancel'}</Button>
            <Button variant="destructive" onClick={() => resetConfigMutation.mutate(activeLang)} disabled={resetConfigMutation.isPending}>
              {resetConfigMutation.isPending && <RefreshCw className="w-4 h-4 mr-2 animate-spin" />}
              {activeLang === 'zh' ? '确认重置' : 'Confirm'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
