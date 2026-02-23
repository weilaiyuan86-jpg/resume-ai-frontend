/**
 * AI 管理后台页面（优化版 - 增加配置流程引导）
 * AI Admin Dashboard with Configuration Flow
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Bot,
  Settings,
  FileText,
  BarChart3,
  ChevronLeft,
  Save,
  History,
  Check,
  AlertCircle,
  DollarSign,
  ExternalLink,
  ArrowRight,
  Key,
  Cpu,
  ChevronRight,
  Lightbulb,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import {
  Tooltip,
  TooltipContent,
  TooltipProvider,
  TooltipTrigger,
} from '@/components/ui/tooltip';
import { cn } from '@/lib/utils';

// 类型定义
interface Prompt {
  id: string;
  key: string;
  name: string;
  category: string;
  description: string;
  content_zh: string;
  content_en?: string;
  variables: string[];
  recommended_models: string[];
  version: number;
  is_active: boolean;
  updated_at: string;
}

interface Model {
  id: string;
  model_id: string;
  provider: string;
  name: string;
  description: string;
  is_enabled: boolean;
  is_available: boolean;
  priority: number;
  cost_per_1k_input: number;
  cost_per_1k_output: number;
}

interface Config {
  id: string;
  key: string;
  name: string;
  category: string;
  value: string;
  description: string;
  is_sensitive: boolean;
  is_active: boolean;
}

// 配置步骤
const CONFIG_STEPS = [
  {
    id: 'api_keys',
    title: '配置 API Keys',
    description: '添加至少一个 AI 提供商的 API Key',
    icon: Key,
    check: (configs: Config[]) => {
      const apiKeys = configs.filter(c => c.category === 'api_keys');
      return apiKeys.some(c => c.is_active && c.value && c.value !== '********');
    },
  },
  {
    id: 'enable_models',
    title: '启用模型',
    description: '启用你想要使用的 AI 模型',
    icon: Cpu,
    check: (configs: Config[], models: Model[]) => {
      return models.some(m => m.is_enabled);
    },
  },
  {
    id: 'set_defaults',
    title: '设置默认模型',
    description: '为各功能配置默认使用的模型',
    icon: Settings,
    check: (configs: Config[]) => {
      const defaults = configs.filter(c => c.category === 'defaults' && c.key.startsWith('default_model'));
      return defaults.every(c => c.value && c.value !== '');
    },
  },
];

export default function AIAdmin() {
  const [activeTab, setActiveTab] = useState('overview');
  const [prompts, setPrompts] = useState<Prompt[]>([]);
  const [models, setModels] = useState<Model[]>([]);
  const [configs, setConfigs] = useState<Config[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrompt, setSelectedPrompt] = useState<Prompt | null>(null);
  const [editContentZh, setEditContentZh] = useState('');
  const [editContentEn, setEditContentEn] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [showQuickStart, setShowQuickStart] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  // 加载数据
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [promptsRes, modelsRes, configsRes] = await Promise.all([
        fetch('/api/admin/ai/prompts'),
        fetch('/api/admin/ai/models'),
        fetch('/api/admin/ai/configs'),
      ]);

      const [promptsData, modelsData, configsData] = await Promise.all([
        promptsRes.json(),
        modelsRes.json(),
        configsRes.json(),
      ]);

      if (promptsData.success) setPrompts(promptsData.data);
      if (modelsData.success) setModels(modelsData.data);
      if (configsData.success) setConfigs(configsData.data);
    } catch (error) {
      console.error('Failed to fetch AI admin data:', error);
    } finally {
      setLoading(false);
    }
  };

  // 检查配置进度
  const getConfigProgress = () => {
    const completed = CONFIG_STEPS.filter(step => step.check(configs, models)).length;
    return {
      completed,
      total: CONFIG_STEPS.length,
      percentage: Math.round((completed / CONFIG_STEPS.length) * 100),
    };
  };

  const progress = getConfigProgress();

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'ai') return;
      fetchData();
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, []);

  // 保存提示词
  const savePrompt = useCallback(async () => {
    if (!selectedPrompt || !changeNote) return;
    
    setSaving(true);
    try {
      const response = await fetch(`/api/admin/ai/prompts/${selectedPrompt.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          content_zh: editContentZh,
          content_en: editContentEn || undefined,
          change_note: changeNote,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setPrompts(prompts.map(p => p.id === selectedPrompt.id ? data.data : p));
        setSelectedPrompt(data.data);
        setChangeNote('');
        alert('保存成功');
      }
    } catch (error) {
      console.error('Failed to save prompt:', error);
      alert('保存失败');
    } finally {
      setSaving(false);
    }
  }, [selectedPrompt, changeNote, editContentZh, editContentEn, prompts]);

  useEffect(() => {
    const handleAdminSave = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'ai') return;
      savePrompt();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
    };
  }, [savePrompt]);

  // 切换模型启用状态
  const toggleModel = async (model: Model) => {
    try {
      const response = await fetch(`/api/admin/ai/models/${model.id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ is_enabled: !model.is_enabled }),
      });

      const data = await response.json();
      if (data.success) {
        setModels(models.map(m => m.id === model.id ? data.data : m));
      }
    } catch (error) {
      console.error('Failed to toggle model:', error);
    }
  };

  // 更新配置
  const updateConfig = async (config: Config, newValue: string) => {
    try {
      const response = await fetch(`/api/admin/ai/configs/${config.key}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ value: newValue }),
      });

      const data = await response.json();
      if (data.success) {
        setConfigs(configs.map(c => c.id === config.id ? data.data : c));
      }
    } catch (error) {
      console.error('Failed to update config:', error);
    }
  };

  // 跳转到指定步骤
  const goToStep = (stepId: string) => {
    const stepIndex = CONFIG_STEPS.findIndex(s => s.id === stepId);
    setCurrentStep(stepIndex);
    setShowQuickStart(true);
  };

  // 分类标签
  const categoryLabels: Record<string, string> = {
    resume: '简历',
    interview: '面试',
    content: '内容',
    chat: '聊天',
  };

  // 提供商颜色
  const providerColors: Record<string, string> = {
    openai: 'bg-green-100 text-green-700 border-green-200',
    deepseek: 'bg-blue-100 text-blue-700 border-blue-200',
    gemini: 'bg-purple-100 text-purple-700 border-purple-200',
    anthropic: 'bg-orange-100 text-orange-700 border-orange-200',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-muted-foreground">加载中...</div>
      </div>
    );
  }

  return (
    <div className="container mx-auto py-8 px-4 max-w-7xl">
      <div className="flex items-center gap-4 mb-8">
        <Button variant="ghost" size="icon" onClick={() => window.history.back()}>
          <ChevronLeft className="h-5 w-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold flex items-center gap-3">
            <Bot className="h-8 w-8 text-primary" />
            AI 管理系统
          </h1>
          <p className="text-muted-foreground mt-1">
            管理提示词、模型配置和监控用量
          </p>
        </div>
      </div>

      {/* 配置进度概览 */}
      <Card className="mb-6">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between mb-4">
            <div className="flex items-center gap-3">
              <div className={cn(
                "p-2 rounded-lg",
                progress.percentage === 100 ? "bg-green-100 text-green-700" : "bg-amber-100 text-amber-700"
              )}>
                {progress.percentage === 100 ? <Check className="h-5 w-5" /> : <Lightbulb className="h-5 w-5" />}
              </div>
              <div>
                <h3 className="font-semibold">
                  {progress.percentage === 100 ? '配置完成' : '配置向导'}
                </h3>
                <p className="text-sm text-muted-foreground">
                  {progress.completed === 0 
                    ? '按步骤完成配置，即可开始使用 AI 功能'
                    : `已完成 ${progress.completed}/${progress.total} 步配置`
                  }
                </p>
              </div>
            </div>
            <div className="flex items-center gap-3">
              <div className="text-right">
                <div className="text-2xl font-bold">{progress.percentage}%</div>
                <div className="text-xs text-muted-foreground">配置进度</div>
              </div>
              <Button 
                variant={progress.percentage === 100 ? "outline" : "default"}
                onClick={() => setShowQuickStart(true)}
                className="flex items-center gap-2"
              >
                {progress.percentage === 100 ? '查看配置' : '开始配置'}
                <ArrowRight className="h-4 w-4" />
              </Button>
            </div>
          </div>

          {/* 进度条 */}
          <div className="w-full bg-gray-200 rounded-full h-2 mb-4">
            <div 
              className="bg-primary h-2 rounded-full transition-all duration-500"
              style={{ width: `${progress.percentage}%` }}
            />
          </div>

          {/* 配置步骤状态 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {CONFIG_STEPS.map((step, index) => {
              const isCompleted = step.check(configs, models);
              const Icon = step.icon;
              
              return (
                <div 
                  key={step.id}
                  onClick={() => !isCompleted && goToStep(step.id)}
                  className={cn(
                    "flex items-start gap-3 p-3 rounded-lg border transition-colors cursor-pointer",
                    isCompleted 
                      ? "bg-green-50 border-green-200" 
                      : "bg-amber-50 border-amber-200 hover:bg-amber-100"
                  )}
                >
                  <div className={cn(
                    "p-2 rounded-lg shrink-0",
                    isCompleted ? "bg-green-100 text-green-600" : "bg-amber-100 text-amber-600"
                  )}>
                    <Icon className="h-4 w-4" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <div className="flex items-center gap-2">
                      <span className="font-medium text-sm">{index + 1}. {step.title}</span>
                      {isCompleted && <Check className="h-4 w-4 text-green-600 shrink-0" />}
                    </div>
                    <p className="text-xs text-muted-foreground mt-0.5">{step.description}</p>
                  </div>
                  {!isCompleted && <ChevronRight className="h-4 w-4 text-amber-600 shrink-0" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            概览
          </TabsTrigger>
          <TabsTrigger value="prompts" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            提示词管理
          </TabsTrigger>
          <TabsTrigger value="models" className="flex items-center gap-2">
            <Cpu className="h-4 w-4" />
            模型配置
          </TabsTrigger>
          <TabsTrigger value="configs" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            系统配置
          </TabsTrigger>
          <TabsTrigger value="usage" className="flex items-center gap-2">
            <DollarSign className="h-4 w-4" />
            用量统计
          </TabsTrigger>
        </TabsList>

        {/* 概览 */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  已启用模型
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {models.filter(m => m.is_enabled).length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  共 {models.length} 个模型
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  已配置 API Keys
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {configs.filter(c => c.category === 'api_keys' && c.is_active).length}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  共 {configs.filter(c => c.category === 'api_keys').length} 个提供商
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  提示词版本
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">
                  {prompts.reduce((sum, p) => sum + p.version, 0)}
                </div>
                <p className="text-xs text-muted-foreground mt-1">
                  共 {prompts.length} 个提示词
                </p>
              </CardContent>
            </Card>
            <Card>
              <CardHeader className="pb-2">
                <CardTitle className="text-sm font-medium text-muted-foreground">
                  配置完成度
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="text-3xl font-bold">{progress.percentage}%</div>
                <p className="text-xs text-muted-foreground mt-1">
                  {progress.completed === progress.total ? '可以开始使用' : '还需完善配置'}
                </p>
              </CardContent>
            </Card>
          </div>

          {/* 快速操作 */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle>快速操作</CardTitle>
              <CardDescription>常用的配置操作入口</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('configs')}
                >
                  <Key className="h-6 w-6" />
                  <span>配置 API Keys</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('models')}
                >
                  <Cpu className="h-6 w-6" />
                  <span>启用模型</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('prompts')}
                >
                  <FileText className="h-6 w-6" />
                  <span>编辑提示词</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('usage')}
                >
                  <BarChart3 className="h-6 w-6" />
                  <span>查看用量</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 提示词管理 */}
        <TabsContent value="prompts">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* 提示词列表 */}
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>提示词列表</CardTitle>
                <CardDescription>选择要编辑的提示词</CardDescription>
              </CardHeader>
              <CardContent className="p-0">
              {(() => {
                const articleKeys = ['blog'];
                const articlePrompts = prompts.filter((p) =>
                  articleKeys.includes(p.key)
                );
                const otherPrompts = prompts.filter(
                  (p) => !articleKeys.includes(p.key)
                );

                return (
                  <>
                    <div className="border-b">
                      <div className="px-4 py-2 text-xs font-medium text-muted-foreground">
                        AI 文章生成提示词
                      </div>
                      {articlePrompts.length === 0 ? (
                        <div className="px-4 py-3 text-xs text-muted-foreground">
                          尚未配置用于文章生成的提示词（key = blog）
                        </div>
                      ) : (
                        articlePrompts.map((prompt) => (
                          <button
                            key={prompt.id}
                            onClick={() => {
                              setSelectedPrompt(prompt);
                              setEditContentZh(prompt.content_zh || '');
                              setEditContentEn(prompt.content_en || '');
                              setChangeNote('');
                            }}
                            className={cn(
                              'w-full text-left px-4 py-3 hover:bg-accent transition-colors',
                              selectedPrompt?.id === prompt.id && 'bg-accent'
                            )}
                          >
                            <div className="flex items-center justify-between">
                              <span className="font-medium">{prompt.name}</span>
                              <Badge
                                variant={
                                  prompt.is_active ? 'default' : 'secondary'
                                }
                              >
                                v{prompt.version}
                              </Badge>
                            </div>
                            <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                              <span>
                                {categoryLabels[prompt.category] ||
                                  prompt.category}
                              </span>
                              <span>·</span>
                              <span className="truncate">
                                推荐: {prompt.recommended_models.join(', ')}
                              </span>
                            </div>
                          </button>
                        ))
                      )}
                    </div>

                    <div className="divide-y">
                      {otherPrompts.map((prompt) => (
                        <button
                          key={prompt.id}
                          onClick={() => {
                            setSelectedPrompt(prompt);
                            setEditContentZh(prompt.content_zh || '');
                            setEditContentEn(prompt.content_en || '');
                            setChangeNote('');
                          }}
                          className={cn(
                            'w-full text-left px-4 py-3 hover:bg-accent transition-colors',
                            selectedPrompt?.id === prompt.id && 'bg-accent'
                          )}
                        >
                          <div className="flex items-center justify-between">
                            <span className="font-medium">{prompt.name}</span>
                            <Badge
                              variant={
                                prompt.is_active ? 'default' : 'secondary'
                              }
                            >
                              v{prompt.version}
                            </Badge>
                          </div>
                          <div className="flex items-center gap-2 mt-1 text-xs text-muted-foreground">
                            <span>
                              {categoryLabels[prompt.category] ||
                                prompt.category}
                            </span>
                            <span>·</span>
                            <span className="truncate">
                              推荐: {prompt.recommended_models.join(', ')}
                            </span>
                          </div>
                        </button>
                      ))}
                    </div>
                  </>
                );
              })()}
              </CardContent>
            </Card>

            {/* 编辑器 */}
            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>
                  {selectedPrompt ? `编辑: ${selectedPrompt.name}` : '选择提示词'}
                </CardTitle>
                {selectedPrompt && (
                  <CardDescription>{selectedPrompt.description}</CardDescription>
                )}
              </CardHeader>
              <CardContent className="space-y-4">
                {selectedPrompt ? (
                  <>
                    <div className="space-y-2">
                      <Label>提示词内容（中文）</Label>
                      <Textarea
                        value={editContentZh}
                        onChange={(e) => setEditContentZh(e.target.value)}
                        rows={12}
                        className="font-mono text-sm"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>Prompt 内容（English，可选）</Label>
                      <Textarea
                        value={editContentEn}
                        onChange={(e) => setEditContentEn(e.target.value)}
                        rows={12}
                        className="font-mono text-sm"
                        placeholder="Optional English version of this prompt"
                      />
                    </div>

                    <div className="space-y-2">
                      <Label>变更说明 <span className="text-red-500">*</span></Label>
                      <Input
                        value={changeNote}
                        onChange={(e) => setChangeNote(e.target.value)}
                        placeholder="描述这次修改的内容..."
                      />
                    </div>

                    <div className="flex items-center gap-2">
                      <Button 
                        onClick={savePrompt} 
                        disabled={!changeNote || saving}
                        className="flex items-center gap-2"
                      >
                        <Save className="h-4 w-4" />
                        {saving ? '保存中...' : '保存'}
                      </Button>
                      <Button variant="outline" className="flex items-center gap-2">
                        <History className="h-4 w-4" />
                        查看历史
                      </Button>
                    </div>

                    <div className="text-sm text-muted-foreground">
                      当前版本: v{selectedPrompt.version} | 
                      最后更新: {new Date(selectedPrompt.updated_at).toLocaleString()}
                    </div>
                  </>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    请从左侧选择一个提示词进行编辑
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 模型配置 */}
        <TabsContent value="models">
          <Card className="mb-6">
            <CardHeader>
              <CardTitle>模型管理</CardTitle>
              <CardDescription>启用或禁用 AI 模型，调整优先级</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {models.map((model) => (
                  <Card key={model.id} className={cn(
                    "border-2 transition-all",
                    model.is_enabled ? "border-primary/20" : "border-gray-200 opacity-60"
                  )}>
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h3 className="font-semibold truncate">{model.name}</h3>
                          <Badge 
                            variant="outline" 
                            className={cn("mt-1 text-xs", providerColors[model.provider])}
                          >
                            {model.provider}
                          </Badge>
                        </div>
                        <Switch
                          checked={model.is_enabled}
                          onCheckedChange={() => toggleModel(model)}
                        />
                      </div>
                      
                      <p className="text-sm text-muted-foreground mt-3 line-clamp-2">
                        {model.description}
                      </p>
                      
                      <div className="mt-4 space-y-2 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">输入成本</span>
                          <span className="font-mono">${model.cost_per_1k_input}/1K</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">输出成本</span>
                          <span className="font-mono">${model.cost_per_1k_output}/1K</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">优先级</span>
                          <span>{model.priority}</span>
                        </div>
                      </div>

                      <div className="mt-4 flex gap-2">
                        <Badge variant={model.is_available ? 'default' : 'secondary'}>
                          {model.is_available ? '可用' : '未测试'}
                        </Badge>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* API Key 配置提示 */}
          {configs.filter(c => c.category === 'api_keys' && !c.is_active).length > 0 && (
            <Card className="border-amber-200 bg-amber-50">
              <CardContent className="pt-6">
                <div className="flex items-start gap-4">
                  <AlertCircle className="h-5 w-5 text-amber-600 shrink-0 mt-0.5" />
                  <div className="flex-1">
                    <h4 className="font-semibold text-amber-900">需要配置 API Keys</h4>
                    <p className="text-sm text-amber-800 mt-1">
                      以下模型提供商需要配置 API Key 才能使用：
                    </p>
                    <div className="flex flex-wrap gap-2 mt-3">
                      {configs
                        .filter(c => c.category === 'api_keys' && !c.is_active)
                        .map(c => (
                          <Badge key={c.id} variant="outline" className="bg-white">
                            {c.name.replace(' API Key', '')}
                          </Badge>
                        ))}
                    </div>
                    <Button 
                      variant="outline" 
                      size="sm" 
                      className="mt-3 bg-white"
                      onClick={() => setActiveTab('configs')}
                    >
                      去配置 API Keys
                      <ExternalLink className="h-3 w-3 ml-1" />
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          )}
        </TabsContent>

        {/* 系统配置 */}
        <TabsContent value="configs">
          <Card>
            <CardHeader>
              <CardTitle>系统配置</CardTitle>
              <CardDescription>配置 API Keys 和默认参数</CardDescription>
            </CardHeader>
            <CardContent className="space-y-8">
              {/* API Keys */}
              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <h3 className="font-semibold flex items-center gap-2">
                    <Key className="h-4 w-4" />
                    API Keys
                  </h3>
                  <TooltipProvider>
                    <Tooltip>
                      <TooltipTrigger asChild>
                        <Button variant="ghost" size="sm">
                          <Info className="h-4 w-4" />
                        </Button>
                      </TooltipTrigger>
                      <TooltipContent>
                        <p>API Keys 会加密存储，不会明文显示</p>
                      </TooltipContent>
                    </Tooltip>
                  </TooltipProvider>
                </div>
                {configs
                  .filter(c => c.category === 'api_keys')
                  .map((config) => (
                    <div key={config.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-start p-4 rounded-lg border bg-card">
                      <div className="md:col-span-1">
                        <Label className="font-medium">{config.name}</Label>
                        <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
                      </div>
                      <div className="md:col-span-2 flex gap-2">
                        <Input
                          type="password"
                          defaultValue={config.value}
                          placeholder={`输入 ${config.name}`}
                          className="flex-1 font-mono text-sm"
                          onBlur={(e) => {
                            if (e.target.value !== config.value && e.target.value !== '') {
                              updateConfig(config, e.target.value);
                            }
                          }}
                        />
                        <Badge 
                          variant={config.is_active ? 'default' : 'secondary'}
                          className="shrink-0"
                        >
                          {config.is_active ? '已配置' : '未配置'}
                        </Badge>
                      </div>
                    </div>
                  ))}
              </div>

              {/* 默认模型 */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <Bot className="h-4 w-4" />
                  默认模型
                </h3>
                <div className="bg-muted/50 rounded-lg p-4">
                  <p className="text-sm text-muted-foreground mb-4">
                    为不同功能设置默认使用的 AI 模型。用户可以在使用时手动切换其他模型。
                  </p>
                  <div className="space-y-4">
                    {configs
                      .filter(c => c.category === 'defaults' && c.key.startsWith('default_model'))
                      .map((config) => {
                        return (
                          <div key={config.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                            <div className="md:col-span-1">
                              <Label className="font-medium">{config.name}</Label>
                              <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
                            </div>
                            <div className="md:col-span-2 flex items-center gap-2">
                              <Select
                                defaultValue={config.value}
                                onValueChange={(value) => updateConfig(config, value)}
                              >
                                <SelectTrigger className="flex-1">
                                  <SelectValue />
                                </SelectTrigger>
                                <SelectContent>
                                  {models
                                    .filter(m => m.is_enabled)
                                    .map((m) => (
                                      <SelectItem key={m.model_id} value={m.model_id}>
                                        <div className="flex items-center gap-2">
                                          <span>{m.name}</span>
                                          <Badge variant="outline" className={cn("text-xs", providerColors[m.provider])}>
                                            {m.provider}
                                          </Badge>
                                        </div>
                                      </SelectItem>
                                    ))}
                                  {models.filter(m => m.is_enabled).length === 0 && (
                                    <SelectItem value="" disabled>
                                      请先启用模型
                                    </SelectItem>
                                  )}
                                </SelectContent>
                              </Select>
                              {/* 快捷跳转按钮 */}
                              <TooltipProvider>
                                <Tooltip>
                                  <TooltipTrigger asChild>
                                    <Button 
                                      variant="ghost" 
                                      size="icon"
                                      onClick={() => setActiveTab('models')}
                                    >
                                      <ExternalLink className="h-4 w-4" />
                                    </Button>
                                  </TooltipTrigger>
                                  <TooltipContent>
                                    <p>去模型配置页面启用更多模型</p>
                                  </TooltipContent>
                                </Tooltip>
                              </TooltipProvider>
                            </div>
                          </div>
                        );
                      })}
                  </div>
                </div>
                
                {/* 快速跳转按钮 */}
                <div className="flex items-center gap-2">
                  <Button 
                    variant="outline" 
                    size="sm"
                    onClick={() => setActiveTab('models')}
                    className="flex items-center gap-2"
                  >
                    <Cpu className="h-4 w-4" />
                    去模型配置页面启用/禁用模型
                    <ArrowRight className="h-4 w-4" />
                  </Button>
                </div>
              </div>

              {/* 限制配置 */}
              <div className="space-y-4">
                <h3 className="font-semibold flex items-center gap-2">
                  <DollarSign className="h-4 w-4" />
                  限制配置
                </h3>
                {configs
                  .filter(c => c.category === 'limits')
                  .map((config) => (
                    <div key={config.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center">
                      <div className="md:col-span-1">
                        <Label className="font-medium">{config.name}</Label>
                        <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
                      </div>
                      <div className="md:col-span-2">
                        <Input
                          type="text"
                          defaultValue={config.value}
                          onBlur={(e) => {
                            if (e.target.value !== config.value) {
                              updateConfig(config, e.target.value);
                            }
                          }}
                        />
                      </div>
                    </div>
                  ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 用量统计 */}
        <TabsContent value="usage">
          <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-6">
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">今日请求数</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">今日 Token 数</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">今日成本</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-2xl font-bold">-</div>
                <p className="text-sm text-muted-foreground">平均响应时间</p>
              </CardContent>
            </Card>
          </div>

          <Card>
            <CardHeader>
              <CardTitle>用量趋势</CardTitle>
              <CardDescription>开发中...</CardDescription>
            </CardHeader>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 快速配置向导弹窗 */}
      <Dialog open={showQuickStart} onOpenChange={setShowQuickStart}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>AI 配置向导</DialogTitle>
            <DialogDescription>
              按步骤完成配置，快速启用 AI 功能
            </DialogDescription>
          </DialogHeader>
          
          <div className="mt-4">
            {/* 步骤指示器 */}
            <div className="flex items-center justify-between mb-6">
              {CONFIG_STEPS.map((step, index) => {
                const Icon = step.icon;
                const isCompleted = step.check(configs, models);
                const isCurrent = index === currentStep;
                
                return (
                  <div key={step.id} className="flex items-center">
                    <div 
                      onClick={() => setCurrentStep(index)}
                      className={cn(
                        "flex flex-col items-center cursor-pointer transition-colors",
                        isCurrent ? "text-primary" : isCompleted ? "text-green-600" : "text-muted-foreground"
                      )}
                    >
                      <div className={cn(
                        "w-10 h-10 rounded-full flex items-center justify-center border-2 transition-colors",
                        isCurrent 
                          ? "border-primary bg-primary text-primary-foreground" 
                          : isCompleted 
                            ? "border-green-600 bg-green-600 text-white"
                            : "border-muted-foreground"
                      )}>
                        {isCompleted ? <Check className="h-5 w-5" /> : <Icon className="h-5 w-5" />}
                      </div>
                      <span className="text-xs mt-1 font-medium">{step.title}</span>
                    </div>
                    {index < CONFIG_STEPS.length - 1 && (
                      <div className={cn(
                        "w-16 h-0.5 mx-2",
                        isCompleted ? "bg-green-600" : "bg-gray-200"
                      )} />
                    )}
                  </div>
                );
              })}
            </div>

            {/* 步骤内容 */}
            <div className="border rounded-lg p-6">
              {currentStep === 0 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">配置 API Keys</h3>
                  <p className="text-muted-foreground">
                    添加至少一个 AI 提供商的 API Key。建议优先配置 DeepSeek（中文场景）或 OpenAI（通用场景）。
                  </p>
                  <div className="space-y-3">
                    {configs
                      .filter(c => c.category === 'api_keys')
                      .map((config) => (
                        <div key={config.id} className="flex items-center gap-3">
                          <Input
                            type="password"
                            defaultValue={config.value}
                            placeholder={`输入 ${config.name}`}
                            className="flex-1"
                            onBlur={(e) => {
                              if (e.target.value !== config.value && e.target.value !== '') {
                                updateConfig(config, e.target.value);
                              }
                            }}
                          />
                          <Badge variant={config.is_active ? 'default' : 'secondary'}>
                            {config.is_active ? '已配置' : '未配置'}
                          </Badge>
                        </div>
                      ))}
                  </div>
                  <div className="bg-muted rounded-lg p-3 text-sm">
                    <p className="font-medium">获取 API Key：</p>
                    <ul className="mt-1 space-y-1 text-muted-foreground">
                      <li>• DeepSeek: https://platform.deepseek.com/api_keys</li>
                      <li>• OpenAI: https://platform.openai.com/api-keys</li>
                      <li>• Gemini: https://makersuite.google.com/app/apikey</li>
                    </ul>
                  </div>
                </div>
              )}

              {currentStep === 1 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">启用模型</h3>
                  <p className="text-muted-foreground">
                    启用你想要使用的 AI 模型。建议至少启用 2-3 个模型以提供用户选择。
                  </p>
                  <div className="grid grid-cols-2 gap-3 max-h-64 overflow-y-auto">
                    {models.map((model) => (
                      <div 
                        key={model.id} 
                        className={cn(
                          "flex items-center justify-between p-3 rounded-lg border cursor-pointer transition-colors",
                          model.is_enabled 
                            ? "border-primary bg-primary/5" 
                            : "border-gray-200 hover:border-gray-300"
                        )}
                        onClick={() => toggleModel(model)}
                      >
                        <div>
                          <div className="font-medium text-sm">{model.name}</div>
                          <div className="text-xs text-muted-foreground">${model.cost_per_1k_input}/1K tokens</div>
                        </div>
                        <Switch checked={model.is_enabled} />
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {currentStep === 2 && (
                <div className="space-y-4">
                  <h3 className="font-semibold text-lg">设置默认模型</h3>
                  <p className="text-muted-foreground">
                    为各功能设置默认使用的 AI 模型。用户可以在使用时手动切换。
                  </p>
                  <div className="space-y-3">
                    {configs
                      .filter(c => c.category === 'defaults' && c.key.startsWith('default_model'))
                      .map((config) => (
                        <div key={config.id} className="flex items-center justify-between">
                          <Label className="flex-1">{config.name}</Label>
                          <Select
                            defaultValue={config.value}
                            onValueChange={(value) => updateConfig(config, value)}
                          >
                            <SelectTrigger className="w-48">
                              <SelectValue />
                            </SelectTrigger>
                            <SelectContent>
                              {models
                                .filter(m => m.is_enabled)
                                .map((m) => (
                                  <SelectItem key={m.model_id} value={m.model_id}>
                                    {m.name}
                                  </SelectItem>
                                ))}
                            </SelectContent>
                          </Select>
                        </div>
                      ))}
                  </div>
                  <div className="bg-green-50 border border-green-200 rounded-lg p-3">
                    <div className="flex items-center gap-2 text-green-800">
                      <Check className="h-4 w-4" />
                      <span className="font-medium">推荐配置</span>
                    </div>
                    <p className="text-sm text-green-700 mt-1">
                      中文场景推荐使用 DeepSeek，英文场景推荐 GPT-4o Mini，追求速度可使用 Gemini Flash。
                    </p>
                  </div>
                </div>
              )}
            </div>
          </div>

          <DialogFooter className="mt-6">
            <div className="flex justify-between w-full">
              <Button
                variant="outline"
                onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
                disabled={currentStep === 0}
              >
                上一步
              </Button>
              <div className="flex gap-2">
                <Button variant="outline" onClick={() => setShowQuickStart(false)}>
                  稍后完成
                </Button>
                {currentStep < CONFIG_STEPS.length - 1 ? (
                  <Button onClick={() => setCurrentStep(currentStep + 1)}>
                    下一步
                  </Button>
                ) : (
                  <Button onClick={() => setShowQuickStart(false)}>
                    完成
                  </Button>
                )}
              </div>
            </div>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
