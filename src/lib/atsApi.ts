/**
 * ATS API Client
 * Supports both Chinese and English
 */

import { api } from '@/lib/api';

export interface ATSCheckRequest {
  resumeText: string;
  jobDescription?: string;
  language?: 'zh' | 'en';
}

export interface ATSKeyword {
  keyword: string;
  found: boolean;
  importance: 'high' | 'medium' | 'low';
}

export interface ATSSuggestion {
  id: string;
  category: 'layout' | 'keywords' | 'content' | 'format';
  title: string;
  description: string;
  severity: 'critical' | 'warning' | 'info';
  autoFixable: boolean;
}

export interface ATSBreakdown {
  ats: number;
  content: number;
  culture: number;
  competitiveness: number;
}

export interface ATSCheckResponse {
  id: string;
  overallScore: number;
  scoreLabel: string;
  scoreGain: number;
  breakdown: ATSBreakdown;
  keywords: ATSKeyword[];
  suggestions: ATSSuggestion[];
  summary: string;
  createdAt: string;
}

/**
 * ATS Check API
 */
export const atsApi = {
  /**
   * Check resume ATS compatibility
   */
  check: async (data: ATSCheckRequest): Promise<ATSCheckResponse> => {
    const response = await api.post<{ data: ATSCheckResponse }>('/ai/ats-check', {
      ...data,
      language: data.language || 'zh',
    });
    return response.data;
  },
};

export default atsApi;
