/**
 * 关键词研究面板
 * Keyword Research Panel
 * 
 * 集成到 AI 文章生成器的右侧关键词研究面板
 */

import React, { useState, useCallback } from 'react';
import { useKeywords } from '@/hooks/useKeywords';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Search,
  Loader2,
  TrendingUp,
  Target,
  BarChart3,
  Check,
  Plus,
  Lightbulb,
  AlertCircle,
  Sparkles,
} from 'lucide-react';
import { cn } from '@/lib/utils';

interface KeywordResearchPanelProps {
  onKeywordSelect?: (keyword: string) => void;
  selectedKeywords?: string[];
  initialKeyword?: string;
  className?: string;
}

export function KeywordResearchPanel({
  onKeywordSelect,
  selectedKeywords = [],
  initialKeyword = '',
  className,
}: KeywordResearchPanelProps) {
  const [seedKeyword, setSeedKeyword] = useState(initialKeyword);
  const [activeTab, setActiveTab] = useState('keywords');
  
  const {
    keywords,
    longTailKeywords,
    analysis,
    loading,
    error,
    stats,
    recommendedKeywords,
    generateLongTail,
    fullResearch,
    clear,
  } = useKeywords({ language: 'zh' });

  // 执行关键词研究
  const handleResearch = useCallback(async () => {
    if (!seedKeyword.trim()) return;
    await fullResearch(seedKeyword);
    setActiveTab('keywords');
  }, [seedKeyword, fullResearch]);

  // 选择关键词
  const handleSelect = useCallback((keyword: string) => {
    onKeywordSelect?.(keyword);
  }, [onKeywordSelect]);

  // 生成长尾词
  const handleGenerateLongTail = useCallback(async () => {
    if (seedKeyword) {
      await generateLongTail(seedKeyword);
      setActiveTab('longtail');
    }
  }, [seedKeyword, generateLongTail]);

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
    const labels: Record<string, { text: string; variant: 'default' | 'secondary' | 'outline' }> = {
      informational: { text: '信息', variant: 'secondary' },
      transactional: { text: '交易', variant: 'default' },
      navigational: { text: '导航', variant: 'outline' },
    };
    return labels[intent || ''] || { text: '未知', variant: 'secondary' };
  };

  return (
    <Card className={cn("h-full flex flex-col", className)}>
      <CardHeader className="pb-3">
        <CardTitle className="text-lg flex items-center gap-2">
          <Search className="h-5 w-5" />
          关键词研究
        </CardTitle>
      </CardHeader>
      
      <CardContent className="flex-1 flex flex-col gap-4">
        {/* 搜索输入 */}
        <div className="flex gap-2">
          <Input
            placeholder="输入核心关键词..."
            value={seedKeyword}
            onChange={(e) => setSeedKeyword(e.target.value)}
            onKeyDown={(e) => e.key === 'Enter' && handleResearch()}
            className="flex-1"
          />
          <Button 
            onClick={handleResearch}
            disabled={loading || !seedKeyword.trim()}
            size="icon"
          >
            {loading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Search className="h-4 w-4" />}
          </Button>
        </div>

        {/* 错误提示 */}
        {error && (
          <div className="flex items-center gap-2 text-red-600 text-sm">
            <AlertCircle className="h-4 w-4" />
            {error}
          </div>
        )}

        {/* 统计卡片 */}
        {stats.total > 0 && (
          <div className="grid grid-cols-3 gap-2 text-center text-xs">
            <div className="bg-blue-50 rounded p-2">
              <div className="font-semibold text-blue-600">{stats.total}</div>
              <div className="text-blue-400">总词数</div>
            </div>
            <div className="bg-green-50 rounded p-2">
              <div className="font-semibold text-green-600">{stats.highVolume}</div>
              <div className="text-green-400">高搜索量</div>
            </div>
            <div className="bg-purple-50 rounded p-2">
              <div className="font-semibold text-purple-600">{stats.lowCompetition}</div>
              <div className="text-purple-400">低竞争</div>
            </div>
          </div>
        )}

        {/* 选项卡 */}
        <Tabs value={activeTab} onValueChange={setActiveTab} className="flex-1 flex flex-col">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="keywords" disabled={keywords.length === 0}>
              关键词
            </TabsTrigger>
            <TabsTrigger value="longtail" disabled={longTailKeywords.length === 0}>
              长尾词
            </TabsTrigger>
            <TabsTrigger value="analysis" disabled={!analysis}>
              分析
            </TabsTrigger>
          </TabsList>

          {/* 关键词列表 */}
          <TabsContent value="keywords" className="flex-1 mt-2">
            <ScrollArea className="h-[300px]">
              <div className="space-y-2">
                {/* 推荐词 */}
                {recommendedKeywords.length > 0 && (
                  <div className="mb-4">
                    <div className="text-xs font-medium text-muted-foreground mb-2 flex items-center gap-1">
                      <Sparkles className="h-3 w-3" />
                      推荐词
                    </div>
                    <div className="flex flex-wrap gap-1">
                      {recommendedKeywords.map((kw) => (
                        <Badge
                          key={kw.id}
                          variant="default"
                          className="cursor-pointer hover:bg-primary/80"
                          onClick={() => handleSelect(kw.keyword)}
                        >
                          {kw.keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                )}

                {/* 所有关键词 */}
                <div className="space-y-1">
                  {keywords.map((kw) => (
                    <div
                      key={kw.id}
                      className={cn(
                        "flex items-center justify-between p-2 rounded hover:bg-muted cursor-pointer group",
                        selectedKeywords.includes(kw.keyword) && "bg-primary/10"
                      )}
                      onClick={() => handleSelect(kw.keyword)}
                    >
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="text-sm truncate">{kw.keyword}</span>
                          {selectedKeywords.includes(kw.keyword) && (
                            <Check className="h-3 w-3 text-primary" />
                          )}
                        </div>
                        <div className="flex items-center gap-2 mt-1">
                          <span className={cn("text-xs", getVolumeColor(kw.search_volume))}>
                            {kw.search_volume?.toLocaleString() || 'N/A'}
                          </span>
                          <div className="flex items-center gap-1">
                            <div className={cn("w-8 h-1 rounded-full", getCompetitionColor(kw.competition))} />
                          </div>
                          {kw.intent && (
                            <Badge variant={getIntentLabel(kw.intent).variant} className="text-[10px] px-1">
                              {getIntentLabel(kw.intent).text}
                            </Badge>
                          )}
                        </div>
                      </div>
                      <Button
                        variant="ghost"
                        size="icon"
                        className="h-6 w-6 opacity-0 group-hover:opacity-100"
                        onClick={(e) => {
                          e.stopPropagation();
                          handleSelect(kw.keyword);
                        }}
                      >
                        <Plus className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              </div>
            </ScrollArea>
          </TabsContent>

          {/* 长尾词列表 */}
          <TabsContent value="longtail" className="flex-1 mt-2">
            <ScrollArea className="h-[300px]">
              <div className="space-y-1">
                {longTailKeywords.map((kw, index) => (
                  <div
                    key={index}
                    className={cn(
                      "flex items-center justify-between p-2 rounded hover:bg-muted cursor-pointer group",
                      selectedKeywords.includes(kw) && "bg-primary/10"
                    )}
                    onClick={() => handleSelect(kw)}
                  >
                    <span className="text-sm">{kw}</span>
                    <Button
                      variant="ghost"
                      size="icon"
                      className="h-6 w-6 opacity-0 group-hover:opacity-100"
                      onClick={(e) => {
                        e.stopPropagation();
                        handleSelect(kw);
                      }}
                    >
                      <Plus className="h-3 w-3" />
                    </Button>
                  </div>
                ))}
              </div>
            </ScrollArea>
          </TabsContent>

          {/* 竞争分析 */}
          <TabsContent value="analysis" className="flex-1 mt-2">
            {analysis && (
              <div className="space-y-4">
                <div className="grid grid-cols-2 gap-3">
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold">{analysis.difficulty_score}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <BarChart3 className="h-3 w-3" />
                      难度分数
                    </div>
                  </div>
                  <div className="bg-muted rounded-lg p-3 text-center">
                    <div className="text-2xl font-bold">{analysis.opportunity_score}</div>
                    <div className="text-xs text-muted-foreground flex items-center justify-center gap-1">
                      <TrendingUp className="h-3 w-3" />
                      机会分数
                    </div>
                  </div>
                </div>

                <div>
                  <div className="text-xs text-muted-foreground mb-1">竞争级别</div>
                  <Badge 
                    variant={analysis.competition_level === 'low' ? 'default' : analysis.competition_level === 'medium' ? 'secondary' : 'destructive'}
                    className="capitalize"
                  >
                    {analysis.competition_level === 'low' ? '低竞争' : analysis.competition_level === 'medium' ? '中等竞争' : '高竞争'}
                  </Badge>
                </div>

                {analysis.analysis && (
                  <div>
                    <div className="text-xs text-muted-foreground mb-1 flex items-center gap-1">
                      <Lightbulb className="h-3 w-3" />
                      分析建议
                    </div>
                    <p className="text-sm text-muted-foreground">{analysis.analysis}</p>
                  </div>
                )}
              </div>
            )}
          </TabsContent>
        </Tabs>

        {/* 快捷操作 */}
        {keywords.length > 0 && (
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={handleGenerateLongTail}
              disabled={loading}
            >
              <Target className="h-3 w-3 mr-1" />
              生成长尾词
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={() => {
                if (keywords.length === 0) return;
                const allKeywords = keywords.map((k) => k.keyword);
                onKeywordSelect?.(allKeywords.join(', '));
              }}
              disabled={loading || keywords.length === 0}
            >
              <Sparkles className="h-3 w-3 mr-1" />
              一键填入生成器
            </Button>
            <Button
              variant="outline"
              size="sm"
              className="flex-1"
              onClick={clear}
            >
              清空
            </Button>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default KeywordResearchPanel;
