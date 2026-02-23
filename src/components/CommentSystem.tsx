import { useCallback, useEffect, useState } from 'react';
import { Loader2, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Input } from '@/components/ui/input';
import { useAuth } from '@/contexts/auth-core';
import { toast } from 'sonner';

interface CommentItem {
  id: string;
  author_name: string;
  content: string;
  created_at: string;
}

interface CommentSystemProps {
  slug: string;
  postId: string;
}

export function CommentSystem({ slug, postId }: CommentSystemProps) {
  const { isLoggedIn, user } = useAuth();
  const [comments, setComments] = useState<CommentItem[]>([]);
  const [loading, setLoading] = useState(false);
  const [submitting, setSubmitting] = useState(false);
  const [content, setContent] = useState('');
  const [authorName, setAuthorName] = useState('');

  const loadComments = useCallback(async () => {
    try {
      setLoading(true);
      const res = await fetch(`/api/content/posts/${slug}/comments`);
      if (!res.ok) {
        throw new Error('加载评论失败');
      }
      const json = await res.json();
      setComments(json.data || []);
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error && typeof (error as { message?: string }).message === 'string'
          ? (error as { message?: string }).message || '加载评论失败'
          : '加载评论失败';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  }, [slug]);

  useEffect(() => {
    if (!slug) return;
    loadComments();
  }, [slug, loadComments]);

  useEffect(() => {
    if (isLoggedIn && user && typeof user.name === 'string' && user.name) {
      setAuthorName(user.name);
    }
  }, [isLoggedIn, user]);

  const handleSubmit = async () => {
    if (!content.trim()) {
      toast.error('评论内容不能为空');
      return;
    }
    try {
      setSubmitting(true);
      const res = await fetch(`/api/content/posts/${slug}/comments`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          postId,
          content: content.trim(),
          authorName: authorName.trim() || undefined,
        }),
      });
      const json = await res.json();
      if (!res.ok || !json.success) {
        throw new Error(json.error?.message || '提交评论失败');
      }
      toast.success('评论已发布');
      setContent('');
      await loadComments();
    } catch (error: unknown) {
      const message =
        error && typeof error === 'object' && 'message' in error && typeof (error as { message?: string }).message === 'string'
          ? (error as { message?: string }).message || '提交评论失败'
          : '提交评论失败';
      toast.error(message);
    } finally {
      setSubmitting(false);
    }
  };

  return (
    <div className="space-y-4">
      <div className="flex items-start gap-3">
        <MessageCircle className="w-5 h-5 mt-1 text-brand-orange" />
        <div className="flex-1 space-y-2">
          <Textarea
            value={content}
            onChange={(e) => setContent(e.target.value)}
            placeholder="写下你的想法，与其他读者交流"
            className="min-h-[80px]"
          />
          {!isLoggedIn && (
            <Input
              value={authorName}
              onChange={(e) => setAuthorName(e.target.value)}
              placeholder="昵称（可选）"
              className="max-w-xs"
            />
          )}
          <div className="flex items-center justify-between text-xs text-muted-foreground">
            <span>
              {isLoggedIn
                ? `以 ${user?.name || '已登录用户'} 身份评论`
                : '未登录状态下评论会以昵称显示'}
            </span>
            <Button
              size="sm"
              onClick={handleSubmit}
              disabled={submitting}
            >
              {submitting && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              发表评论
            </Button>
          </div>
        </div>
      </div>

      <div className="border-t pt-4 space-y-3">
        {loading ? (
          <div className="flex items-center justify-center py-4 text-xs text-muted-foreground">
            <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            正在加载评论...
          </div>
        ) : comments.length === 0 ? (
          <p className="text-xs text-muted-foreground">还没有评论，快来抢沙发吧。</p>
        ) : (
          comments.map((item) => (
            <div key={item.id} className="text-sm space-y-1 border-b last:border-b-0 pb-3 last:pb-0">
              <div className="flex items-center justify-between">
                <span className="font-medium text-slate-800">
                  {item.author_name || '匿名用户'}
                </span>
                <span className="text-xs text-muted-foreground">
                  {new Date(item.created_at).toLocaleString('zh-CN')}
                </span>
              </div>
              <p className="text-slate-700 whitespace-pre-wrap break-words">
                {item.content}
              </p>
            </div>
          ))
        )}
      </div>
    </div>
  );
}
