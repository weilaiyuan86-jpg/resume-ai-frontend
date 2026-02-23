/**
 * Admin AI 配置面板组件
 * 从 Admin.tsx 中抽离的 AI 管理功能
 */

import { useState, useEffect } from 'react';
import {
  Key,
  Cpu,
  Settings,
  BarChart3,
  Check,
  ArrowRight,
  History,
  Lightbulb,
  Brain,
  Sparkles,
  Save,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { Label } from '@/components/ui/label';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { cn } from '@/lib/utils';

// 类型定义
interface AIModel {
  id: string;
  model_id: string;
  provider: 'openai' | 'deepseek' | 'gemini' | 'anthropic';
  name: string;
  description: string;
  is_enabled: boolean;
  is_available: boolean;
  priority: number;
  cost_per_1k_input: number;
  cost_per_1k_output: number;
  supports_json: boolean;
  supports_stream: boolean;
  max_tokens: number;
}

interface AIConfig {
  id: string;
  key: string;
  name: string;
  category: string;
  value: string;
  description: string;
  is_sensitive: boolean;
  is_active: boolean;
}

interface AIPrompt {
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

// 配置步骤
const CONFIG_STEPS = [
  {
    id: 'api_keys',
    title: '配置 API Keys',
    description: '添加至少一个 AI 提供商的 API Key',
    icon: Key,
    check: (configs: AIConfig[]) => {
      const apiKeys = configs.filter(c => c.category === 'api_keys');
      return apiKeys.some(c => c.is_active && c.value && c.value !== '********');
    },
  },
  {
    id: 'enable_models',
    title: '启用模型',
    description: '启用你想要使用的 AI 模型',
    icon: Cpu,
    check: (configs: AIConfig[], models: AIModel[]) => {
      return models.some(m => m.is_enabled);
    },
  },
  {
    id: 'set_defaults',
    title: '设置默认模型',
    description: '为各功能配置默认使用的模型',
    icon: Settings,
    check: (configs: AIConfig[]) => {
      const defaults = configs.filter(c => c.category === 'defaults' && c.key.startsWith('default_model'));
      return defaults.every(c => c.value && c.value !== '');
    },
  },
];

// 提供商颜色
const providerColors: Record<string, string> = {
  openai: 'bg-green-100 text-green-700 border-green-200',
  deepseek: 'bg-blue-100 text-blue-700 border-blue-200',
  gemini: 'bg-purple-100 text-purple-700 border-purple-200',
  anthropic: 'bg-orange-100 text-orange-700 border-orange-200',
};

export default function AdminAIPanel() {
  const [activeTab, setActiveTab] = useState('overview');
  const [prompts, setPrompts] = useState<AIPrompt[]>([]);
  const [models, setModels] = useState<AIModel[]>([]);
  const [configs, setConfigs] = useState<AIConfig[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedPrompt, setSelectedPrompt] = useState<AIPrompt | null>(null);
  const [editContentZh, setEditContentZh] = useState('');
  const [editContentEn, setEditContentEn] = useState('');
  const [changeNote, setChangeNote] = useState('');
  const [saving, setSaving] = useState(false);
  const [interviewQuestions, setInterviewQuestions] = useState<
    Array<{
      id: string;
      question: string;
      questionEn?: string | null;
      category: string;
      difficulty: string;
      tags?: string[];
    }>
  >([]);
  const [questionsLoading, setQuestionsLoading] = useState(false);
  const [questionsError, setQuestionsError] = useState<string | null>(null);
  const [questionJobTitle, setQuestionJobTitle] = useState('');
  const [questionJobDescription, setQuestionJobDescription] = useState('');
  const [questionCompany, setQuestionCompany] = useState('');
  const [questionType, setQuestionType] = useState('behavioral');
  const [questionDifficulty, setQuestionDifficulty] = useState('medium');
  const [questionLanguage, setQuestionLanguage] = useState<'zh' | 'en'>('zh');
  const [questionCount, setQuestionCount] = useState(3);
  const [generatingQuestions, setGeneratingQuestions] = useState(false);
  const [questionSets, setQuestionSets] = useState<
    Array<{
      id: string;
      name: string;
      jobTitle?: string | null;
      company?: string | null;
      description?: string | null;
      isActive: boolean;
      questionsCount: number;
    }>
  >([]);
  const [selectedSetQuestionIds, setSelectedSetQuestionIds] = useState<string[]>([]);
  const [newSetName, setNewSetName] = useState('');
  const [newSetJobTitle, setNewSetJobTitle] = useState('');
  const [newSetCompany, setNewSetCompany] = useState('');
  const [newSetDescription, setNewSetDescription] = useState('');
  const [creatingSet, setCreatingSet] = useState(false);

  // 加载数据
  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [promptsRes, modelsRes, configsRes, questionsRes, setsRes] = await Promise.all([
        fetch('/api/admin/ai/prompts'),
        fetch('/api/admin/ai/models'),
        fetch('/api/admin/ai/configs'),
        fetch('/api/interview/questions?limit=200'),
        fetch('/api/interview/question-sets'),
      ]);

      const [promptsData, modelsData, configsData, questionsData, setsData] = await Promise.all([
        promptsRes.json(),
        modelsRes.json(),
        configsRes.json(),
        questionsRes.json(),
        setsRes.json(),
      ]);

      if (promptsData.success) setPrompts(promptsData.data);
      if (modelsData.success) setModels(modelsData.data);
      if (configsData.success) setConfigs(configsData.data);
      if (questionsData.success) {
        setInterviewQuestions(
          questionsData.data.map(
            (q: {
              id: string;
              question: string;
              questionEn?: string | null;
              category: string;
              difficulty: string;
              tags?: string[];
            }) => ({
              id: q.id,
              question: q.question,
              questionEn: q.questionEn,
              category: q.category,
              difficulty: q.difficulty,
              tags: q.tags || [],
            }),
          ),
        );
      }
      if (setsData.success) {
        setQuestionSets(setsData.data);
      }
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

  // 保存提示词
  const savePrompt = async () => {
    if (!selectedPrompt || !changeNote) return;
    
    setSaving(true);
    try {
      const response = await fetch(
        `/api/admin/ai/prompts/${selectedPrompt.id}`,
        {
          method: 'PUT',
          headers: { 'Content-Type': 'application/json' },
          body: JSON.stringify({
            content_zh: editContentZh,
            content_en: editContentEn || undefined,
            change_note: changeNote,
          }),
        }
      );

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
  };

  // 切换模型启用状态
  const toggleModel = async (model: AIModel) => {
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
  const updateConfig = async (config: AIConfig, newValue: string) => {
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

  const reloadInterviewQuestions = async () => {
    setQuestionsLoading(true);
    setQuestionsError(null);
    try {
      const res = await fetch('/api/interview/questions?limit=200');
      const data = await res.json();
      if (data.success) {
        setInterviewQuestions(
          data.data.map(
            (q: {
              id: string;
              question: string;
              questionEn?: string | null;
              category: string;
              difficulty: string;
              tags?: string[];
            }) => ({
              id: q.id,
              question: q.question,
              questionEn: q.questionEn,
              category: q.category,
              difficulty: q.difficulty,
              tags: q.tags || [],
            }),
          ),
        );
      }
    } catch (error) {
      console.error('Failed to reload interview questions:', error);
      setQuestionsError('题库加载失败，请稍后重试');
    } finally {
      setQuestionsLoading(false);
    }
  };

  const generateInterviewQuestions = async () => {
    if (!questionJobTitle.trim()) {
      alert('请先填写职位名称');
      return;
    }
    setGeneratingQuestions(true);
    try {
      const res = await fetch('/api/interview/questions/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          jobTitle: questionJobTitle.trim(),
          jobDescription: questionJobDescription.trim() || undefined,
          companyName: questionCompany.trim() || undefined,
          questionType,
          difficulty: questionDifficulty,
          language: questionLanguage,
          count: questionCount,
        }),
      });
      const data = await res.json();
      if (data.success && data.data?.questions) {
        const created = data.data.questions.map(
          (q: {
            id: string;
            question_zh?: string;
            question_en?: string;
            category: string;
            difficulty: string;
            tags?: string[];
          }) => ({
            id: q.id,
            question: q.question_zh || q.question_en || '',
            questionEn: q.question_en || null,
            category: q.category,
            difficulty: q.difficulty,
            tags: q.tags || [],
          }),
        );
        setInterviewQuestions((prev) => [...created, ...prev]);
        alert('已生成并保存新的面试题');
      } else {
        alert(data.error || '生成面试题失败');
      }
    } catch (error) {
      console.error('Failed to generate interview questions:', error);
      alert('生成面试题失败');
    } finally {
      setGeneratingQuestions(false);
    }
  };

  const toggleQuestionInSet = (id: string) => {
    setSelectedSetQuestionIds((prev) =>
      prev.includes(id) ? prev.filter((x) => x !== id) : [...prev, id],
    );
  };

  const createQuestionSet = async () => {
    if (!newSetName.trim()) {
      alert('请先填写题单名称');
      return;
    }
    if (selectedSetQuestionIds.length === 0) {
      alert('请至少勾选一个面试题');
      return;
    }

    setCreatingSet(true);
    try {
      const res = await fetch('/api/interview/question-sets', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          name: newSetName.trim(),
          jobTitle: newSetJobTitle.trim() || undefined,
          company: newSetCompany.trim() || undefined,
          description: newSetDescription.trim() || undefined,
          questionIds: selectedSetQuestionIds,
        }),
      });
      const data = await res.json();
      if (data.success) {
        setQuestionSets((prev) => [data.data, ...prev]);
        setNewSetName('');
        setNewSetJobTitle('');
        setNewSetCompany('');
        setNewSetDescription('');
        setSelectedSetQuestionIds([]);
        alert('题单已创建');
      } else {
        alert(data.error || '创建题单失败');
      }
    } catch (error) {
      console.error('Failed to create interview question set:', error);
      alert('创建题单失败');
    } finally {
      setCreatingSet(false);
    }
  };

  // 分类标签
  const categoryLabels: Record<string, string> = {
    resume: '简历',
    interview: '面试',
    content: '内容',
    chat: '聊天',
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center min-h-[400px]">
        <div className="animate-pulse text-muted-foreground">加载中...</div>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 配置进度概览 */}
      <Card>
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
            <div className="text-right">
              <div className="text-2xl font-bold">{progress.percentage}%</div>
              <div className="text-xs text-muted-foreground">配置进度</div>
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
                  onClick={() => !isCompleted && setActiveTab(step.id === 'api_keys' ? 'providers' : step.id === 'enable_models' ? 'models' : 'defaults')}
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
                  {!isCompleted && <ArrowRight className="h-4 w-4 text-amber-600 shrink-0" />}
                </div>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 标签页 */}
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="overview" className="flex items-center gap-2">
            <BarChart3 className="h-4 w-4" />
            概览
          </TabsTrigger>
          <TabsTrigger value="providers" className="flex items-center gap-2">
            <Key className="h-4 w-4" />
            API Keys
          </TabsTrigger>
          <TabsTrigger value="models" className="flex items-center gap-2">
            <Cpu className="h-4 w-4" />
            模型配置
          </TabsTrigger>
          <TabsTrigger value="defaults" className="flex items-center gap-2">
            <Settings className="h-4 w-4" />
            默认模型
          </TabsTrigger>
          <TabsTrigger value="questions" className="flex items-center gap-2">
            <Brain className="h-4 w-4" />
            面试题库
          </TabsTrigger>
          <TabsTrigger value="prompts" className="flex items-center gap-2">
            <Sparkles className="h-4 w-4" />
            提示词
          </TabsTrigger>
        </TabsList>

        {/* 概览 */}
        <TabsContent value="overview">
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">
                  {models.filter(m => m.is_enabled).length}
                </div>
                <p className="text-sm text-muted-foreground">已启用模型</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">
                  {configs.filter(c => c.category === 'api_keys' && c.is_active).length}
                </div>
                <p className="text-sm text-muted-foreground">已配置 API Keys</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">
                  {prompts.reduce((sum, p) => sum + p.version, 0)}
                </div>
                <p className="text-sm text-muted-foreground">提示词版本</p>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-3xl font-bold">{progress.percentage}%</div>
                <p className="text-sm text-muted-foreground">配置完成度</p>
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
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('providers')}
                >
                  <Key className="h-6 w-6" />
                  <span>配置 Keys</span>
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
                  <Sparkles className="h-6 w-6" />
                  <span>编辑提示词</span>
                </Button>
                <Button 
                  variant="outline" 
                  className="h-auto py-4 flex flex-col items-center gap-2"
                  onClick={() => setActiveTab('defaults')}
                >
                  <Settings className="h-6 w-6" />
                  <span>默认模型</span>
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* API Keys */}
        <TabsContent value="providers">
          <Card>
            <CardHeader>
              <CardTitle>AI 提供商配置</CardTitle>
              <CardDescription>配置各 AI 提供商的 API Keys</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {configs
                .filter(c => c.category === 'api_keys')
                .map((config) => (
                  <div key={config.id} className="p-4 rounded-lg border bg-card">
                    <div className="flex items-center justify-between mb-4">
                      <div>
                        <h4 className="font-semibold">{config.name}</h4>
                        <p className="text-sm text-muted-foreground">{config.description}</p>
                      </div>
                      <Badge variant={config.is_active ? 'default' : 'secondary'}>
                        {config.is_active ? '已配置' : '未配置'}
                      </Badge>
                    </div>
                    <div className="flex gap-2">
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
                    </div>
                  </div>
                ))}
              
              <div className="bg-muted rounded-lg p-4 text-sm">
                <p className="font-medium">获取 API Key：</p>
                <ul className="mt-2 space-y-1 text-muted-foreground">
                  <li>• DeepSeek: https://platform.deepseek.com/api_keys</li>
                  <li>• OpenAI: https://platform.openai.com/api-keys</li>
                  <li>• Gemini: https://makersuite.google.com/app/apikey</li>
                  <li>• Anthropic: https://console.anthropic.com/settings/keys</li>
                </ul>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 模型配置 */}
        <TabsContent value="models">
          <Card>
            <CardHeader>
              <CardTitle>模型管理</CardTitle>
              <CardDescription>启用或禁用 AI 模型</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {models.map((model) => (
                  <Card 
                    key={model.id} 
                    className={cn(
                      "border-2 transition-all cursor-pointer",
                      model.is_enabled ? "border-primary/20" : "border-gray-200 opacity-60"
                    )}
                    onClick={() => toggleModel(model)}
                  >
                    <CardContent className="pt-6">
                      <div className="flex items-start justify-between">
                        <div className="flex-1 min-w-0">
                          <h4 className="font-semibold truncate">{model.name}</h4>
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
                      <div className="mt-4 space-y-1 text-sm">
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">输入</span>
                          <span className="font-mono">${model.cost_per_1k_input}/1K</span>
                        </div>
                        <div className="flex justify-between">
                          <span className="text-muted-foreground">输出</span>
                          <span className="font-mono">${model.cost_per_1k_output}/1K</span>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 默认模型 */}
        <TabsContent value="defaults">
          <Card>
            <CardHeader>
              <CardTitle>默认模型配置</CardTitle>
              <CardDescription>为各功能设置默认使用的 AI 模型</CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              {configs
                .filter(c => c.category === 'defaults' && c.key.startsWith('default_model'))
                .map((config) => {
                  const featureName = config.name.replace('默认模型', '').trim();
                  
                  return (
                    <div key={config.id} className="grid grid-cols-1 md:grid-cols-3 gap-4 items-center p-4 rounded-lg border">
                      <div className="md:col-span-1">
                        <Label className="font-medium">{featureName}</Label>
                        <p className="text-xs text-muted-foreground mt-1">{config.description}</p>
                      </div>
                      <div className="md:col-span-2">
                        <Select
                          defaultValue={config.value}
                          onValueChange={(value) => updateConfig(config, value)}
                        >
                          <SelectTrigger>
                            <SelectValue placeholder="选择默认模型" />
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
                      </div>
                    </div>
                  );
                })}
              
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-800">
                  <Check className="h-4 w-4" />
                  <span className="font-medium">推荐配置</span>
                </div>
                <p className="text-sm text-green-700 mt-1">
                  中文场景推荐使用 DeepSeek，英文场景推荐 GPT-4o Mini，追求速度可使用 Gemini Flash。
                </p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="questions">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-2">
              <CardHeader className="flex flex-row items-center justify-between">
                <div>
                  <CardTitle>面试题库</CardTitle>
                  <CardDescription>
                    查看当前可用于 AI 模拟面试的题目列表
                  </CardDescription>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={reloadInterviewQuestions}
                  disabled={questionsLoading}
                >
                  {questionsLoading ? '刷新中...' : '刷新题库'}
                </Button>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[520px] overflow-auto">
                {questionsError && (
                  <div className="text-xs text-amber-600">
                    {questionsError}
                  </div>
                )}
                {interviewQuestions.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    暂无题目记录，请先在右侧通过 AI 生成题目。
                  </div>
                )}
                {interviewQuestions.map((q) => (
                  <div
                    key={q.id}
                    className="border rounded-lg p-3 flex flex-col gap-2"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="flex items-center gap-2">
                        <Badge variant="outline">
                          {q.category || 'General'}
                        </Badge>
                        <Badge variant="secondary">{q.difficulty}</Badge>
                      </div>
                      {q.tags && q.tags.length > 0 && (
                        <div className="flex flex-wrap gap-1">
                          {q.tags.map((tag) => (
                            <Badge
                              key={tag}
                              variant="outline"
                              className="text-xs"
                            >
                              {tag}
                            </Badge>
                          ))}
                        </div>
                      )}
                    </div>
                    <div className="space-y-1">
                      <p className="text-sm font-medium leading-snug">
                        {q.question}
                      </p>
                      {q.questionEn && (
                        <p className="text-xs text-muted-foreground leading-snug">
                          {q.questionEn}
                        </p>
                      )}
                    </div>
                    <div className="flex items-center justify-between gap-2 mt-1">
                      <div className="text-[11px] text-muted-foreground">
                        {q.tags && q.tags.length > 0 && (
                          <span>
                            {q.tags.slice(0, 3).join(' / ')}
                            {q.tags.length > 3 ? ' ...' : ''}
                          </span>
                        )}
                      </div>
                      <div className="flex items-center gap-1">
                        <Label className="text-[11px] text-muted-foreground">
                          加入当前题单
                        </Label>
                        <Switch
                          checked={selectedSetQuestionIds.includes(q.id)}
                          onCheckedChange={() => toggleQuestionInSet(q.id)}
                        />
                      </div>
                    </div>
                  </div>
                ))}
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>AI 生成新题目</CardTitle>
                <CardDescription>
                  根据职位信息自动生成中英文行为/技术面试题，并写入题库
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="space-y-2">
                  <Label>职位名称</Label>
                  <Input
                    placeholder="如：资深后端工程师 / Senior Backend Engineer"
                    value={questionJobTitle}
                    onChange={(e) => setQuestionJobTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>目标公司（可选）</Label>
                  <Input
                    placeholder="如：字节跳动 / ByteDance"
                    value={questionCompany}
                    onChange={(e) => setQuestionCompany(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>职位描述（可选）</Label>
                  <Textarea
                    rows={4}
                    placeholder="可粘贴 JD 关键内容，帮助 AI 生成更贴近场景的题目"
                    value={questionJobDescription}
                    onChange={(e) => setQuestionJobDescription(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-2">
                    <Label>问题类型</Label>
                    <Select
                      value={questionType}
                      onValueChange={setQuestionType}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择类型" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="behavioral">行为面试</SelectItem>
                        <SelectItem value="technical">技术/系统设计</SelectItem>
                        <SelectItem value="situational">情景题</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>难度</Label>
                    <Select
                      value={questionDifficulty}
                      onValueChange={setQuestionDifficulty}
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择难度" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="easy">简单</SelectItem>
                        <SelectItem value="medium">中等</SelectItem>
                        <SelectItem value="hard">困难</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 items-center">
                  <div className="space-y-2">
                    <Label>语言</Label>
                    <Select
                      value={questionLanguage}
                      onValueChange={(v) =>
                        setQuestionLanguage(v as 'zh' | 'en')
                      }
                    >
                      <SelectTrigger>
                        <SelectValue placeholder="选择语言" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="zh">中文优先</SelectItem>
                        <SelectItem value="en">英文优先</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-2">
                    <Label>生成数量</Label>
                    <Input
                      type="number"
                      min={1}
                      max={10}
                      value={String(questionCount)}
                      onChange={(e) =>
                        setQuestionCount(
                          Math.min(
                            10,
                            Math.max(1, Number(e.target.value) || 1),
                          ),
                        )
                      }
                    />
                  </div>
                </div>
                <Button
                  className="w-full flex items-center gap-2"
                  onClick={generateInterviewQuestions}
                  disabled={generatingQuestions}
                >
                  {generatingQuestions && (
                    <span className="mr-1 inline-flex h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  )}
                  生成并写入题库
                </Button>
                <p className="text-xs text-muted-foreground">
                  模型将优先使用「面试问题生成」提示词和
                  default_model_interview 配置。生成的题目会自动保存在统一题库中，用于中英文 AI
                  模拟面试。
                </p>
              </CardContent>
            </Card>
          </div>
          <div className="mt-6 grid grid-cols-1 lg:grid-cols-3 gap-6">
            <Card className="lg:col-span-1">
              <CardHeader>
                <CardTitle>按职位/公司创建题单</CardTitle>
                <CardDescription>
                  勾选左侧题目后，在此保存为题单，前台可以按题单出题
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-3">
                <div className="space-y-2">
                  <Label>题单名称</Label>
                  <Input
                    placeholder="如：字节跳动-后端工程师-通用面试题"
                    value={newSetName}
                    onChange={(e) => setNewSetName(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>职位名称（可选）</Label>
                  <Input
                    placeholder="如：后端工程师 / Backend Engineer"
                    value={newSetJobTitle}
                    onChange={(e) => setNewSetJobTitle(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>目标公司（可选）</Label>
                  <Input
                    placeholder="如：阿里巴巴 / Alibaba"
                    value={newSetCompany}
                    onChange={(e) => setNewSetCompany(e.target.value)}
                  />
                </div>
                <div className="space-y-2">
                  <Label>题单说明（可选）</Label>
                  <Textarea
                    rows={3}
                    placeholder="简要说明这个题单的适用场景，例如：P6 后端通用行为+技术面"
                    value={newSetDescription}
                    onChange={(e) => setNewSetDescription(e.target.value)}
                  />
                </div>
                <div className="text-xs text-muted-foreground">
                  当前勾选题目数量：{selectedSetQuestionIds.length}
                </div>
                <Button
                  className="w-full flex items-center gap-2"
                  onClick={createQuestionSet}
                  disabled={creatingSet}
                >
                  {creatingSet && (
                    <span className="mr-1 inline-flex h-4 w-4 animate-spin rounded-full border-2 border-primary border-t-transparent" />
                  )}
                  保存为题单
                </Button>
              </CardContent>
            </Card>

            <Card className="lg:col-span-2">
              <CardHeader>
                <CardTitle>已有题单</CardTitle>
                <CardDescription>
                  按职位/公司查看已配置的题单，前台可按题单出题
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-2 max-h-[260px] overflow-auto">
                {questionSets.length === 0 && (
                  <div className="text-sm text-muted-foreground">
                    暂无题单，请先在左侧勾选题目并创建题单。
                  </div>
                )}
                {questionSets.map((set) => (
                  <div
                    key={set.id}
                    className="border rounded-lg p-3 flex flex-col gap-1"
                  >
                    <div className="flex items-center justify-between gap-2">
                      <div className="font-medium text-sm truncate">
                        {set.name}
                      </div>
                      <Badge variant={set.isActive ? 'default' : 'secondary'}>
                        {set.questionsCount} 题
                      </Badge>
                    </div>
                    <div className="text-[11px] text-muted-foreground">
                      {[set.company, set.jobTitle]
                        .filter(Boolean)
                        .join(' / ') || '通用题单'}
                    </div>
                    {set.description && (
                      <div className="text-[11px] text-muted-foreground line-clamp-2">
                        {set.description}
                      </div>
                    )}
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </TabsContent>

        {/* 提示词管理 */}
        <TabsContent value="prompts">
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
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
                                  {prompt.recommended_models.join(', ')}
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
                                {prompt.recommended_models.join(', ')}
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
      </Tabs>
    </div>
  );
}
