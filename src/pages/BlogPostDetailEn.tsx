/**
 * 博客文章详情页
 * Blog Post Detail Page with Comments and Share
 */

import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { ArrowLeft, Clock, Calendar, User, Tag, MessageSquare, ThumbsUp, Eye } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Avatar, AvatarFallback, AvatarImage } from '@/components/ui/avatar';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { OptimizedImage } from '@/components/OptimizedImage';
import { CommentSystem } from '@/components/CommentSystem';
import { toast } from 'sonner';

interface BlogPost {
  id: string;
  slug: string;
  title_zh: string;
  title_en: string;
  content_zh: string;
  content_en: string;
  summary_zh: string;
  summary_en: string;
  cover_image: string;
  author_name: string;
  author_avatar: string;
  author_bio: string;
  published_at: string;
  created_at: string;
  view_count: number;
  like_count: number;
  comment_count: number;
  keywords: string[];
  category_name: string;
  category_name_en: string;
}

export default function BlogPostDetail() {
  const { slug } = useParams<{ slug: string }>();
  const navigate = useNavigate();
  const [post, setPost] = useState<BlogPost | null>(null);
  const [loading, setLoading] = useState(true);
  const [liked, setLiked] = useState(false);

  useEffect(() => {
    if (!slug) return;

    const fetchPost = async () => {
      try {
        const response = await fetch(`/api/content/posts/${slug}`);
        if (response.ok) {
          const result = await response.json();
          setPost(result.data);
        } else {
          toast.error('文章不存在');
          navigate('/blog');
        }
      } catch (error) {
        console.error('Failed to fetch post:', error);
        toast.error('加载失败');
      } finally {
        setLoading(false);
      }
    };

    fetchPost();
  }, [slug, navigate]);

  if (loading) {
    return (
      <div className="min-h-screen bg-gray-50">
        <NavigationEn />
        <div className="max-w-4xl mx-auto px-4 py-16">
          <div className="animate-pulse space-y-4">
            <div className="h-8 bg-gray-200 rounded w-3/4"></div>
            <div className="h-4 bg-gray-200 rounded w-1/2"></div>
            <div className="h-96 bg-gray-200 rounded"></div>
          </div>
        </div>
        <FooterEn />
      </div>
    );
  }

  if (!post) {
    return null;
  }

  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const summary = post.summary_en || post.summary_zh;
  const title = post.title_en || post.title_zh;
  const contentHtml = post.content_en || post.content_zh;

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>
          {title} | EvalShare
        </title>
        <meta
          name="description"
          content={summary}
        />
        <meta
          name="keywords"
          content={post.keywords?.join(', ') || ''}
        />
        <meta property="og:title" content={title} />
        <meta property="og:description" content={summary} />
        <meta property="og:image" content={post.cover_image} />
        <meta property="og:type" content="article" />
        <meta property="og:url" content={currentUrl} />
      </Helmet>

      <NavigationEn />

      <main className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        {/* 返回按钮 */}
        <Button
          variant="ghost"
          onClick={() => navigate('/blog')}
          className="mb-6"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back to Blog
        </Button>

        {/* 文章标题 */}
        <article className="bg-white rounded-lg shadow-sm p-6 md:p-10 mb-8">
          {/* 分类和标签 */}
          <div className="flex items-center gap-4 mb-6 flex-wrap">
            <Badge className="bg-brand-orange">
              {post?.category_name_en || post?.category_name || ''}
            </Badge>
            {post.keywords?.slice(0, 3).map((keyword, index) => (
              <Badge key={index} variant="outline">
                <Tag className="w-3 h-3 mr-1" />
                {keyword}
              </Badge>
            ))}
          </div>

          {/* 标题 */}
          <h1 className="text-3xl md:text-4xl font-bold mb-6">
            {title}
          </h1>

          {/* 元信息 */}
          <div className="flex items-center gap-6 text-sm text-gray-500 mb-8 flex-wrap">
            <div className="flex items-center gap-2">
              <Avatar className="w-6 h-6">
                <AvatarImage src={post!.author_avatar} />
                <AvatarFallback>{post!.author_name?.[0] || 'A'}</AvatarFallback>
              </Avatar>
              <span className="flex items-center gap-1">
                <User className="w-4 h-4" />
                {post!.author_name || 'EvalShare Team'}
              </span>
            </div>
            <div className="flex items-center gap-1">
              <Calendar className="w-4 h-4" />
              {new Date(post!.published_at || post.created_at).toLocaleDateString()}
            </div>
            <div className="flex items-center gap-1">
              <Clock className="w-4 h-4" />
              {Math.ceil((post!.content_zh?.length || 1000) / 500)} min read
            </div>
            <div className="flex items-center gap-1">
              <Eye className="w-4 h-4" />
              {post.view_count || 0}
            </div>
            <div className="flex items-center gap-1">
              <MessageSquare className="w-4 h-4" />
              {post.comment_count || 0}
            </div>
          </div>

          {/* 封面图 */}
          {post.cover_image && (
            <div className="mb-8 rounded-lg overflow-hidden">
              <OptimizedImage
                src={post.cover_image}
                alt={title}
                className="w-full h-auto"
              />
            </div>
          )}

          {/* 摘要 */}
          {summary && (
            <div className="bg-gray-50 border-l-4 border-brand-orange p-4 mb-8">
              <p className="text-gray-700 italic">
                {summary}
              </p>
            </div>
          )}

          {/* 正文 */}
          <div 
            className="prose prose-lg max-w-none mb-8"
            dangerouslySetInnerHTML={{
              __html: contentHtml
            }}
          />

          {/* 点赞 */}
          <div className="flex items-center justify-between pt-8 border-t">
            <Button
              variant={liked ? 'default' : 'outline'}
              onClick={() => {
                setLiked(!liked);
                toast.success(liked ? '已取消点赞' : '感谢点赞');
              }}
            >
              <ThumbsUp className="w-4 h-4 mr-2" />
              {liked ? '已点赞' : '点赞'} ({(post.like_count || 0) + (liked ? 1 : 0)})
            </Button>
          </div>
        </article>

        <section className="bg-white rounded-lg shadow-sm p-6 md:p-10 mb-8">
          <div className="flex items-center gap-2 mb-6">
            <MessageSquare className="w-5 h-5" />
            <h2 className="text-xl font-bold">
              Comments
            </h2>
          </div>
          <CommentSystem slug={post.slug} postId={post.id} />
        </section>

        {/* 相关文章推荐 */}
        <section className="bg-white rounded-lg shadow-sm p-6 md-p-10">
          <h2 className="text-xl font-bold mb-6">
            Related Articles
          </h2>
          <div className="grid md:grid-cols-2 gap-4">
            {post.keywords?.slice(0, 2).map((keyword, index) => (
              <Link
                key={index}
                to={`/blog?tag=${keyword}`}
                className="p-4 border rounded-lg hover:bg-gray-50 transition-colors"
              >
                <div className="flex items-center gap-2 text-sm text-gray-500 mb-2">
                  <Tag className="w-4 h-4" />
                  {keyword}
                </div>
                <h3 className="font-medium hover:text-brand-orange transition-colors">
                  View more articles →
                </h3>
              </Link>
            ))}
          </div>
        </section>
      </main>

      <FooterEn />
    </div>
  );
}
