/**
 * 内容管理 Hooks
 * Content Management Hooks
 */

import { useState, useEffect, useCallback } from 'react';

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

// 博客文章类型
export interface BlogPost {
  id: string;
  slug: string;
  title_zh: string;
  title_en?: string;
  summary_zh?: string;
  summary_en?: string;
  content_zh: string;
  content_en?: string;
  cover_image?: string;
  category_name?: string;
  category_name_en?: string;
  author_name?: string;
  author_avatar?: string;
  author_bio?: string;
  view_count: number;
  like_count: number;
  status?: 'draft' | 'published' | 'archived';
  published_at?: string;
  created_at?: string;
  is_featured: boolean;
  keywords?: string[];
}

// 分类类型
export interface BlogCategory {
  id: string;
  slug: string;
  name_zh: string;
  name_en?: string;
  description_zh?: string;
  description_en?: string;
  icon?: string;
  count?: number;
}

// 模板类型
export interface ResumeTemplate {
  id: string;
  slug: string;
  name_zh: string;
  name_en?: string;
  description_zh?: string;
  description_en?: string;
  thumbnail?: string;
  preview_images?: string[];
  category: string;
  tags?: string[];
  ats_score: number;
  color_scheme?: string;
  layout_type?: string;
  download_count: number;
  is_premium: boolean;
}

// 热门话题
export interface HotTopic {
  id: string;
  slug: string;
  name_zh: string;
  name_en?: string;
  search_count: number;
}

// 获取文章列表
export function usePosts(
  category?: string,
  search?: string,
  page: number = 1,
  limit: number = 10,
  tag?: string,
  options?: { status?: 'draft' | 'published' | 'archived' | 'all' },
) {
  const [posts, setPosts] = useState<BlogPost[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [refreshKey, setRefreshKey] = useState(0);
  const [pagination, setPagination] = useState({
    page,
    limit,
    total: 0,
    totalPages: 0,
  });

  const refetch = useCallback(() => {
    setRefreshKey(prev => prev + 1);
  }, []);

  useEffect(() => {
    const fetchPosts = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category) params.append('category', category);
        if (search) params.append('search', search);
        if (tag) params.append('tag', tag);
        if (options?.status) params.append('status', options.status);
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        const response = await fetch(`${API_BASE_URL}/content/posts?${params}`);
        const data = await response.json();

        if (data.success) {
          setPosts(data.data.posts);
          setPagination(data.data.pagination);
        } else {
          setError(data.error?.message || '获取文章失败');
        }
      } catch {
        setError('网络错误');
      } finally {
        setLoading(false);
      }
    };

    fetchPosts();
  }, [category, search, tag, page, limit, options?.status, refreshKey]);

  return { posts, loading, error, pagination, refetch };
}

// 获取单篇文章
export function usePost(slug: string) {
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchPost = async () => {
      setLoading(true);
      try {
        const response = await fetch(`${API_BASE_URL}/content/posts/${slug}`);
        const data = await response.json();

        if (data.success) {
          setPost(data.data);
        } else {
          setError(data.error?.message || '获取文章失败');
        }
      } catch {
        setError('网络错误');
      } finally {
        setLoading(false);
      }
    };

    if (slug) {
      fetchPost();
    }
  }, [slug]);

  return { post, loading, error };
}

// 获取分类列表
export function useCategories() {
  const [categories, setCategories] = useState<BlogCategory[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchCategories = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/content/categories`);
        const data = await response.json();

        if (data.success) {
          setCategories(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch categories:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchCategories();
  }, []);

  return { categories, loading };
}

// 获取模板列表
export function useTemplates(category?: string, page: number = 1, limit: number = 20) {
  const [templates, setTemplates] = useState<ResumeTemplate[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    page,
    limit,
    total: 0,
    totalPages: 0,
  });

  useEffect(() => {
    const fetchTemplates = async () => {
      setLoading(true);
      try {
        const params = new URLSearchParams();
        if (category) params.append('category', category);
        params.append('page', page.toString());
        params.append('limit', limit.toString());

        const response = await fetch(`${API_BASE_URL}/content/templates?${params}`);
        const data = await response.json();

        if (data.success) {
          setTemplates(data.data.templates);
          setPagination(data.data.pagination);
        } else {
          setError(data.error?.message || '获取模板失败');
        }
      } catch {
        setError('网络错误');
      } finally {
        setLoading(false);
      }
    };

    fetchTemplates();
  }, [category, page, limit]);

  return { templates, loading, error, pagination };
}

// 获取热门话题
export function useHotTopics() {
  const [topics, setTopics] = useState<HotTopic[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchTopics = async () => {
      try {
        const response = await fetch(`${API_BASE_URL}/content/hot-topics`);
        const data = await response.json();

        if (data.success) {
          setTopics(data.data);
        }
      } catch (error) {
        console.error('Failed to fetch hot topics:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchTopics();
  }, []);

  return { topics, loading };
}

// 管理后台：创建文章
export async function createPost(data: Partial<BlogPost>) {
  const response = await fetch(`${API_BASE_URL}/content/posts`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

// 管理后台：更新文章
export async function updatePost(id: string, data: Partial<BlogPost>) {
  const response = await fetch(`${API_BASE_URL}/content/posts/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

// 管理后台：删除文章
export async function deletePost(id: string) {
  const response = await fetch(`${API_BASE_URL}/content/posts/${id}`, {
    method: 'DELETE',
  });
  return response.json();
}

// 管理后台：创建模板
export async function createTemplate(data: Partial<ResumeTemplate>) {
  const response = await fetch(`${API_BASE_URL}/content/templates`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

// 管理后台：更新模板
export async function updateTemplate(id: string, data: Partial<ResumeTemplate>) {
  const response = await fetch(`${API_BASE_URL}/content/templates/${id}`, {
    method: 'PUT',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(data),
  });
  return response.json();
}

// 管理后台：删除模板
export async function deleteTemplate(id: string) {
  const response = await fetch(`${API_BASE_URL}/content/templates/${id}`, {
    method: 'DELETE',
  });
  return response.json();
}
