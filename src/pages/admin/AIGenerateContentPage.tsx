import { useEffect, useState, useCallback } from 'react';
import { Wand2, Sparkles } from 'lucide-react';
import AIArticleGenerator from '@/components/AIArticleGenerator';
import { adminApi } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { toast } from 'sonner';

type KeywordGroup = {
  id: string | number;
  name: string;
  keywords?: string[];
};

export default function AIGenerateContentPage() {
  const [keywordGroups, setKeywordGroups] = useState<KeywordGroup[]>([]);

  const loadGroups = useCallback(async () => {
    try {
      const res = await adminApi.getKeywordGroups();
      const source =
        Array.isArray(res) ? res : (res as { data?: KeywordGroup[] } | null)?.data;
      const list = Array.isArray(source) ? source : [];
      setKeywordGroups(list);
    } catch (error) {
      console.error(error);
    }
  }, []);

  useEffect(() => {
    const timer = setTimeout(() => {
      void loadGroups();
    }, 0);
    return () => clearTimeout(timer);
  }, [loadGroups]);

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'ai-content') return;
      loadGroups();
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [loadGroups]);

  const handleGenerated = (article: { slug?: string } | null | undefined) => {
    const slug = article?.slug;
    if (slug) {
      toast.success('AI 文章已生成，可在内容管理中查看或编辑');
    } else {
      toast.success('AI 文章草稿已生成，可复制内容到博客文章中');
    }
  };

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <Card>
        <CardHeader>
          <CardTitle>使用教程与推荐内容生产流程</CardTitle>
          <CardDescription>
            建议先通过「关键词研究」筛选并分组，再在此处批量生成文章
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <ol className="list-decimal list-inside space-y-2 text-sm text-muted-foreground">
            <li>在「关键词研究」页面围绕核心主题执行研究，并使用「保存到分组」功能为高价值关键词创建分组。</li>
            <li>回到本页，选择左侧的关键词分组或手动输入主题和目标读者画像。</li>
            <li>根据需要设置文章结构、语气风格和字数范围，然后点击生成。</li>
            <li>生成完成后，可选择直接创建站内文章（用于 SEO/博客），或复制内容到其他渠道（如社交媒体、邮件）。</li>
            <li>建议每个关键词分组先生成 1~3 篇核心长文，再拆分为短内容，用于引流和内链布局。</li>
          </ol>
          <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
            <li>关键词分组越清晰，生成的文章越聚焦，利于后续做专题页和系列内容。</li>
            <li>尽量在标题、副标题中自然融入主关键词和 1~2 个长尾词，避免堆砌。</li>
            <li>对于对转化要求高的内容（如付费服务页面），建议人工二次润色和补充真实案例。</li>
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader className="flex flex-col gap-3 sm:flex-row sm:items-center sm:justify-between">
          <div className="space-y-1.5">
            <CardTitle className="flex items-center gap-2">
              <Wand2 className="h-5 w-5 text-primary" />
              AI 文章生成
            </CardTitle>
            <CardDescription>
              基于主题和关键词自动生成博客文章内容，可选择自动发布或生成草稿。
            </CardDescription>
          </div>
          <div className="flex items-center gap-2">
            <Badge variant="outline" className="gap-1">
              <Sparkles className="h-3 w-3" />
              AI 内容助手
            </Badge>
          </div>
        </CardHeader>
        <CardContent>
          <AIArticleGenerator
            onGenerated={handleGenerated}
            onClose={() => {}}
            keywordGroups={keywordGroups}
            fullPage
          />
        </CardContent>
      </Card>
    </div>
  );
}
