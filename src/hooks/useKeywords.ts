/**
 * 关键词研究 Hook
 * Keyword Research Hook
 */

import { useState, useCallback, useMemo } from 'react';
import { api } from '@/lib/api';

export interface Keyword {
  id: string;
  keyword: string;
  search_volume?: number;
  competition?: number;
  difficulty_score?: number;
  intent?: 'informational' | 'transactional' | 'navigational';
  cpc?: number;
}

export interface KeywordGroup {
  id: string;
  name: string;
  keywords: Keyword[];
}

export interface KeywordAnalysis {
  difficulty_score: number;
  opportunity_score: number;
  competition_level: 'low' | 'medium' | 'high';
  analysis: string;
}

export interface UseKeywordsOptions {
  language?: 'zh' | 'en';
}

export function useKeywords(options: UseKeywordsOptions = {}) {
  const { language = 'zh' } = options;

  const [keywords, setKeywords] = useState<Keyword[]>([]);
  const [longTailKeywords, setLongTailKeywords] = useState<string[]>([]);
  const [analysis, setAnalysis] = useState<KeywordAnalysis | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  /**
   * 关键词研究 - 发现相关关键词
   */
  const researchKeywords = useCallback(async (
    seedKeyword: string,
    limit = 50
  ): Promise<{ success: boolean; data: Keyword[]; error?: string }> => {
    if (!seedKeyword.trim()) {
      setKeywords([]);
      return { success: true, data: [] };
    }

    setLoading(true);
    setError(null);

    try {
      const data = await api.post('/keywords/research', {
        keyword: seedKeyword,
        language,
        limit,
      });

      setKeywords(data as Keyword[]);

      return { success: true, data: data as Keyword[] };
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string'
          ? (err as { message?: string }).message || '关键词研究失败'
          : '关键词研究失败';
      setError(message);
      return { success: false, data: [], error: message };
    } finally {
      setLoading(false);
    }
  }, [language]);

  /**
   * 生成长尾关键词
   */
  const generateLongTail = useCallback(async (
    parentKeyword: string,
    count = 30
  ): Promise<{ success: boolean; data: string[]; error?: string }> => {
    if (!parentKeyword.trim()) {
      setLongTailKeywords([]);
      return { success: true, data: [] };
    }

    setLoading(true);
    setError(null);

    try {
      const data = await api.post('/keywords/long-tail', {
        keyword: parentKeyword,
        count,
        language,
      });

      setLongTailKeywords(data as string[]);

      return { success: true, data: data as string[] };
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string'
          ? (err as { message?: string }).message || '长尾词生成失败'
          : '长尾词生成失败';
      setError(message);
      return { success: false, data: [], error: message };
    } finally {
      setLoading(false);
    }
  }, [language]);

  /**
   * 分析关键词竞争度
   */
  const analyzeKeyword = useCallback(async (
    keyword: string
  ): Promise<{ success: boolean; data: KeywordAnalysis | null; error?: string }> => {
    if (!keyword.trim()) {
      setAnalysis(null);
      return { success: true, data: null };
    }

    setLoading(true);
    setError(null);

    try {
      const data = await api.post('/keywords/analyze', {
        keyword,
        language,
      });

      setAnalysis(data as KeywordAnalysis);

      return { success: true, data: data as KeywordAnalysis };
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string'
          ? (err as { message?: string }).message || '关键词分析失败'
          : '关键词分析失败';
      setError(message);
      return { success: false, data: null, error: message };
    } finally {
      setLoading(false);
    }
  }, [language]);

  /**
   * 搜索已有关键词
   */
  const searchKeywords = useCallback(async (
    query: string
  ): Promise<{ success: boolean; data: Keyword[]; error?: string }> => {
    if (!query.trim()) {
      return { success: true, data: [] };
    }

    setLoading(true);
    setError(null);

    try {
      const qs = new URLSearchParams({
        q: query,
        language,
      }).toString();
      const data = await api.get(`/keywords/search?${qs}`);

      return { success: true, data: data as Keyword[] };
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string'
          ? (err as { message?: string }).message || '搜索失败'
          : '搜索失败';
      setError(message);
      return { success: false, data: [], error: message };
    } finally {
      setLoading(false);
    }
  }, [language]);

  /**
   * 一键完成关键词研究流程
   */
  const fullResearch = useCallback(async (seedKeyword: string) => {
    setLoading(true);
    setError(null);

    try {
      // 并行执行：主关键词研究 + 竞争分析
      const [researchResult, analysisResult] = await Promise.all([
        researchKeywords(seedKeyword, 30),
        analyzeKeyword(seedKeyword),
      ]);

      // 如果主关键词研究成功，获取长尾词
      let longTailResult: { success: boolean; data: string[]; error?: string } = {
        success: true,
        data: [],
      };
      if (researchResult.success && researchResult.data.length > 0) {
        // 选择搜索量最高的关键词生成长尾词
        const topKeyword = researchResult.data.sort(
          (a: Keyword, b: Keyword) => (b.search_volume || 0) - (a.search_volume || 0)
        )[0];
        
        if (topKeyword) {
          longTailResult = await generateLongTail(topKeyword.keyword, 20);
        }
      }

      return {
        success: researchResult.success,
        keywords: researchResult.data || [],
        longTailKeywords: longTailResult.data || [],
        analysis: analysisResult.data,
      };
    } catch (err: unknown) {
      const message =
        err && typeof err === 'object' && 'message' in err && typeof (err as { message?: string }).message === 'string'
          ? (err as { message?: string }).message || '关键词研究失败'
          : '关键词研究失败';
      setError(message);
      return { success: false, error: message };
    } finally {
      setLoading(false);
    }
  }, [researchKeywords, analyzeKeyword, generateLongTail]);

  /**
   * 清除所有数据
   */
  const clear = useCallback(() => {
    setKeywords([]);
    setLongTailKeywords([]);
    setAnalysis(null);
    setError(null);
  }, []);

  /**
   * 统计数据
   */
  const stats = useMemo(() => {
    const total = keywords.length;
    const highVolume = keywords.filter(k => (k.search_volume || 0) >= 1000).length;
    const lowCompetition = keywords.filter(k => (k.competition || 0.5) < 0.5).length;
    
    const byIntent = keywords.reduce((acc, k) => {
      const intent = k.intent || 'unknown';
      acc[intent] = (acc[intent] || 0) + 1;
      return acc;
    }, {} as Record<string, number>);

    return {
      total,
      highVolume,
      lowCompetition,
      byIntent,
      longTailCount: longTailKeywords.length,
    };
  }, [keywords, longTailKeywords]);

  /**
   * 推荐关键词（高搜索量 + 低竞争）
   */
  const recommendedKeywords = useMemo(() => {
    return keywords
      .filter(k => (k.search_volume || 0) >= 500 && (k.competition || 1) < 0.6)
      .sort((a, b) => {
        const scoreA = (a.search_volume || 0) * (1 - (a.competition || 0));
        const scoreB = (b.search_volume || 0) * (1 - (b.competition || 0));
        return scoreB - scoreA;
      })
      .slice(0, 10);
  }, [keywords]);

  return {
    // 数据
    keywords,
    longTailKeywords,
    analysis,
    
    // 状态
    loading,
    error,
    
    // 统计
    stats,
    recommendedKeywords,
    
    // 方法
    researchKeywords,
    generateLongTail,
    analyzeKeyword,
    searchKeywords,
    fullResearch,
    clear,
    
    // 设置
    setKeywords,
  };
}

export default useKeywords;
