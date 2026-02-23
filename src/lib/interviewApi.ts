/**
 * AI 面试 API 客户端
 * AI Interview API Client
 */

// API 请求基础函数
async function request<T>(
  endpoint: string,
  options: RequestInit = {}
): Promise<{ data: T }> {
  const API_BASE_URL = import.meta.env.VITE_API_URL || '/api';
  const url = `${API_BASE_URL}${endpoint}`;

  const token = typeof window !== 'undefined' ? localStorage.getItem('token') : null;

  const response = await fetch(url, {
    ...options,
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
      ...options.headers,
    },
    credentials: 'include',
  });

  if (!response.ok) {
    const error = await response.json().catch(() => ({ message: '请求失败' }));
    throw new Error(error.message || '请求失败');
  }

  return response.json();
}

export interface InterviewEvaluation {
  overallScore: number;
  dimensionScores: {
    contentCompleteness: number;
    logicalStructure: number;
    clarity: number;
    confidence: number;
    relevance: number;
  };
  strengths: string[];
  improvements: string[];
  feedback: string;
  keyPoints: string[];
  missingPoints: string[];
  suggestedResources: string[];
}

export interface FollowUpQuestion {
  question: string;
  reason: string;
  category: string;
}

export interface InterviewSession {
  id: string;
  category: string;
  mode: string;
  overallScore: number;
  totalDuration: number;
  questionsCount: number;
  completed: boolean;
  createdAt: string;
  metadata: Record<string, unknown>;
}

export interface InterviewStats {
  overall: {
    totalSessions: number;
    avgScore: number;
    bestScore: number;
    totalDuration: number;
    completedSessions: number;
  };
  byCategory: Array<{
    category: string;
    count: number;
    avgScore: number;
  }>;
  trend: Array<{
    date: string;
    count: number;
    avgScore: number;
  }>;
}

/**
 * AI 面试 API
 */
export const interviewApi = {
  /**
   * 评估单个面试回答
   */
  evaluate: async (data: {
    question: string;
    answer: string;
    category: string;
    duration: number;
    wpm: number;
    language?: 'zh' | 'en';
  }): Promise<InterviewEvaluation> => {
    const response = await request<InterviewEvaluation>('/interview/evaluate', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        language: data.language || 'zh',
      }),
    });
    return response.data;
  },

  /**
   * 生成综合面试报告
   */
  report: async (data: {
    answers: Array<{
      questionId: string;
      question: string;
      answerText: string;
      duration: number;
      wpm: number;
      metrics: Record<string, number>;
      evaluation?: InterviewEvaluation;
    }>;
    category: string;
    language?: 'zh' | 'en';
  }): Promise<{
    overallScore: number;
    totalDuration: number;
    category: string;
    dimensionScores: Record<string, number>;
    strengths: string[];
    improvements: string[];
    feedback: string;
    answers: Array<{
      questionId: string;
      evaluation?: InterviewEvaluation;
    }>;
  }> => {
    const response = await request<{
      overallScore: number;
      totalDuration: number;
      category: string;
      dimensionScores: Record<string, number>;
      strengths: string[];
      improvements: string[];
      feedback: string;
      answers: Array<{
        questionId: string;
        evaluation?: InterviewEvaluation;
      }>;
    }>('/interview/report', {
      method: 'POST',
      body: JSON.stringify({
        ...data,
        language: data.language || 'zh',
      }),
    });
    return response.data;
  },

  /**
   * 生成追问问题
   */
  followUp: async (data: {
    question: string;
    answer: string;
    completenessScore: number;
    depthScore: number;
    language?: 'zh' | 'en';
  }): Promise<{ followUpQuestions: FollowUpQuestion[] }> => {
    const response = await request<{ followUpQuestions: FollowUpQuestion[] }>(
      '/interview/follow-up',
      {
        method: 'POST',
        body: JSON.stringify({
          ...data,
          language: data.language || 'zh',
        }),
      }
    );
    return response.data;
  },

  fetchQuestions: async (params?: {
    category?: string;
    difficulty?: string;
    limit?: number;
    jobTitle?: string;
    company?: string;
    setId?: string;
  }): Promise<
    Array<{
      id: string;
      question: string;
      questionEn?: string | null;
      category: string;
      difficulty: string;
      hints: string[];
      sampleAnswer: string | null;
      tags?: string[];
      jobTitle?: string | null;
      company?: string | null;
    }>
  > => {
    const searchParams = new URLSearchParams();
    if (params?.category) searchParams.set('category', params.category);
    if (params?.difficulty) searchParams.set('difficulty', params.difficulty);
    if (params?.limit) searchParams.set('limit', String(params.limit));
    if (params?.jobTitle) searchParams.set('jobTitle', params.jobTitle);
    if (params?.company) searchParams.set('company', params.company);
    if (params?.setId) searchParams.set('setId', params.setId);

    const endpoint =
      '/interview/questions' +
      (searchParams.toString() ? `?${searchParams.toString()}` : '');

    const response = await request<
      Array<{
        id: string;
        question: string;
        questionEn?: string | null;
        category: string;
        difficulty: string;
        hints: string[];
        sampleAnswer: string | null;
        tags?: string[];
        jobTitle?: string | null;
        company?: string | null;
      }>
    >(endpoint);
    return response.data;
  },

  fetchQuestionSets: async (params?: {
    jobTitle?: string;
    company?: string;
    includeInactive?: boolean;
  }): Promise<
    Array<{
      id: string;
      name: string;
      jobTitle?: string | null;
      company?: string | null;
      description?: string | null;
      isActive: boolean;
      questionsCount: number;
    }>
  > => {
    const searchParams = new URLSearchParams();
    if (params?.jobTitle) searchParams.set('jobTitle', params.jobTitle);
    if (params?.company) searchParams.set('company', params.company);
    if (params?.includeInactive) searchParams.set('includeInactive', 'true');

    const endpoint =
      '/interview/question-sets' +
      (searchParams.toString() ? `?${searchParams.toString()}` : '');

    const response = await request<
      Array<{
        id: string;
        name: string;
        jobTitle?: string | null;
        company?: string | null;
        description?: string | null;
        isActive: boolean;
        questionsCount: number;
      }>
    >(endpoint);
    return response.data;
  },

  fetchQuestionSetDetail: async (id: string): Promise<{
    set: {
      id: string;
      name: string;
      jobTitle?: string | null;
      company?: string | null;
      description?: string | null;
      isActive: boolean;
    };
    questions: Array<{
      id: string;
      question: string;
      questionEn?: string | null;
      category: string;
      difficulty: string;
      hints: string[];
      sampleAnswer: string | null;
      tags?: string[];
      jobTitle?: string | null;
      company?: string | null;
    }>;
  }> => {
    const response = await request<{
      set: {
        id: string;
        name: string;
        jobTitle?: string | null;
        company?: string | null;
        description?: string | null;
        isActive: boolean;
      };
      questions: Array<{
        id: string;
        question: string;
        questionEn?: string | null;
        category: string;
        difficulty: string;
        hints: string[];
        sampleAnswer: string | null;
        tags?: string[];
        jobTitle?: string | null;
        company?: string | null;
      }>;
    }>(`/interview/question-sets/${id}`);
    return response.data;
  },

  /**
   * 保存面试会话
   */
  saveSession: async (data: {
    category: string;
    mode?: string;
    overallScore: number;
    totalDuration: number;
    questionsCount: number;
    completed?: boolean;
    metadata?: Record<string, unknown>;
  }): Promise<{ sessionId: string; overallScore: number }> => {
    const response = await request<{ sessionId: string; overallScore: number }>(
      '/interview/history/save',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },

  /**
   * 保存面试回答
   */
  saveAnswers: async (data: {
    sessionId: string;
    answers: Array<{
      questionId: string;
      question: string;
      answerText: string;
      duration: number;
      wpm: number;
      metrics: Record<string, number>;
      evaluation?: InterviewEvaluation;
      followUpQuestions?: FollowUpQuestion[];
    }>;
  }): Promise<{ success: boolean }> => {
    const response = await request<{ success: boolean }>(
      '/interview/history/answers',
      {
        method: 'POST',
        body: JSON.stringify(data),
      }
    );
    return response.data;
  },

  /**
   * 获取面试历史
   */
  getHistory: async (params?: {
    limit?: number;
    category?: string;
    mode?: string;
  }): Promise<{ sessions: InterviewSession[]; total: number }> => {
    const queryString = new URLSearchParams(params as Record<string, string>).toString();
    const response = await request<{ sessions: InterviewSession[]; total: number }>(
      `/interview/history${queryString ? `?${queryString}` : ''}`
    );
    return response.data;
  },

  /**
   * 获取面试详情
   */
  getSessionDetail: async (sessionId: string): Promise<{
    session: InterviewSession;
    answers: Array<{
      id: string;
      questionId: string;
      question: string;
      answerText: string;
      duration: number;
      wpm: number;
      metrics: Record<string, number>;
      evaluation?: InterviewEvaluation;
      followUpQuestions?: FollowUpQuestion[];
    }>;
  }> => {
    const response = await request<{
      session: InterviewSession;
      answers: Array<{
        id: string;
        questionId: string;
        question: string;
        answerText: string;
        duration: number;
        wpm: number;
        metrics: Record<string, number>;
        evaluation?: InterviewEvaluation;
        followUpQuestions?: FollowUpQuestion[];
      }>;
    }>(`/interview/history/${sessionId}`);
    return response.data;
  },

  /**
   * 获取统计数据
   */
  getStats: async (): Promise<InterviewStats> => {
    const response = await request<InterviewStats>('/interview/stats');
    return response.data;
  },

  /**
   * 删除面试记录
   */
  deleteSession: async (sessionId: string): Promise<{ success: boolean }> => {
    const response = await request<{ success: boolean }>(
      `/interview/history/${sessionId}`,
      { method: 'DELETE' }
    );
    return response.data;
  },
};

export default interviewApi;
