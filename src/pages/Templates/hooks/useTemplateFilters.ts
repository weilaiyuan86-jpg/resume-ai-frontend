import { useState, useEffect, useMemo, useCallback } from 'react';
import { useSearchParams } from 'react-router-dom';
import type { Template, TemplateFilters } from '../types/template';

interface UseTemplateFiltersOptions {
  templates: Template[];
}

interface UseTemplateFiltersReturn {
  filters: TemplateFilters;
  setIndustry: (industry: string) => void;
  setStyle: (style: string) => void;
  setQuery: (query: string) => void;
  resetFilters: () => void;
  filteredTemplates: Template[];
  resultCount: number;
}

export function useTemplateFilters({ templates }: UseTemplateFiltersOptions): UseTemplateFiltersReturn {
  const [searchParams, setSearchParams] = useSearchParams();

  // 从 URL 初始化状态
  const [filters, setFilters] = useState<TemplateFilters>({
    industry: searchParams.get('industry') || 'all',
    style: searchParams.get('style') || 'all',
    query: searchParams.get('q') || '',
  });

  // 当 filters 变化时同步到 URL
  useEffect(() => {
    const params = new URLSearchParams();
    if (filters.industry !== 'all') params.set('industry', filters.industry);
    if (filters.style !== 'all') params.set('style', filters.style);
    if (filters.query) params.set('q', filters.query);

    setSearchParams(params, { replace: true });
  }, [filters, setSearchParams]);

  // 设置行业筛选
  const setIndustry = useCallback((industry: string) => {
    setFilters(prev => ({ ...prev, industry }));
  }, []);

  // 设置风格筛选
  const setStyle = useCallback((style: string) => {
    setFilters(prev => ({ ...prev, style }));
  }, []);

  // 设置搜索关键词
  const setQuery = useCallback((query: string) => {
    setFilters(prev => ({ ...prev, query }));
  }, []);

  // 重置所有筛选
  const resetFilters = useCallback(() => {
    setFilters({
      industry: 'all',
      style: 'all',
      query: '',
    });
  }, []);

  // 筛选后的模板
  const filteredTemplates = useMemo(() => {
    return templates.filter((template) => {
      const matchesIndustry = filters.industry === 'all' || template.industry === filters.industry;
      const matchesStyle = filters.style === 'all' || template.style === filters.style;
      const matchesSearch =
        filters.query === '' ||
        template.name.toLowerCase().includes(filters.query.toLowerCase()) ||
        template.description.toLowerCase().includes(filters.query.toLowerCase()) ||
        template.tags.some((tag) => tag.toLowerCase().includes(filters.query.toLowerCase()));

      return matchesIndustry && matchesStyle && matchesSearch;
    });
  }, [templates, filters]);

  return {
    filters,
    setIndustry,
    setStyle,
    setQuery,
    resetFilters,
    filteredTemplates,
    resultCount: filteredTemplates.length,
  };
}
