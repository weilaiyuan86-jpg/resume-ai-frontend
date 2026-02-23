/**
 * 关键词研究 API 配置管理页面
 * Keyword Research Settings Page
 */

import React, { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { toast } from 'sonner';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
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
import {
  Plus,
  Edit2,
  Trash2,
  Check,
  X,
  Key,
  Activity,
  AlertCircle,
  ExternalLink,
} from 'lucide-react';

interface KeywordConfig {
  id: string;
  name: string;
  provider: string;
  api_key?: string;
  is_active: boolean;
  is_default: boolean;
  priority: number;
  rate_limit_per_day: number;
  current_usage: number;
  total_requests: number;
  success_rate: number;
  last_used_at: string | null;
  description: string;
  created_at: string;
}

interface KeywordStats {
  totalKeywords: number;
  highVolume: number;
  byIntent: { intent: string; count: number }[];
  recentResearch: { date: string; count: number }[];
}

const PROVIDERS = [
  { value: 'openai', label: 'OpenAI', description: '使用 GPT 模型生成关键词建议' },
  { value: 'google_suggest', label: 'Google Suggest', description: '免费 Google 联想词接口（推荐优先使用）' },
  { value: 'dataforseo', label: 'DataForSEO', description: '专业 SEO 数据 API（Google Ads 数据源）' },
  { value: 'serpapi', label: 'SerpAPI', description: 'Google 搜索结果 API' },
  { value: 'semrush', label: 'SEMrush', description: '专业 SEO 工具 API' },
  { value: 'ahrefs', label: 'Ahrefs', description: '知名 SEO 分析 API' },
  { value: 'google_ads', label: 'Google Ads', description: '原生 Google Ads 关键词规划师（暂用模拟数据）' },
];

const PROVIDER_DOCS: Record<
  string,
  {
    label: string;
    url: string;
    tip: string;
  }
> = {
  openai: {
    label: 'OpenAI API Key 获取教程',
    url: 'https://platform.openai.com/settings/organization/api-keys',
    tip: '登录 OpenAI 控制台，在 API keys 页面创建密钥，复制粘贴到下方输入框。',
  },
  dataforseo: {
    label: 'DataForSEO 凭证配置教程',
    url: 'https://docs.dataforseo.com/v3/getting-started',
    tip: '在 DataForSEO 后台创建 API 凭证，注意复制正确的登录名和密码或 API token。',
  },
  serpapi: {
    label: 'SerpAPI Key 配置教程',
    url: 'https://serpapi.com/manage-api-key',
    tip: '注册 SerpAPI 账号后，在 Dashboard 的 API Key 区域复制密钥。',
  },
  semrush: {
    label: 'SEMrush API 接入教程',
    url: 'https://www.semrush.com/api-analytics/',
    tip: '在 SEMrush 账户的 API 部分查看可用的 API 单元和密钥，注意配额限制。',
  },
  ahrefs: {
    label: 'Ahrefs API Key 配置教程',
    url: 'https://docs.ahrefs.com/api/reference/authentication',
    tip: '在 Ahrefs 账户中启用 API 并生成访问令牌，复制到下方输入框。',
  },
  google_ads: {
    label: 'Google Ads 关键词规划师配置教程',
    url: 'https://developers.google.com/google-ads/api/docs/get-started',
    tip: '需要先创建 Google Cloud 项目和 OAuth 客户端，再在 Google Ads 中关联开发者 token。',
  },
  google_suggest: {
    label: 'Google 关键词联想接口说明',
    url: 'https://developers.google.com/search',
    tip: '无需申请 Key，系统会通过 Google Suggest 接口获取联想关键词，属于免费数据源。',
  },
};

export function KeywordSettings() {
  const navigate = useNavigate();
  const [configs, setConfigs] = useState<KeywordConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [statsLoading, setStatsLoading] = useState(true);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingConfig, setEditingConfig] = useState<Partial<KeywordConfig> | null>(null);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [deletingId, setDeletingId] = useState<string | null>(null);
  const [stats, setStats] = useState<KeywordStats | null>(null);

  // 加载配置列表
  const loadConfigs = useCallback(async () => {
    try {
      setLoading(true);
      const data = await adminApi.getKeywordConfigs();
      setConfigs(data as KeywordConfig[]);
    } catch {
      toast('加载失败', {
        description: '无法加载 API 配置列表',
      });
    } finally {
      setLoading(false);
    }
  }, []);

  const loadStats = useCallback(async () => {
    try {
      setStatsLoading(true);
      const data = await adminApi.getKeywordStats();
      setStats(data as KeywordStats);
    } catch {
      setStats(null);
    } finally {
      setStatsLoading(false);
    }
  }, []);

  useEffect(() => {
    loadConfigs();
    loadStats();
  }, [loadConfigs, loadStats]);

  // 保存配置
  const handleSave = useCallback(async () => {
    if (!editingConfig?.name || !editingConfig?.provider) {
      toast('请填写完整', {
        description: '名称和提供商不能为空',
      });
      return;
    }

    try {
      await adminApi.saveKeywordConfig(editingConfig);
      toast(editingConfig.id ? '更新成功' : '添加成功', {
        description: `API 配置已${editingConfig.id ? '更新' : '添加'}`,
      });
      setDialogOpen(false);
      loadConfigs();
    } catch (error) {
      const message = error instanceof Error ? error.message : '请稍后重试';
      toast('保存失败', {
        description: message,
      });
    }
  }, [editingConfig, loadConfigs]);

  useEffect(() => {
    const handleAdminSave = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'keywords-settings') return;
      if (dialogOpen) {
        handleSave();
      }
    };

    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'keywords-settings') return;
      loadConfigs();
      loadStats();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);
    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [dialogOpen, handleSave, loadConfigs, loadStats]);

  // 打开添加对话框
  const handleAdd = () => {
    setEditingConfig({
      name: '',
      provider: 'openai',
      is_active: true,
      is_default: false,
      priority: 100,
      rate_limit_per_day: 1000,
      description: '',
    });
    setDialogOpen(true);
  };

  // 打开编辑对话框
  const handleEdit = (config: KeywordConfig) => {
    setEditingConfig({ ...config });
    setDialogOpen(true);
  };

  // 删除配置
  const handleDelete = async () => {
    if (!deletingId) return;

    try {
      await adminApi.deleteKeywordConfig(deletingId);
      toast('删除成功', {
        description: 'API 配置已删除',
      });
      setDeleteDialogOpen(false);
      setDeletingId(null);
      loadConfigs();
    } catch (error) {
      const message = error instanceof Error ? error.message : '请稍后重试';
      toast('删除失败', {
        description: message,
      });
    }
  };

  // 获取提供商标签
  const getProviderLabel = (provider: string) => {
    return PROVIDERS.find(p => p.value === provider)?.label || provider;
  };

  return (
    <div className="container mx-auto py-8 px-4">
      <div className="mb-8 flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Key className="h-8 w-8" />
            关键词研究 API 配置
          </h1>
          <p className="text-muted-foreground mt-2">
            配置关键词研究 API，支持多源切换（无需代码更改）
          </p>
        </div>
        <div className="flex flex-wrap gap-2">
          <Button
            variant="outline"
            onClick={() => navigate(-1)}
          >
            返回上一页
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/')}
          >
            返回首页
          </Button>
        </div>
      </div>

      {/* 说明卡片 */}
      <Card className="mb-6 bg-blue-50 border-blue-200">
        <CardContent className="py-4">
          <div className="flex items-start gap-3">
            <AlertCircle className="h-5 w-5 text-blue-600 mt-0.5" />
            <div>
              <h3 className="font-medium text-blue-900">配置说明</h3>
              <p className="text-sm text-blue-700 mt-1">
                系统支持多种关键词研究 API，包括 OpenAI、Google Suggest、DataForSEO 等。
                您可以配置多个 API，系统会按照优先级自动选择。无需修改代码即可切换不同的数据源。
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader>
          <CardTitle>使用配置教程与推荐流程</CardTitle>
          <CardDescription>
            在这里配置数据源，供「关键词研究工具」和「AI 生成内容」统一调用
          </CardDescription>
        </CardHeader>
        <CardContent>
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>
              在下方「API 配置列表」中点击「添加配置」，将提供商设置为
              <span className="font-medium"> Google Suggest</span>，启用并设为默认。
              该数据源无需 API Key，属于免费 Google 联想词接口，适合作为基础数据源。
            </li>
            <li>
              如需接入 <span className="font-medium">DataForSEO</span> 的 Google Ads 关键词数据，
              在「API Key」输入框中按
              <span className="font-mono mx-1">登录邮箱:密码</span>
              的格式填写账号信息，系统会自动使用 Basic Auth 调用官方接口。
            </li>
            <li>
              如需测试原生 <span className="font-medium">Google Ads API</span>，可新增一条
              Google Ads 配置并设置较低优先级。当前实现会先返回模拟数据，方便在本地联调和观察日志。
            </li>
            <li>
              对于同一环境，建议只保留一条默认配置，通过「优先级」「设为默认」组合控制调用顺序，
              例如：Google Suggest → DataForSEO → Google Ads，先用免费/便宜数据源做初筛，再调用高质量付费接口精细化研究。
            </li>
            <li>
              完成本页配置后，在左侧菜单进入
              <span className="font-medium mx-1">关键词研究</span>
              页面进行具体研究，并在研究结果中创建关键词分组；随后在
              <span className="font-medium mx-1">AI 生成内容</span>
              页面选择这些分组，一键生成文章，实现「配置 → 研究 → 分组 → 生成内容」完整闭环。
            </li>
          </ol>
        </CardContent>
      </Card>

      <Card className="mb-6">
        <CardHeader className="flex flex-row items-center justify-between">
          <div className="flex items-center gap-2">
            <Activity className="h-5 w-5 text-green-600" />
            <div>
              <CardTitle>使用统计与热度概览</CardTitle>
              <CardDescription>基于关键词研究日志的整体数据概览</CardDescription>
            </div>
          </div>
          <Button variant="outline" size="sm" onClick={loadStats} disabled={statsLoading}>
            刷新统计
          </Button>
        </CardHeader>
        <CardContent>
          {statsLoading ? (
            <div className="text-sm text-muted-foreground">统计数据加载中...</div>
          ) : !stats ? (
            <div className="text-sm text-red-500">无法加载统计数据</div>
          ) : (
            <div className="space-y-4">
              <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                <div className="border rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">关键词总量</div>
                  <div className="text-2xl font-semibold mt-1">{stats.totalKeywords}</div>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">高搜索量关键词</div>
                  <div className="text-2xl font-semibold mt-1">{stats.highVolume}</div>
                </div>
                <div className="border rounded-lg p-3">
                  <div className="text-xs text-muted-foreground">近 7 天研究次数</div>
                  <div className="text-2xl font-semibold mt-1">
                    {stats.recentResearch.reduce(
                      (sum, item) => sum + Number(item.count || 0),
                      0,
                    )}
                  </div>
                </div>
              </div>
              {stats.byIntent && stats.byIntent.length > 0 && (
                <div className="space-y-2">
                  <div className="text-xs text-muted-foreground">按搜索意图分布</div>
                  <div className="flex flex-wrap gap-2">
                    {stats.byIntent.map((item) => (
                      <Badge key={item.intent || 'unknown'} variant="outline">
                        {item.intent || '未知意图'}：{item.count}
                      </Badge>
                    ))}
                  </div>
                </div>
              )}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 配置列表 */}
      <Card>
        <CardHeader className="flex flex-row items-center justify-between">
          <div>
            <CardTitle>API 配置列表</CardTitle>
            <CardDescription>管理关键词研究的数据源配置</CardDescription>
          </div>
          <Button onClick={handleAdd}>
            <Plus className="h-4 w-4 mr-2" />
            添加配置
          </Button>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="text-center py-8">加载中...</div>
          ) : configs.length === 0 ? (
            <div className="text-center py-8 text-muted-foreground">
              暂无配置，请点击添加
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>名称</TableHead>
                  <TableHead>提供商</TableHead>
                  <TableHead>状态</TableHead>
                  <TableHead>优先级</TableHead>
                  <TableHead>请求统计</TableHead>
                  <TableHead>成功率</TableHead>
                  <TableHead>操作</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {configs.map((config) => (
                  <TableRow key={config.id}>
                    <TableCell>
                      <div className="font-medium">{config.name}</div>
                      {config.description && (
                        <div className="text-xs text-muted-foreground">{config.description}</div>
                      )}
                    </TableCell>
                    <TableCell>
                      <Badge variant="outline">{getProviderLabel(config.provider)}</Badge>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {config.is_active ? (
                          <Badge variant="default" className="bg-green-600">
                            <Check className="h-3 w-3 mr-1" />
                            启用
                          </Badge>
                        ) : (
                          <Badge variant="secondary">
                            <X className="h-3 w-3 mr-1" />
                            禁用
                          </Badge>
                        )}
                        {config.is_default && (
                          <Badge variant="outline" className="border-yellow-500 text-yellow-600">
                            默认
                          </Badge>
                        )}
                      </div>
                    </TableCell>
                    <TableCell>{config.priority}</TableCell>
                    <TableCell>
                      <div className="text-sm">
                        <div>今日: {config.current_usage}/{config.rate_limit_per_day}</div>
                        <div className="text-muted-foreground">总计: {config.total_requests}</div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className={cn(
                        "font-medium",
                        config.success_rate >= 90 ? "text-green-600" :
                        config.success_rate >= 70 ? "text-yellow-600" : "text-red-600"
                      )}>
                        {config.success_rate}%
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => handleEdit(config)}
                        >
                          <Edit2 className="h-4 w-4" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => {
                            setDeletingId(config.id);
                            setDeleteDialogOpen(true);
                          }}
                        >
                          <Trash2 className="h-4 w-4 text-red-600" />
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>

      {/* 添加/编辑对话框 */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>{editingConfig?.id ? '编辑配置' : '添加配置'}</DialogTitle>
            <DialogDescription>
              配置关键词研究 API，API Key 将被加密存储
            </DialogDescription>
          </DialogHeader>

          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="name">配置名称</Label>
              <Input
                id="name"
                placeholder="如：OpenAI 关键词生成"
                value={editingConfig?.name || ''}
                onChange={(e) => setEditingConfig(prev => ({ ...prev!, name: e.target.value }))}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="provider">提供商</Label>
              <Select
                value={editingConfig?.provider}
                onValueChange={(value) => setEditingConfig(prev => ({ ...prev!, provider: value }))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {PROVIDERS.map((p) => (
                    <SelectItem key={p.value} value={p.value}>
                      <div>
                        <div>{p.label}</div>
                        <div className="text-xs text-muted-foreground">{p.description}</div>
                      </div>
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>

            <div className="space-y-2">
              <Label htmlFor="api_key">API Key</Label>
              {editingConfig?.provider && PROVIDER_DOCS[editingConfig.provider] && (
                <div className="flex items-center justify-between text-xs text-muted-foreground">
                  <button
                    type="button"
                    className="flex items-center gap-1 hover:text-blue-600"
                    onClick={() => {
                      const doc = PROVIDER_DOCS[editingConfig.provider!];
                      if (doc?.url) {
                        window.open(doc.url, '_blank', 'noreferrer');
                      }
                    }}
                  >
                    <ExternalLink className="h-3 w-3" />
                    <span>配置教程</span>
                  </button>
                  <a
                    href={PROVIDER_DOCS[editingConfig.provider].url}
                    target="_blank"
                    rel="noreferrer"
                    className="text-blue-600 hover:underline"
                  >
                    {PROVIDER_DOCS[editingConfig.provider].label}
                  </a>
                </div>
              )}
              <Input
                id="api_key"
                type="password"
                placeholder="输入 API Key"
                value={editingConfig?.api_key || ''}
                onChange={(e) => setEditingConfig(prev => ({ ...prev!, api_key: e.target.value }))}
              />
              <p className="text-xs text-muted-foreground">
                {editingConfig?.provider && PROVIDER_DOCS[editingConfig.provider]
                  ? PROVIDER_DOCS[editingConfig.provider].tip
                  : '将被安全加密存储'}
              </p>
            </div>

            <Separator />

            <div className="grid grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="priority">优先级</Label>
                <Input
                  id="priority"
                  type="number"
                  value={editingConfig?.priority || 100}
                  onChange={(e) => setEditingConfig(prev => ({ ...prev!, priority: parseInt(e.target.value) }))}
                />
                <p className="text-xs text-muted-foreground">数字越小越优先</p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="rate_limit">每日限制</Label>
                <Input
                  id="rate_limit"
                  type="number"
                  value={editingConfig?.rate_limit_per_day || 1000}
                  onChange={(e) => setEditingConfig(prev => ({ ...prev!, rate_limit_per_day: parseInt(e.target.value) }))}
                />
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="description">描述</Label>
              <Input
                id="description"
                placeholder="配置说明（可选）"
                value={editingConfig?.description || ''}
                onChange={(e) => setEditingConfig(prev => ({ ...prev!, description: e.target.value }))}
              />
            </div>

            <div className="flex items-center gap-4">
              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingConfig?.is_active}
                  onCheckedChange={(checked) => setEditingConfig(prev => ({ ...prev!, is_active: checked }))}
                />
                <Label>启用</Label>
              </div>

              <div className="flex items-center space-x-2">
                <Switch
                  checked={editingConfig?.is_default}
                  onCheckedChange={(checked) => setEditingConfig(prev => ({ ...prev!, is_default: checked }))}
                />
                <Label>设为默认</Label>
              </div>
            </div>
          </div>

          <DialogFooter>
            <Button variant="outline" onClick={() => setDialogOpen(false)}>
              取消
            </Button>
            <Button onClick={handleSave}>
              {editingConfig?.id ? '保存' : '添加'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {/* 删除确认对话框 */}
      <Dialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>确认删除</DialogTitle>
            <DialogDescription>
              确定要删除这个 API 配置吗？此操作不可恢复。
            </DialogDescription>
          </DialogHeader>
          <DialogFooter>
            <Button variant="outline" onClick={() => setDeleteDialogOpen(false)}>
              取消
            </Button>
            <Button variant="destructive" onClick={handleDelete}>
              删除
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

function cn(...classes: (string | undefined | boolean)[]) {
  return classes.filter(Boolean).join(' ');
}

export default KeywordSettings;
