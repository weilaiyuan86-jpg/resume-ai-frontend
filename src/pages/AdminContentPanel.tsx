/**
 * 内容管理面板组件
 * Content Management Panel for Admin
 */

import { useState, useEffect, useCallback } from 'react';
import {
  BookOpen,
  FileText,
  Plus,
  Edit,
  Trash2,
  ExternalLink,
  Save,
  Image,
  Sparkles,
  Wand2,
  Search,
} from 'lucide-react';
import AIArticleGenerator from '@/components/AIArticleGenerator';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  useCategories,
  usePosts,
  useTemplates,
  deletePost,
  deleteTemplate,
  createPost,
  updatePost,
} from '@/hooks/useContent';
import type { BlogPost } from '@/hooks/useContent';
import { adminApi } from '@/lib/api';
import { toast } from 'sonner';

interface KeywordGroup {
  id: number | string;
  name: string;
  keywords?: string[];
}

interface EditingPost {
  id?: string;
  slug: string;
  title_zh: string;
  summary_zh?: string;
  content_zh: string;
  status?: BlogPost['status'];
  is_featured: boolean;
  category_id?: string;
  cover_image?: string;
  author_name?: string;
  keywords?: string[];
  keywords_text?: string;
}

export default function AdminContentPanel() {
  const [activeTab, setActiveTab] = useState('posts');
  const [selectedCategory, setSelectedCategory] = useState<string>('');
  const [searchQuery, setSearchQuery] = useState('');
  const [page, setPage] = useState(1);

  // 编辑状态
  const [editingPost, setEditingPost] = useState<EditingPost | null>(null);
  const [isEditDialogOpen, setIsEditDialogOpen] = useState(false);

  // AI 生成状态
  const [isAIGeneratorOpen, setIsAIGeneratorOpen] = useState(false);

  const [keywordGroups, setKeywordGroups] = useState<KeywordGroup[]>([]);
  const [selectedKeywordGroupId, setSelectedKeywordGroupId] = useState<string>('');
  const [groupKeywordsPreview, setGroupKeywordsPreview] = useState<string>('');

  const { categories } = useCategories();
  const {
    posts,
    loading: postsLoading,
    pagination: postsPagination,
    refetch: refetchPosts,
  } = usePosts(
    selectedCategory || undefined,
    searchQuery || undefined,
    page,
    10,
    undefined,
    { status: 'all' },
  );
  const { templates, loading: templatesLoading } = useTemplates(undefined, page, 10);

  useEffect(() => {
    const loadGroups = async () => {
      try {
        const res = await adminApi.getKeywordGroups();
        const data = (res as { data?: KeywordGroup[] } | undefined)?.data;
        const list = Array.isArray(data) ? data : [];
        setKeywordGroups(list);
      } catch (error) {
        console.error(error);
      }
    };
    loadGroups();
  }, []);

  // 处理删除文章
  const handleDeletePost = async (id: string) => {
    if (!confirm('确定要删除这篇文章吗？')) return;

    try {
      const result = await deletePost(id);
      if (result.success) {
        toast.success('文章已删除');
        refetchPosts();
      } else {
        toast.error(result.error?.message || '删除失败');
      }
    } catch (error) {
      console.error(error);
      toast.error('删除失败');
    }
  };

  // 处理上传模板
  const handleUploadTemplate = async () => {
    toast.info('模板上传功能开发中，请联系管理员开通权限');
    // TODO: 实现模板上传功能
    // const input = document.createElement('input');
    // input.type = 'file';
    // input.accept = '.json,.pdf,.doc,.docx';
    // input.onchange = async (e) => {
    //   const file = e.target.files?.[0];
    //   if (file) {
    //     await adminApi.uploadTemplate(file);
    //     toast.success('模板上传成功');
    //   }
    // };
    // input.click();
  };

  // 处理编辑模板
  const handleEditTemplate = () => {
    toast.info('模板编辑功能开发中');
    // TODO: 打开模板编辑对话框
  };

  // 处理删除模板
  const handleDeleteTemplate = async (id: string) => {
    if (!confirm('确定要删除这个模板吗？')) return;

    try {
      const result = await deleteTemplate(id);
      if (result.success) {
        toast.success('模板已删除');
        // refetchTemplates();
      } else {
        toast.error(result.error?.message || '删除失败');
      }
    } catch {
      toast.error('删除失败');
    }
  };

  // 处理保存文章
  const handleSavePost = useCallback(async () => {
    if (!editingPost?.title_zh || !editingPost?.content_zh) {
      toast.error('标题和内容不能为空');
      return;
    }

    try {
      const payload: Partial<BlogPost> & {
        keywords_text?: string;
        category_id?: string;
      } = { ...editingPost };

      if (typeof payload.keywords_text === 'string') {
        const keywordsArray = payload.keywords_text
          .split(',')
          .map((k: string) => k.trim())
          .filter(Boolean);

        if (keywordsArray.length > 0) {
          payload.keywords = keywordsArray;
        } else {
          payload.keywords = undefined;
        }

        delete payload.keywords_text;
      }

      const result = editingPost.id 
        ? await updatePost(editingPost.id, payload)
        : await createPost(payload);

      if (result.success) {
        toast.success(editingPost.id ? '文章已更新' : '文章已创建');
        setIsEditDialogOpen(false);
        setEditingPost(null);
        refetchPosts();
      } else {
        toast.error(result.error?.message || '保存失败');
      }
    } catch {
      toast.error('保存失败');
    }
  }, [editingPost, refetchPosts]);

  useEffect(() => {
    const handleAdminSave = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'content') return;
      if (isEditDialogOpen && editingPost) {
        handleSavePost();
      }
    };

    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'content') return;
      refetchPosts();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);
    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [isEditDialogOpen, editingPost, handleSavePost, refetchPosts]);

  // 打开编辑对话框
  const openEditDialog = (post?: EditingPost | BlogPost) => {
    if (post) {
      const keywordsText = Array.isArray(post.keywords)
        ? post.keywords.join(', ')
        : '';

      setEditingPost({
        ...post,
        keywords_text: keywordsText,
      });
    } else {
      setEditingPost({
        slug: '',
        title_zh: '',
        summary_zh: '',
        content_zh: '',
        status: 'draft',
        is_featured: false,
        keywords_text: '',
      });
    }
    setIsEditDialogOpen(true);
  };

  return (
    <div className="space-y-6">
      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="mb-6">
          <TabsTrigger value="posts" className="flex items-center gap-2">
            <BookOpen className="h-4 w-4" />
            博客文章
          </TabsTrigger>
          <TabsTrigger value="templates" className="flex items-center gap-2">
            <FileText className="h-4 w-4" />
            简历模板
          </TabsTrigger>
        </TabsList>

        {/* 博客文章管理 */}
        <TabsContent value="posts">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>博客文章</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    管理博客文章，支持草稿和发布状态
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button variant="outline" onClick={() => setIsAIGeneratorOpen(true)}>
                    <Sparkles className="h-4 w-4 mr-2" />
                    AI 生成
                  </Button>
                  <Button onClick={() => openEditDialog()}>
                    <Plus className="h-4 w-4 mr-2" />
                    新建文章
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {/* 筛选栏 */}
              <div className="flex gap-4 mb-6">
                <Input
                  placeholder="搜索文章..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="max-w-sm"
                />
                <select
                  className="border rounded-md px-3 py-2"
                  value={selectedCategory}
                  onChange={(e) => setSelectedCategory(e.target.value)}
                >
                  <option value="">全部分类</option>
                  {categories.map((cat) => (
                    <option key={cat.id} value={cat.slug}>
                      {cat.name_zh}
                    </option>
                  ))}
                </select>
              </div>

              {/* 文章列表 */}
              <div className="space-y-3">
                {posts.length === 0 && !postsLoading && (
                  <div className="text-sm text-muted-foreground py-8 text-center">
                    暂无文章，请点击右上角「新建文章」或使用 AI 生成。
                  </div>
                )}
                {posts.map((post) => (
                  <div 
                    key={post.id} 
                    className="flex items-center justify-between p-4 border rounded-lg hover:bg-gray-50"
                  >
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium truncate">{post.title_zh}</h4>
                        <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                          {post.status === 'published' ? '已发布' : '草稿'}
                        </Badge>
                        {post.is_featured && (
                          <Badge variant="outline" className="text-orange-600">精选</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                        {post.summary_zh}
                      </p>
                      <div className="flex items-center gap-4 mt-2 text-xs text-muted-foreground">
                        <span>{post.category_name}</span>
                        <span>·</span>
                        <span>浏览 {post.view_count}</span>
                        <span>·</span>
                        <span>
                          {(() => {
                            const dateStr = post.published_at || post.created_at;
                            return dateStr ? new Date(dateStr).toLocaleDateString() : '';
                          })()}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-2 ml-4">
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => openEditDialog(post)}
                      >
                        <Edit className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        onClick={() => window.open(`/blog/${post.slug}`, '_blank')}
                      >
                        <ExternalLink className="h-4 w-4" />
                      </Button>
                      <Button 
                        variant="ghost" 
                        size="sm"
                        className="text-red-500"
                        onClick={() => handleDeletePost(post.id)}
                      >
                        <Trash2 className="h-4 w-4" />
                      </Button>
                    </div>
                  </div>
                ))}
              </div>

              {/* 分页 */}
              {postsPagination.totalPages > 1 && (
                <div className="flex items-center justify-center gap-2 mt-6">
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page <= 1}
                    onClick={() => setPage(p => p - 1)}
                  >
                    上一页
                  </Button>
                  <span className="text-sm text-muted-foreground">
                    第 {page} 页，共 {postsPagination.totalPages} 页
                  </span>
                  <Button
                    variant="outline"
                    size="sm"
                    disabled={page >= postsPagination.totalPages}
                    onClick={() => setPage(p => p + 1)}
                  >
                    下一页
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 模板管理 */}
        <TabsContent value="templates">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle>简历模板</CardTitle>
                  <p className="text-sm text-muted-foreground mt-1">
                    管理简历模板库 (共 {templates.length} 个模板)
                    {templatesLoading && ' - 加载中...'}
                    {!templatesLoading && templates.length === 0 && ' - 暂无模板，请执行数据库迁移'}
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    onClick={async () => {
                      try {
                        const response = await fetch('/api/admin/content/templates/seed', {
                          method: 'POST',
                          headers: { 'Content-Type': 'application/json' }
                        });
                        const data = await response.json();
                        if (data.success) {
                          toast.success(data.message);
                          window.location.reload();
                        } else {
                          toast.error(data.error?.message || '同步失败');
                        }
                      } catch {
                        toast.error('同步失败，请检查网络连接');
                      }
                    }}
                  >
                    🌱 同步预设模板
                  </Button>
                  <Button onClick={handleUploadTemplate}>
                    <Plus className="h-4 w-4 mr-2" />
                    上传模板
                  </Button>
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {templatesLoading ? (
                <div className="flex items-center justify-center py-20">
                  <div className="text-center">
                    <div className="animate-spin h-8 w-8 border-4 border-primary border-t-transparent rounded-full mx-auto mb-4"></div>
                    <p className="text-muted-foreground">加载模板中...</p>
                  </div>
                </div>
              ) : templates.length === 0 ? (
                <div className="text-center py-20 bg-muted/30 rounded-lg">
                  <Image className="h-16 w-16 text-muted-foreground mx-auto mb-4" />
                  <h3 className="text-lg font-medium mb-2">暂无模板</h3>
                  <p className="text-sm text-muted-foreground mb-4">
                    数据库中还没有模板数据，请先执行 SQL 迁移
                  </p>
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 max-w-md mx-auto text-left">
                    <p className="text-sm text-amber-800 font-medium mb-2">执行以下命令导入预设模板：</p>
                    <code className="text-xs bg-amber-100 px-2 py-1 rounded block mb-2">
                      psql $DATABASE_URL -f backend/src/database/migrations/008_resume_templates_seed.sql
                    </code>
                    <p className="text-xs text-amber-700">
                      或在后端运行: npm run migrate
                    </p>
                  </div>
                </div>
              ) : (
              <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
                {templates.map((template) => (
                  <Card key={template.id} className="overflow-hidden">
                    <div className="aspect-[3/4] bg-gray-100 relative">
                      {template.thumbnail ? (
                        <img
                          src={template.thumbnail}
                          alt={template.name_zh}
                          className="w-full h-full object-cover"
                        />
                      ) : (
                        <div className="flex items-center justify-center h-full">
                          <Image className="h-12 w-12 text-gray-300" />
                        </div>
                      )}
                      {template.is_premium && (
                        <Badge className="absolute top-2 right-2 bg-yellow-500">
                          付费
                        </Badge>
                      )}
                    </div>
                    <CardContent className="p-4">
                      <h4 className="font-medium">{template.name_zh}</h4>
                      <div className="flex items-center justify-between mt-2">
                        <span className="text-sm text-muted-foreground">
                          ATS {template.ats_score}
                        </span>
                        <span className="text-sm text-muted-foreground">
                          {template.download_count} 下载
                        </span>
                      </div>
                      <div className="flex gap-2 mt-3">
                        <Button
                          variant="ghost"
                          size="sm"
                          className="flex-1"
                          onClick={handleEditTemplate}
                        >
                          <Edit className="h-4 w-4" />
                        </Button>
                        <Button 
                          variant="ghost" 
                          size="sm" 
                          className="flex-1 text-red-500"
                          onClick={() => handleDeleteTemplate(template.id)}
                        >
                          <Trash2 className="h-4 w-4" />
                        </Button>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 编辑对话框 */}
      <Dialog open={isEditDialogOpen} onOpenChange={setIsEditDialogOpen}>
        <DialogContent className="max-w-3xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle>
              {editingPost?.id ? '编辑文章' : '新建文章'}
            </DialogTitle>
          </DialogHeader>
          
          {editingPost && (
            <div className="space-y-4 mt-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>文章 Slug</Label>
                  <Input
                    value={editingPost.slug}
                    onChange={(e) => setEditingPost({...editingPost, slug: e.target.value})}
                    placeholder="article-url-slug"
                  />
                </div>
                <div>
                  <Label>分类</Label>
                  <select
                    className="w-full border rounded-md px-3 py-2"
                    value={editingPost.category_id || ''}
                    onChange={(e) => setEditingPost({...editingPost, category_id: e.target.value})}
                  >
                    <option value="">选择分类</option>
                    {categories.map((cat) => (
                      <option key={cat.id} value={cat.id}>
                        {cat.name_zh}
                      </option>
                    ))}
                  </select>
                </div>
              </div>

              <div>
                <Label>标题</Label>
                <Input
                  value={editingPost.title_zh}
                  onChange={(e) => setEditingPost({...editingPost, title_zh: e.target.value})}
                  placeholder="文章标题"
                />
              </div>

              <div>
                <Label>摘要</Label>
                <Textarea
                  value={editingPost.summary_zh || ''}
                  onChange={(e) => setEditingPost({...editingPost, summary_zh: e.target.value})}
                  placeholder="文章摘要（可选）"
                  rows={2}
                />
              </div>

              <div className="space-y-2">
                <div className="flex items-center justify-between gap-2">
                  <Label>关键词（用逗号分隔）</Label>
                  {keywordGroups.length > 0 && (
                    <div className="flex items-center gap-2">
                      <select
                        className="border rounded-md px-2 py-1 text-xs"
                        value={selectedKeywordGroupId}
                        onChange={(e) => {
                          const value = e.target.value;
                          setSelectedKeywordGroupId(value);
                          if (!value) {
                            setGroupKeywordsPreview('');
                            return;
                          }
                          const group = keywordGroups.find((g) => String(g.id) === value);
                          const keywords = Array.isArray(group?.keywords)
                            ? group.keywords
                            : [];
                          const text = keywords.join(', ');
                          setGroupKeywordsPreview(text);
                        }}
                      >
                        <option value="">选择关键词分组</option>
                        {keywordGroups.map((group) => (
                          <option key={group.id} value={String(group.id)}>
                            {group.name}
                          </option>
                        ))}
                      </select>
                      <Button
                        variant="outline"
                        size="sm"
                        className="h-8 px-2 text-xs"
                        onClick={() => {
                          const group = keywordGroups.find((g) => String(g.id) === selectedKeywordGroupId);
                          if (!group || !Array.isArray(group.keywords) || group.keywords.length === 0) {
                            toast.error('当前分组没有可用关键词');
                            return;
                          }
                          const groupText = group.keywords.join(', ');
                          const existing = typeof editingPost.keywords_text === 'string'
                            ? editingPost.keywords_text
                            : '';
                          const merged = existing
                            ? `${existing.replace(/[,，]\s*$/, '')}, ${groupText}`
                            : groupText;
                          setEditingPost({
                            ...editingPost,
                            keywords_text: merged,
                          });
                          setGroupKeywordsPreview(groupText);
                          toast.success('已插入分组关键词');
                        }}
                        disabled={!selectedKeywordGroupId}
                      >
                        <Search className="h-3 w-3 mr-1" />
                        插入分组关键词
                      </Button>
                    </div>
                  )}
                </div>
                <Input
                  value={editingPost.keywords_text || ''}
                  onChange={(e) =>
                    setEditingPost({
                      ...editingPost,
                      keywords_text: e.target.value,
                    })
                  }
                  placeholder="例如：ATS, 简历优化, 求职技巧"
                />
                <p className="text-xs text-muted-foreground mt-1">
                  建议 3-5 个核心关键词，用于 SEO 与检索
                </p>
                {groupKeywordsPreview && (
                  <p className="text-[11px] text-muted-foreground">
                    分组关键词预览：{groupKeywordsPreview}
                  </p>
                )}
              </div>

              <div>
                <Label>内容（支持 HTML）</Label>
                <Textarea
                  value={editingPost.content_zh}
                  onChange={(e) => setEditingPost({...editingPost, content_zh: e.target.value})}
                  placeholder="文章内容"
                  rows={12}
                  className="font-mono text-sm"
                />
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>封面图片 URL</Label>
                  <Input
                    value={editingPost.cover_image || ''}
                    onChange={(e) => setEditingPost({...editingPost, cover_image: e.target.value})}
                    placeholder="https://..."
                  />
                </div>
                <div>
                  <Label>作者名称</Label>
                  <Input
                    value={editingPost.author_name || ''}
                    onChange={(e) => setEditingPost({...editingPost, author_name: e.target.value})}
                    placeholder="作者名称"
                  />
                </div>
              </div>

              <div className="flex items-center gap-6">
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editingPost.status === 'published'}
                    onCheckedChange={(checked) => 
                      setEditingPost({...editingPost, status: checked ? 'published' : 'draft'})
                    }
                  />
                  <Label>立即发布</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Switch
                    checked={editingPost.is_featured}
                    onCheckedChange={(checked) => 
                      setEditingPost({...editingPost, is_featured: checked})
                    }
                  />
                  <Label>设为精选</Label>
                </div>
              </div>

              <div className="flex justify-end gap-3 pt-4">
                <Button variant="outline" onClick={() => setIsEditDialogOpen(false)}>
                  取消
                </Button>
                <Button onClick={handleSavePost}>
                  <Save className="h-4 w-4 mr-2" />
                  保存
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>

      {/* AI 文章生成对话框 */}
      <Dialog open={isAIGeneratorOpen} onOpenChange={setIsAIGeneratorOpen}>
        <DialogContent className="max-w-2xl max-h-[90vh] overflow-hidden">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              AI 文章生成器
            </DialogTitle>
          </DialogHeader>
          <AIArticleGenerator
            onGenerated={(article) => {
              const isDbPost =
                typeof article.title_zh === 'string' ||
                typeof article.content_zh === 'string';

              if (isDbPost) {
                const editing: EditingPost = {
                  slug: article.slug || '',
                  title_zh: article.title_zh || '',
                  summary_zh: article.summary_zh || article.meta_description || '',
                  content_zh: article.content_zh || '',
                  status: (article.status as BlogPost['status']) || 'draft',
                  is_featured: article.is_featured ?? false,
                  category_id: article.category_id || '',
                  cover_image:
                    (article.images && article.images[0]?.url) || undefined,
                  keywords: article.keywords || [],
                };

                openEditDialog(editing);
                return;
              }

              const language = (article.language as 'zh' | 'en' | 'both') || 'zh';
              const hasBoth = !!article.zh && !!article.en;

              const draft: EditingPost & {
                title_en?: string;
                summary_en?: string;
                content_en?: string;
              } = {
                slug: '',
                title_zh: '',
                title_en: '',
                summary_zh: '',
                summary_en: '',
                content_zh: '',
                content_en: '',
                cover_image: undefined,
                category_id: article.category_id || '',
                keywords: [],
                status: 'draft',
                is_featured: false,
              };

              if (hasBoth && article.zh && article.en) {
                const zh = article.zh;
                const en = article.en;

                draft.slug = zh?.slug ?? '';
                draft.title_zh = zh?.title ?? '';
                draft.summary_zh = zh?.summary || zh?.meta_description || '';
                draft.content_zh = zh?.content ?? '';

                draft.title_en = en?.title ?? '';
                draft.summary_en = en?.summary || en?.meta_description || '';
                draft.content_en = en?.content ?? '';

                draft.cover_image =
                  (zh?.images && zh.images[0]?.url) ||
                  (article.images && article.images[0]?.url) ||
                  undefined;

                draft.keywords = zh?.keywords || [];
              } else {
                const base = article.zh || article.en || article;

                draft.slug = (base.slug as string | undefined) ?? '';

                if (language === 'en') {
                  draft.title_en = base.title ?? '';
                  draft.summary_en = base.summary || base.meta_description || '';
                  draft.content_en = base.content ?? '';
                } else {
                  draft.title_zh = base.title ?? '';
                  draft.summary_zh = base.summary || base.meta_description || '';
                  draft.content_zh = base.content ?? '';
                }

                draft.cover_image =
                  (base.images && base.images[0]?.url) ||
                  (article.images && article.images[0]?.url) ||
                  undefined;

                draft.keywords = base.keywords || [];
              }

              if (Array.isArray(draft.keywords) && draft.keywords.length > 0) {
                draft.keywords_text = draft.keywords.join(', ');
              }

              openEditDialog(draft);
            }}
            onClose={() => setIsAIGeneratorOpen(false)}
            keywordGroups={keywordGroups}
          />
        </DialogContent>
      </Dialog>
    </div>
  );
}
