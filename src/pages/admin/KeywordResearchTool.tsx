/**
 * 关键词研究工具页面
 * Keyword Research Tool Page
 * 
 * 集成关键词研究、长尾词生成、竞争分析于一体
 */

import React, { useState, useCallback, useEffect } from 'react';
import { useKeywords, type Keyword } from '@/hooks/useKeywords';
import { adminApi } from '@/lib/api';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Separator } from '@/components/ui/separator';
import { ScrollArea } from '@/components/ui/scroll-area';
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
import { toast } from 'sonner';
import {
  Search,
  Loader2,
  TrendingUp,
  BarChart3,
  Check,
  Plus,
  Lightbulb,
  AlertCircle,
  Sparkles,
  Copy,
  Download,
  Key,
  Settings,
  FolderPlus,
  FileText,
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { useNavigate } from 'react-router-dom';

interface KeywordGroupSummary {
  id: string;
  name: string;
  description?: string | null;
  keyword_count?: number;
}

export function KeywordResearchTool() {
  const navigate = useNavigate();
  const [seedKeyword, setSeedKeyword] = useState('');
  const [activeTab, setActiveTab] = useState('keywords');
  const [copied, setCopied] = useState<string | null>(null);
  const [groups, setGroups] = useState<KeywordGroupSummary[]>([]);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');
  const [groupDialogOpen, setGroupDialogOpen] = useState(false);
  const [groupName, setGroupName] = useState('');
  const [groupDescription, setGroupDescription] = useState('');
  const [groupLoading, setGroupLoading] = useState(false);
  
  const {
    keywords,
    longTailKeywords,
    analysis,
    loading,
    error,
    stats,
    recommendedKeywords,
    fullResearch,
    clear,
  } = useKeywords({ language: 'zh' });

  const loadGroups = useCallback(async () => {
    try {
      setGroupLoading(true);
      const data = await adminApi.getKeywordGroups();
      setGroups(Array.isArray(data) ? (data as KeywordGroupSummary[]) : []);
    } catch (error) {
      const message = error instanceof Error ? error.message : '请稍后重试';
      toast('加载关键词分组失败', {
        description: message,
      });
    } finally {
      setGroupLoading(false);
    }
  }, []);

  useEffect(() => {
    loadGroups();
  }, [loadGroups]);

  // 执行关键词研究
  const handleResearch = useCallback(async () => {
    if (!seedKeyword.trim()) {
      toast('请输入关键词', {
        description: '请输入一个核心关键词开始研究',
      });
      return;
    }
    
    const result = await fullResearch(seedKeyword);
    
    if (result.success) {
      toast('研究完成', {
        description: `发现 ${result.keywords?.length || 0} 个关键词，${result.longTailKeywords?.length || 0} 个长尾词`,
      });
      setActiveTab('keywords');
    } else {
      toast('研究失败', {
        description: result.error || '请稍后重试',
      });
    }
  }, [seedKeyword, fullResearch]);

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'keywords') return;
      if (keywords.length > 0 && seedKeyword.trim()) {
        handleResearch();
      } else {
        loadGroups();
      }
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [seedKeyword, keywords, handleResearch, loadGroups]);

  // 复制到剪贴板
  const copyToClipboard = (text: string, label: string) => {
    navigator.clipboard.writeText(text);
    setCopied(label);
    setTimeout(() => setCopied(null), 2000);
    toast('已复制', {
      description: `${label} 已复制到剪贴板`,
    });
  };

  const copyContentPrompt = () => {
    if (keywords.length === 0) {
      toast('暂无可用关键词', {
        description: '请先完成一次关键词研究',
      });
      return;
    }
    const topKeywords = [...keywords]
      .sort((a, b) => (b.search_volume || 0) - (a.search_volume || 0))
      .slice(0, 15)
      .map((k) => k.keyword)
      .join('、');
    const text = `请基于以下核心 SEO 关键词撰写一篇结构清晰、适合发布到博客的长文内容，包含标题、小节结构和摘要，重点照顾中文读者的实际搜索意图。\n\n主题核心词：「${seedKeyword || keywords[0].keyword}」\n推荐关键词列表：${topKeywords}\n\n要求：\n1. 标题具备吸引力并自然包含核心词\n2. 小节标题中尽量覆盖更多长尾关键词\n3. 兼顾信息型和转化型意图，适当加入行动号召\n4. 保持自然语言表达，避免堆砌关键词。`;
    copyToClipboard(text, '内容创作提示');
  };

  const handleCreateGroup = async () => {
    if (!groupName.trim()) {
      toast('请输入分组名称');
      return;
    }
    try {
      setGroupLoading(true);
      const group = (await adminApi.saveKeywordGroup({
        name: groupName.trim(),
        description: groupDescription.trim() || undefined,
        target_language: 'zh',
        target_country: 'us',
      })) as { id?: string | number; name?: string };
      toast('分组已保存', {
        description: `已创建分组「${group.name}」`,
      });
      setGroupDialogOpen(false);
      setGroupName('');
      setGroupDescription('');
      await loadGroups();
      if (!selectedGroupId && group.id) {
        setSelectedGroupId(String(group.id));
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : '请稍后重试';
      toast('保存分组失败', {
        description: message,
      });
    } finally {
      setGroupLoading(false);
    }
  };

  const handleAddToGroup = async (kw: Keyword) => {
    if (!selectedGroupId) {
      toast('请选择目标分组', {
        description: '请先在上方选择一个关键词分组',
      });
      return;
    }
    if (!kw.id) {
      toast('无法加入分组', {
        description: '当前关键词缺少 ID，请先通过搜索或再次研究后重试',
      });
      return;
    }
    try {
      await adminApi.addKeywordToGroup(selectedGroupId, { keywordId: String(kw.id) });
      toast('已加入分组', {
        description: `关键词「${kw.keyword}」已加入分组`,
      });
      await loadGroups();
    } catch (error) {
      const message = error instanceof Error ? error.message : '请稍后重试';
      toast('加入分组失败', {
        description: message,
      });
    }
  };

  const copyKeywordContentIdea = (kw: Keyword) => {
    const text = `请以「${kw.keyword}」为核心关键词，撰写一篇适合博客发布的 SEO 文章草稿，面向正在搜索相关信息的求职者。文章需要：\n\n1. 给出一个吸引点击的主标题\n2. 设计 4-6 个逻辑清晰的小节，对问题进行拆解\n3. 在正文中自然多次出现该关键词及其变体，但不要刻意堆砌\n4. 结合中文用户常见痛点，给出可执行的建议和示例。\n\n如果合适，可以适当串联与之相关的其他关键词。`;
    copyToClipboard(text, `围绕「${kw.keyword}」的内容提示`);
  };

  // 导出关键词
  const exportKeywords = () => {
    const data = {
      seedKeyword,
      keywords,
      longTailKeywords,
      analysis,
      exportedAt: new Date().toISOString(),
    };
    
    const blob = new Blob([JSON.stringify(data, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `keyword-research-${seedKeyword}-${Date.now()}.json`;
    a.click();
    URL.revokeObjectURL(url);
    
    toast('导出成功', {
      description: '关键词数据已导出为 JSON 文件',
    });
  };

  // 获取搜索量颜色
  const getVolumeColor = (volume?: number) => {
    if (!volume) return 'text-gray-400';
    if (volume >= 10000) return 'text-green-600';
    if (volume >= 1000) return 'text-blue-600';
    return 'text-gray-600';
  };

  // 获取竞争度颜色
  const getCompetitionColor = (competition?: number) => {
    if (competition === undefined) return 'bg-gray-200';
    if (competition < 0.3) return 'bg-green-500';
    if (competition < 0.6) return 'bg-yellow-500';
    return 'bg-red-500';
  };

  // 获取意图标签
  const getIntentLabel = (intent?: string) => {
    const labels: Record<
      string,
      { text: string; variant: 'default' | 'secondary' | 'outline' }
    > = {
      informational: { text: '信息', variant: 'secondary' },
      transactional: { text: '交易', variant: 'default' },
      navigational: { text: '导航', variant: 'outline' },
    };
    return labels[intent || ''] || { text: '未知', variant: 'secondary' };
  };

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Search className="h-6 w-6" />
            关键词研究工具
          </h2>
          <p className="text-muted-foreground mt-1">
            发现高价值关键词，分析竞争度，优化 SEO 策略
          </p>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            onClick={() => navigate('/admin/ai')}
          >
            <Key className="h-4 w-4 mr-2" />
            API 配置
          </Button>
          <Button
            variant="outline"
            onClick={() => navigate('/admin/keywords/settings')}
          >
            <Settings className="h-4 w-4 mr-2" />
            高级设置
          </Button>
        </div>
      </div>

      {/* 搜索区域 */}
      <Card>
        <CardContent className="pt-6">
          <div className="flex gap-4">
            <div className="flex-1">
              <Input
                placeholder="输入核心关键词，例如：简历优化、面试技巧..."
                value={seedKeyword}
                onChange={(e) => setSeedKeyword(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
                className="h-12 text-lg"
              />
            </div>
            <Button 
              onClick={handleResearch}
              disabled={loading || !seedKeyword.trim()}
              size="lg"
              className="px-8"
            >
              {loading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  研究中...
                </>
              ) : (
                <>
                  <Search className="h-4 w-4 mr-2" />
                  开始研究
                </>
              )}
            </Button>
            {keywords.length > 0 && (
              <Button 
                variant="outline" 
                size="lg"
                onClick={clear}
              >
                清空
              </Button>
            )}
          </div>

          {/* 错误提示 */}
          {error && (
            <div className="flex items-center gap-2 text-red-600 text-sm mt-4">
              <AlertCircle className="h-4 w-4" />
              {error}
            </div>
          )}
        </CardContent>
      </Card>

      {/* 统计卡片 */}
      {stats.total > 0 && (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <Card className="bg-blue-50 border-blue-200">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-blue-600">{stats.total}</div>
              <div className="text-sm text-blue-500">总关键词</div>
            </CardContent>
          </Card>
          <Card className="bg-green-50 border-green-200">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-green-600">{stats.highVolume}</div>
              <div className="text-sm text-green-500">高搜索量</div>
            </CardContent>
          </Card>
          <Card className="bg-purple-50 border-purple-200">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-purple-600">{stats.lowCompetition}</div>
              <div className="text-sm text-purple-500">低竞争词</div>
            </CardContent>
          </Card>
          <Card className="bg-orange-50 border-orange-200">
            <CardContent className="pt-6 text-center">
              <div className="text-3xl font-bold text-orange-600">{stats.longTailCount}</div>
              <div className="text-sm text-orange-500">长尾词</div>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 结果区域 */}
      {keywords.length > 0 && (
        <Card className="flex-1">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle>研究结果</CardTitle>
              <CardDescription>基于「{seedKeyword}」的关键词分析</CardDescription>
            </div>
            <Button variant="outline" size="sm" onClick={exportKeywords}>
              <Download className="h-4 w-4 mr-2" />
              导出数据
            </Button>
          </CardHeader>
          <CardContent>
            <Tabs value={activeTab} onValueChange={setActiveTab} className="flex flex-col">
              <TabsList className="grid w-full grid-cols-3">
                <TabsTrigger value="keywords">
                  关键词 ({keywords.length})
                </TabsTrigger>
                <TabsTrigger value="longtail">
                  长尾词 ({longTailKeywords.length})
                </TabsTrigger>
                <TabsTrigger value="analysis">
                  竞争分析
                </TabsTrigger>
              </TabsList>

              {/* 关键词列表 */}
              <TabsContent value="keywords" className="mt-4">
                <div className="space-y-4">
                  {/* 推荐词 */}
                  {recommendedKeywords.length > 0 && (
                    <div className="mb-6">
                      <h4 className="text-sm font-medium text-muted-foreground mb-3 flex items-center gap-1">
                        <Sparkles className="h-4 w-4 text-yellow-500" />
                        推荐词（高搜索量 + 低竞争）
                      </h4>
                      <div className="flex flex-wrap gap-2">
                        {recommendedKeywords.map((kw) => (
                          <Badge
                            key={kw.id}
                            variant="default"
                            className="cursor-pointer hover:bg-primary/80 text-sm py-1 px-3"
                            onClick={() => copyToClipboard(kw.keyword, '推荐词')}
                          >
                            {kw.keyword}
                            {copied === '推荐词' && <Check className="h-3 w-3 ml-1" />}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  )}

                  <Separator />

                  <div className="flex flex-wrap items-center justify-between gap-3">
                    <div className="flex items-center gap-2">
                      <Select
                        value={selectedGroupId}
                        onValueChange={setSelectedGroupId}
                        disabled={groupLoading || groups.length === 0}
                      >
                        <SelectTrigger size="sm" className="min-w-[180px]">
                          <SelectValue placeholder={groupLoading ? '加载分组中...' : '选择关键词分组'} />
                        </SelectTrigger>
                        <SelectContent>
                          {groups.map((group) => (
                            <SelectItem key={group.id} value={String(group.id)}>
                              <span className="flex items-center gap-2">
                                <span>{group.name}</span>
                                {typeof group.keyword_count === 'number' && (
                                  <span className="text-xs text-muted-foreground">
                                    ({group.keyword_count})
                                  </span>
                                )}
                              </span>
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => setGroupDialogOpen(true)}
                      >
                        <Plus className="h-3 w-3 mr-1" />
                        新建分组
                      </Button>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={copyContentPrompt}
                    >
                      <FileText className="h-3 w-3 mr-1" />
                      复制内容创作提示
                    </Button>
                  </div>

                  <ScrollArea className="h-[400px] mt-3">
                    <table className="w-full">
                      <thead className="bg-muted sticky top-0">
                        <tr>
                          <th className="text-left p-3 text-sm font-medium">关键词</th>
                          <th className="text-center p-3 text-sm font-medium">搜索量</th>
                          <th className="text-center p-3 text-sm font-medium">竞争度</th>
                          <th className="text-center p-3 text-sm font-medium">意图</th>
                          <th className="text-right p-3 text-sm font-medium">操作</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y">
                        {keywords.map((kw) => (
                          <tr key={kw.id} className="hover:bg-muted/50">
                            <td className="p-3">
                              <span className="font-medium">{kw.keyword}</span>
                            </td>
                            <td className="p-3 text-center">
                              <span className={cn("font-medium", getVolumeColor(kw.search_volume))}>
                                {kw.search_volume?.toLocaleString() || 'N/A'}
                              </span>
                            </td>
                            <td className="p-3 text-center">
                              <div className="flex items-center justify-center gap-2">
                                <div className={cn("w-12 h-2 rounded-full", getCompetitionColor(kw.competition))} />
                                <span className="text-xs text-muted-foreground">
                                  {kw.competition !== undefined ? Math.round(kw.competition * 100) + '%' : 'N/A'}
                                </span>
                              </div>
                            </td>
                            <td className="p-3 text-center">
                              {kw.intent && (
                                <Badge variant={getIntentLabel(kw.intent).variant} className="text-xs">
                                  {getIntentLabel(kw.intent).text}
                                </Badge>
                              )}
                            </td>
                            <td className="p-3 text-right">
                              <div className="flex items-center justify-end gap-1">
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => copyToClipboard(kw.keyword, kw.keyword)}
                                >
                                  <Copy className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  disabled={!selectedGroupId || !kw.id}
                                  onClick={() => handleAddToGroup(kw)}
                                  title={selectedGroupId ? '加入当前分组' : '请选择上方分组后再加入'}
                                >
                                  <FolderPlus className="h-4 w-4" />
                                </Button>
                                <Button
                                  variant="ghost"
                                  size="icon"
                                  className="h-8 w-8"
                                  onClick={() => copyKeywordContentIdea(kw)}
                                >
                                  <FileText className="h-4 w-4" />
                                </Button>
                              </div>
                            </td>
                          </tr>
                        ))}
                      </tbody>
                    </table>
                  </ScrollArea>
                </div>
              </TabsContent>

              {/* 长尾词列表 */}
              <TabsContent value="longtail" className="mt-4">
                <ScrollArea className="h-[400px]">
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    {longTailKeywords.map((kw, index) => (
                      <div
                        key={index}
                        className="flex items-center justify-between p-3 rounded-lg border hover:bg-muted cursor-pointer group"
                        onClick={() => copyToClipboard(kw, '长尾词')}
                      >
                        <span className="text-sm">{kw}</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          className="h-7 w-7 opacity-0 group-hover:opacity-100"
                        >
                          <Copy className="h-3 w-3" />
                        </Button>
                      </div>
                    ))}
                  </div>
                </ScrollArea>
              </TabsContent>

              {/* 竞争分析 */}
              <TabsContent value="analysis" className="mt-4">
                {analysis ? (
                  <div className="space-y-6">
                    <div className="grid grid-cols-2 gap-4">
                      <Card className="bg-muted">
                        <CardContent className="pt-6 text-center">
                          <div className="text-4xl font-bold">{analysis.difficulty_score}</div>
                          <div className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
                            <BarChart3 className="h-4 w-4" />
                            难度分数
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            0-100，分数越高越难排名
                          </p>
                        </CardContent>
                      </Card>
                      <Card className="bg-muted">
                        <CardContent className="pt-6 text-center">
                          <div className="text-4xl font-bold">{analysis.opportunity_score}</div>
                          <div className="text-sm text-muted-foreground mt-1 flex items-center justify-center gap-1">
                            <TrendingUp className="h-4 w-4" />
                            机会分数
                          </div>
                          <p className="text-xs text-muted-foreground mt-2">
                            0-100，分数越高越有潜力
                          </p>
                        </CardContent>
                      </Card>
                    </div>

                    <div className="flex items-center justify-center gap-4">
                      <span className="text-sm text-muted-foreground">竞争级别：</span>
                      <Badge 
                        variant={analysis.competition_level === 'low' ? 'default' : analysis.competition_level === 'medium' ? 'secondary' : 'destructive'}
                        className="text-lg px-4 py-1"
                      >
                        {analysis.competition_level === 'low' ? '低竞争' : analysis.competition_level === 'medium' ? '中等竞争' : '高竞争'}
                      </Badge>
                    </div>

                    {analysis.analysis && (
                      <Card className="bg-blue-50 border-blue-200">
                        <CardContent className="pt-6">
                          <h4 className="font-medium text-blue-900 mb-2 flex items-center gap-2">
                            <Lightbulb className="h-4 w-4" />
                            分析建议
                          </h4>
                          <p className="text-sm text-blue-800">{analysis.analysis}</p>
                        </CardContent>
                      </Card>
                    )}
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    暂无分析数据
                  </div>
                )}
              </TabsContent>
            </Tabs>
          </CardContent>
        </Card>
      )}

      {/* 使用教程与优化建议 */}
      {keywords.length === 0 && !loading && (
        <Card className="bg-muted/50">
          <CardContent className="pt-6">
            <h4 className="font-medium mb-2 flex items-center gap-2">
              <Lightbulb className="h-4 w-4" />
              使用教程与优化建议
            </h4>
            <ol className="text-sm text-muted-foreground space-y-1 list-decimal list-inside mb-4">
              <li>先在「关键词配置」中至少配置一个可用数据源（建议启用 Google Suggest 作为默认）。</li>
              <li>回到本页，在顶部输入框输入 1~3 个词组成的核心关键词（如「简历优化」「面试技巧」）。</li>
              <li>点击「开始研究」，等待系统返回相关关键词、长尾词和推荐关键词。</li>
              <li>在「推荐关键词」中优先选择搜索量高、竞争度较低的机会词，用于设置栏目或文章主标题。</li>
              <li>使用右侧「保存到分组」功能，为一批相关关键词创建分组，后续在「AI 生成内容」中直接选择该分组批量生成文章。</li>
            </ol>
            <ul className="text-sm text-muted-foreground space-y-1">
              <li>• 核心关键词越清晰，返回的长尾词越贴近你的业务场景。</li>
              <li>• 建议分别为不同人群/地区创建独立分组（如「留学生简历」「国内校招生」）。</li>
              <li>• 定期查看「使用统计与热度概览」，优先围绕高搜索量、低竞争度的主题规划内容。</li>
              <li>• 研究完成后，尽量在 24 小时内完成对应内容创作和发布，抓住搜索窗口。</li>
            </ul>
          </CardContent>
        </Card>
      )}

      <Dialog open={groupDialogOpen} onOpenChange={setGroupDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <DialogTitle>新建关键词分组</DialogTitle>
            <DialogDescription>
              为一批相关关键词创建一个分组，方便后续内容规划和追踪。
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 pt-2">
            <div className="space-y-1">
              <p className="text-sm font-medium">分组名称</p>
              <Input
                placeholder="例如：求职简历优化核心词"
                value={groupName}
                onChange={(e) => setGroupName(e.target.value)}
              />
            </div>
            <div className="space-y-1">
              <p className="text-sm font-medium">分组说明（可选）</p>
              <Input
                placeholder="简要说明这个分组的定位和内容策略"
                value={groupDescription}
                onChange={(e) => setGroupDescription(e.target.value)}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              onClick={() => {
                setGroupDialogOpen(false);
                setGroupName('');
                setGroupDescription('');
              }}
            >
              取消
            </Button>
            <Button onClick={handleCreateGroup} disabled={groupLoading}>
              {groupLoading ? (
                <>
                  <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                  保存中...
                </>
              ) : (
                '保存分组'
              )}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

export default KeywordResearchTool;
