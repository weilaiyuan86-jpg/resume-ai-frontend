/**
 * 内容质量管理页面
 * Content Quality Management
 */

import { useState, useEffect, useCallback } from 'react';
import {
  CheckCircle,
  AlertTriangle,
  XCircle,
  TrendingUp,
  Clock,
  Search,
  Download,
  RefreshCw,
  Wand2,
  Eye,
  ThumbsUp,
  Share2,
  MessageCircle,
  Trash2,
  Check,
} from 'lucide-react';
import { adminApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Progress } from '@/components/ui/progress';
import { toast } from 'sonner';
import { Checkbox } from '@/components/ui/checkbox';

interface ContentQuality {
  id: string;
  title: string;
  slug: string;
  status: 'draft' | 'published' | 'scheduled';
  qualityScore: number;
  wordCount: number;
  readTimeMinutes: number;
  views: number;
  likes: number;
  shares: number;
  seoScore: number;
  issues: Array<{
    type: 'error' | 'warning' | 'info';
    message: string;
    suggestion?: string;
  }>;
  publishDate: string;
  updatedAt: string;
}

interface QualityStats {
  totalPosts: number;
  averageQualityScore: number;
  averageSeoScore: number;
  postsWithIssues: number;
  topPerformers: ContentQuality[];
  needsImprovement: ContentQuality[];
}

interface AdminComment {
  id: string;
  postId: string;
  slug: string;
  titleZh?: string;
  titleEn?: string;
  authorName?: string;
  content: string;
  isApproved: boolean;
  createdAt: string;
}

export default function ContentQualityManagement() {
  const [loading, setLoading] = useState(true);
  const [stats, setStats] = useState<QualityStats | null>(null);
  const [posts, setPosts] = useState<ContentQuality[]>([]);
  const [filter, setFilter] = useState('all');
  const [searchQuery, setSearchQuery] = useState('');
  const [comments, setComments] = useState<AdminComment[]>([]);
  const [commentStatusFilter, setCommentStatusFilter] = useState<'all' | 'pending' | 'approved'>(
    'all'
  );
  const [commentSearch, setCommentSearch] = useState('');
  const [commentLoading, setCommentLoading] = useState(false);
  const [selectedCommentIds, setSelectedCommentIds] = useState<string[]>([]);

  const loadData = async () => {
    setLoading(true);
    try {
      const [statsRes, postsRes] = await Promise.all([
        adminApi.getContentQualityStats(),
        adminApi.getContentQualityList()
      ]);
      setStats((statsRes.stats || statsRes) as QualityStats);
      setPosts((postsRes.items || []) as ContentQuality[]);
    } catch {
      toast.error('加载数据失败');
    } finally {
      setLoading(false);
    }
  };

  const loadComments = useCallback(async () => {
    try {
      setCommentLoading(true);
      const res = await adminApi.getComments({
        status: commentStatusFilter,
        search: commentSearch || undefined,
        limit: 100,
      });
      setComments((res.items || []) as AdminComment[]);
      setSelectedCommentIds([]);
    } catch {
      toast.error('加载评论列表失败');
    } finally {
      setCommentLoading(false);
    }
  }, [commentStatusFilter, commentSearch]);

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    loadComments();
  }, [loadComments]);

  const handleApproveComment = async (id: string) => {
    try {
      await adminApi.approveComment(id);
      toast.success('评论已通过审核');
      await loadComments();
    } catch {
      toast.error('审核评论失败');
    }
  };

  const handleDeleteComment = async (id: string) => {
    if (!window.confirm('确定要删除这条评论吗？')) {
      return;
    }
    try {
      await adminApi.deleteComment(id);
      toast.success('评论已删除');
      await loadComments();
    } catch {
      toast.error('删除评论失败');
    }
  };

  const toggleSelectAllComments = (checked: boolean) => {
    if (checked) {
      setSelectedCommentIds(comments.map((item) => item.id));
    } else {
      setSelectedCommentIds([]);
    }
  };

  const toggleSelectComment = (id: string, checked: boolean) => {
    setSelectedCommentIds((prev) => {
      if (checked) {
        if (prev.includes(id)) return prev;
        return [...prev, id];
      }
      return prev.filter((item) => item !== id);
    });
  };

  const hasSelection = selectedCommentIds.length > 0;

  const handleBulkApprove = async () => {
    if (!hasSelection) return;
    const pendingIds = comments
      .filter((item) => !item.isApproved && selectedCommentIds.includes(item.id))
      .map((item) => item.id);

    if (pendingIds.length === 0) {
      toast.info('所选评论均已通过，无需重复操作');
      return;
    }

    try {
      await Promise.all(pendingIds.map((id) => adminApi.approveComment(id)));
      toast.success(`已批量通过 ${pendingIds.length} 条评论`);
      await loadComments();
    } catch {
      toast.error('批量通过评论失败，请稍后重试');
    }
  };

  const handleBulkDelete = async () => {
    if (!hasSelection) return;
    if (!window.confirm(`确定要删除选中的 ${selectedCommentIds.length} 条评论吗？该操作不可撤销。`)) {
      return;
    }

    try {
      await Promise.all(selectedCommentIds.map((id) => adminApi.deleteComment(id)));
      toast.success(`已删除 ${selectedCommentIds.length} 条评论`);
      await loadComments();
    } catch {
      toast.error('批量删除评论失败，请稍后重试');
    }
  };

  const filteredPosts = posts.filter(post => {
    const matchesFilter = filter === 'all' || 
      (filter === 'published' && post.status === 'published') ||
      (filter === 'issues' && post.issues.length > 0) ||
      (filter === 'low-score' && post.qualityScore < 70);
    
    const matchesSearch = !searchQuery || 
      post.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
      post.slug.toLowerCase().includes(searchQuery.toLowerCase());
    
    return matchesFilter && matchesSearch;
  });

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getIssueIcon = (type: string) => {
    switch (type) {
      case 'error': return <XCircle className="w-4 h-4 text-red-600" />;
      case 'warning': return <AlertTriangle className="w-4 h-4 text-yellow-600" />;
      default: return <CheckCircle className="w-4 h-4 text-blue-600" />;
    }
  };

  const exportReport = () => {
    const csv = [
      ['标题', '状态', '质量评分', 'SEO 评分', '字数', '阅读时间', '浏览', '点赞', '分享'].join(','),
      ...posts.map(p => 
        [p.title, p.status, p.qualityScore, p.seoScore, p.wordCount, p.readTimeMinutes, p.views, p.likes, p.shares].join(',')
      )
    ].join('\n');

    const blob = new Blob([csv], { type: 'text/csv' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `content-quality-report-${Date.now()}.csv`;
    a.click();
    toast.success('报告已导出');
  };

  const aiOptimize = async (postId: string) => {
    try {
      await adminApi.optimizeContent(postId);
      toast.success('AI 优化完成');
      loadData();
    } catch {
      toast.error('优化失败');
    }
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <RefreshCw className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* 页面标题 */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold">内容质量管理</h2>
          <p className="text-muted-foreground">
            监控和优化所有内容的质量评分、SEO 表现和用户互动数据
          </p>
        </div>
        <div className="flex gap-2">
          <Button variant="outline" onClick={exportReport}>
            <Download className="w-4 h-4 mr-2" />
            导出报告
          </Button>
          <Button onClick={loadData}>
            <RefreshCw className="w-4 h-4 mr-2" />
            刷新
          </Button>
        </div>
      </div>

      {/* 统计卡片 */}
      {stats && (
        <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">总文章数</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.totalPosts}</div>
              <p className="text-xs text-muted-foreground">
                平均质量分：{stats.averageQualityScore.toFixed(1)}
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">平均 SEO 评分</CardTitle>
            </CardHeader>
            <CardContent>
              <div className={`text-2xl font-bold ${getScoreColor(stats.averageSeoScore)}`}>
                {stats.averageSeoScore.toFixed(1)}
              </div>
              <Progress value={stats.averageSeoScore} className="mt-2" />
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">需改进</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.postsWithIssues}</div>
              <p className="text-xs text-muted-foreground">
                篇文章存在问题
              </p>
            </CardContent>
          </Card>

          <Card>
            <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
              <CardTitle className="text-sm font-medium">表现最佳</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-2xl font-bold">{stats.topPerformers.length}</div>
              <p className="text-xs text-muted-foreground">
                质量分 ≥ 80
              </p>
            </CardContent>
          </Card>
        </div>
      )}

      {/* 选项卡 */}
      <Tabs value={filter} onValueChange={setFilter}>
        <div className="flex items-center justify-between">
          <TabsList>
            <TabsTrigger value="all">全部</TabsTrigger>
            <TabsTrigger value="published">已发布</TabsTrigger>
            <TabsTrigger value="issues">有问题</TabsTrigger>
            <TabsTrigger value="low-score">低评分</TabsTrigger>
          </TabsList>

          <div className="flex items-center gap-2">
            <div className="relative">
              <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
              <Input
                placeholder="搜索文章..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="pl-8 w-64"
              />
            </div>
          </div>
        </div>

        <TabsContent value={filter} className="mt-4">
          <Card>
            <CardHeader>
              <CardTitle>文章列表</CardTitle>
              <CardDescription>
                共 {filteredPosts.length} 篇文章
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {filteredPosts.map((post) => (
                  <div
                    key={post.id}
                    className="p-4 border rounded-lg space-y-3"
                  >
                    {/* 标题和状态 */}
                    <div className="flex items-start justify-between">
                      <div className="space-y-1">
                        <div className="flex items-center gap-2">
                          <h3 className="font-bold">{post.title}</h3>
                          <Badge variant={post.status === 'published' ? 'default' : 'secondary'}>
                            {post.status}
                          </Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          /blog/{post.slug}
                        </p>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => aiOptimize(post.id)}
                        >
                          <Wand2 className="w-3 h-3 mr-1" />
                          AI 优化
                        </Button>
                      </div>
                    </div>

                    {/* 评分 */}
                    <div className="grid gap-4 md:grid-cols-3">
                      <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <TrendingUp className="w-3 h-3" />
                          质量评分
                        </div>
                        <div className={`text-lg font-bold ${getScoreColor(post.qualityScore)}`}>
                          {post.qualityScore}
                        </div>
                        <Progress value={post.qualityScore} className="mt-1" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <Eye className="w-3 h-3" />
                          SEO 评分
                        </div>
                        <div className={`text-lg font-bold ${getScoreColor(post.seoScore)}`}>
                          {post.seoScore}
                        </div>
                        <Progress value={post.seoScore} className="mt-1" />
                      </div>

                      <div>
                        <div className="flex items-center gap-2 text-xs text-muted-foreground mb-1">
                          <Clock className="w-3 h-3" />
                          互动数据
                        </div>
                        <div className="flex items-center gap-4 text-sm">
                          <span className="flex items-center gap-1">
                            <Eye className="w-3 h-3" />
                            {post.views}
                          </span>
                          <span className="flex items-center gap-1">
                            <ThumbsUp className="w-3 h-3" />
                            {post.likes}
                          </span>
                          <span className="flex items-center gap-1">
                            <Share2 className="w-3 h-3" />
                            {post.shares}
                          </span>
                        </div>
                      </div>
                    </div>

                    {/* 问题列表 */}
                    {post.issues.length > 0 && (
                      <div className="space-y-2 pt-3 border-t">
                        <div className="text-xs font-medium">问题检测：</div>
                        {post.issues.map((issue, index) => (
                          <div
                            key={index}
                            className="flex items-start gap-2 text-xs"
                          >
                            {getIssueIcon(issue.type)}
                            <div>
                              <span className="font-medium">{issue.message}</span>
                              {issue.suggestion && (
                                <p className="text-muted-foreground mt-0.5">
                                  💡 {issue.suggestion}
                                </p>
                              )}
                            </div>
                          </div>
                        ))}
                      </div>
                    )}

                    {/* 元数据 */}
                    <div className="flex items-center gap-4 text-xs text-muted-foreground pt-3 border-t">
                      <span>字数：{post.wordCount}</span>
                      <span>阅读时间：{post.readTimeMinutes} 分钟</span>
                      <span>更新：{new Date(post.updatedAt).toLocaleDateString('zh-CN')}</span>
                    </div>
                  </div>
                ))}

                {filteredPosts.length === 0 && (
                  <div className="text-center py-8 text-muted-foreground">
                    暂无文章
                  </div>
                )}
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 表现最佳文章 */}
      {stats && stats.topPerformers.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>🏆 表现最佳文章</CardTitle>
            <CardDescription>质量评分最高的 5 篇文章</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.topPerformers.map((post, index) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div className="flex items-center gap-3">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center font-bold text-primary">
                      {index + 1}
                    </div>
                    <div>
                      <div className="font-medium">{post.title}</div>
                      <div className="text-xs text-muted-foreground">
                        {post.views} 浏览 · {post.likes} 点赞
                      </div>
                    </div>
                  </div>
                  <Badge variant="default" className="bg-green-600">
                    {post.qualityScore} 分
                  </Badge>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* 需要改进的文章 */}
      {stats && stats.needsImprovement.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/60">
          <CardHeader>
            <CardTitle className="flex items-center gap-2">
              <AlertTriangle className="w-5 h-5 text-amber-600" />
              需要改进的文章
            </CardTitle>
            <CardDescription>质量评分低于 70 分，建议优化</CardDescription>
          </CardHeader>
          <CardContent>
            <div className="space-y-2">
              {stats.needsImprovement.slice(0, 5).map((post) => (
                <div
                  key={post.id}
                  className="flex items-center justify-between p-3 border rounded-lg"
                >
                  <div>
                    <div className="font-medium">{post.title}</div>
                    <div className="text-xs text-muted-foreground">
                      质量分：{post.qualityScore} · SEO: {post.seoScore}
                    </div>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={() => aiOptimize(post.id)}
                  >
                    <Wand2 className="w-3 h-3 mr-1" />
                    优化
                  </Button>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
          <div className="flex items-center gap-2">
            <MessageCircle className="w-4 h-4" />
            <CardTitle className="text-sm font-medium">评论管理</CardTitle>
          </div>
          <div className="flex items-center gap-2">
            <Button
              size="sm"
              variant={commentStatusFilter === 'all' ? 'default' : 'outline'}
              onClick={() => setCommentStatusFilter('all')}
            >
              全部
            </Button>
            <Button
              size="sm"
              variant={commentStatusFilter === 'pending' ? 'default' : 'outline'}
              onClick={() => setCommentStatusFilter('pending')}
            >
              待审核
            </Button>
            <Button
              size="sm"
              variant={commentStatusFilter === 'approved' ? 'default' : 'outline'}
              onClick={() => setCommentStatusFilter('approved')}
            >
              已通过
            </Button>
          </div>
        </CardHeader>
        <CardContent>
          <div className="flex flex-col gap-3 mb-4">
            <div className="flex items-center justify-between gap-2">
              <p className="text-xs text-muted-foreground">
                最近 {comments.length} 条评论，可按状态筛选并进行审核、删除操作。
              </p>
              <div className="flex items-center gap-2">
                <div className="relative">
                  <Search className="absolute left-2 top-2.5 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="按内容、昵称或文章标题搜索评论"
                    value={commentSearch}
                    onChange={(e) => setCommentSearch(e.target.value)}
                    className="pl-8 w-64"
                  />
                </div>
                <Button
                  size="sm"
                  variant="outline"
                  onClick={loadComments}
                  disabled={commentLoading}
                >
                  {commentLoading && <RefreshCw className="w-3 h-3 mr-1 animate-spin" />}
                  搜索
                </Button>
              </div>
            </div>

            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Checkbox
                  checked={
                    comments.length > 0 &&
                    selectedCommentIds.length === comments.length
                  }
                  onCheckedChange={(checked) =>
                    toggleSelectAllComments(checked === true)
                  }
                />
                <span className="text-xs text-muted-foreground">
                  {selectedCommentIds.length > 0
                    ? `已选择 ${selectedCommentIds.length} 条评论`
                    : '点击左侧复选框可选择评论进行批量操作'}
                </span>
              </div>
              <div className="flex items-center gap-2">
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1"
                  onClick={handleBulkApprove}
                  disabled={!hasSelection}
                >
                  <Check className="w-3 h-3" />
                  批量通过
                </Button>
                <Button
                  size="sm"
                  variant="outline"
                  className="gap-1 text-red-600"
                  onClick={handleBulkDelete}
                  disabled={!hasSelection}
                >
                  <Trash2 className="w-3 h-3" />
                  批量删除
                </Button>
              </div>
            </div>
          </div>

          {commentLoading ? (
            <div className="flex items-center justify-center py-8 text-xs text-muted-foreground">
              <RefreshCw className="w-4 h-4 mr-2 animate-spin" />
              正在加载评论...
            </div>
          ) : comments.length === 0 ? (
            <div className="text-center py-8 text-xs text-muted-foreground">
              暂无符合条件的评论。
            </div>
          ) : (
            <div className="space-y-3">
              {comments.map((item) => (
                <div
                  key={item.id}
                  className="border rounded-md px-3 py-2 text-xs flex flex-col gap-1"
                >
                  <div className="flex items-center justify-between gap-2">
                    <div className="flex items-center gap-2">
                      <Checkbox
                        checked={selectedCommentIds.includes(item.id)}
                        onCheckedChange={(checked) =>
                          toggleSelectComment(item.id, checked === true)
                        }
                      />
                      <span className="font-medium">
                        {item.authorName || '匿名用户'}
                      </span>
                      <Badge variant={item.isApproved ? 'outline' : 'destructive'}>
                        {item.isApproved ? '已通过' : '待审核'}
                      </Badge>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">
                        {new Date(item.createdAt).toLocaleString('zh-CN')}
                      </span>
                      {!item.isApproved && (
                        <Button
                          size="sm"
                          variant="outline"
                          className="h-7 px-2"
                          onClick={() => handleApproveComment(item.id)}
                        >
                          <Check className="w-3 h-3 mr-1" />
                          通过
                        </Button>
                      )}
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 px-2 text-red-600"
                        onClick={() => handleDeleteComment(item.id)}
                      >
                        <Trash2 className="w-3 h-3 mr-1" />
                        删除
                      </Button>
                    </div>
                  </div>
                  <div className="text-muted-foreground">
                    文章：/blog/{item.slug}{' '}
                    {(item.titleZh || item.titleEn) && (
                      <span>
                        （{item.titleZh || item.titleEn}）
                      </span>
                    )}
                  </div>
                  <div className="text-slate-800 whitespace-pre-wrap break-words">
                    {item.content}
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
