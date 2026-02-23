/**
 * AI 文章生成器组件
 * AI Article Generator Component
 */

import { useState } from 'react';
import {
  Sparkles,
  Wand2,
  Loader2,
  Image,
  Send,
  Lightbulb,
  Check,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { toast } from 'sonner';
import { useCategories } from '@/hooks/useContent';

interface GeneratedArticle {
  // 通用字段
  slug?: string;
  title?: string;
  content?: string;
  summary?: string;
  meta_title?: string;
  meta_description?: string;
  keywords?: string[];
  language?: 'zh' | 'en' | 'both';
  category_id?: string;
  status?: 'draft' | 'published';
  is_featured?: boolean;
  title_zh?: string;
  title_en?: string;
  summary_zh?: string;
  summary_en?: string;
  content_zh?: string;
  content_en?: string;
  zh?: {
    slug?: string;
    title?: string;
    summary?: string;
    meta_title?: string;
    meta_description?: string;
    content?: string;
    keywords?: string[];
    images?: Array<{
      url?: string;
      local_path?: string;
      alt?: string;
    }>;
  };
  en?: {
    slug?: string;
    title?: string;
    summary?: string;
    meta_title?: string;
    meta_description?: string;
    content?: string;
    keywords?: string[];
    images?: Array<{
      url?: string;
      local_path?: string;
      alt?: string;
    }>;
  };
  images?: Array<{
    url?: string;
    local_path?: string;
    alt?: string;
  }>;
  faq?: Array<{
    question: string;
    answer: string;
  }>;
  [key: string]: unknown;
}

interface AIGeneratorProps {
  onGenerated: (article: GeneratedArticle) => void;
  onClose: () => void;
  keywordGroups?: {
    id: string | number;
    name: string;
    keywords?: string[];
  }[];
  fullPage?: boolean;
}

export default function AIArticleGenerator({
  onGenerated,
  onClose,
  keywordGroups,
  fullPage = false,
}: AIGeneratorProps) {
  const [step, setStep] = useState<'input' | 'generating' | 'preview'>('input');
  const [topic, setTopic] = useState('');
  const [keywords, setKeywords] = useState('');
  const [categoryId, setCategoryId] = useState('');
  const [language, setLanguage] = useState<'zh' | 'en' | 'both'>('zh');
  const [tone, setTone] = useState('professional');
  const [autoPublish, setAutoPublish] = useState(false);
  const [generateImages, setGenerateImages] = useState(true);
  const [titleIdeas, setTitleIdeas] = useState<string[]>([]);
  const [selectedTitle, setSelectedTitle] = useState('');
  const [generatedArticle, setGeneratedArticle] = useState<GeneratedArticle | null>(null);
  const [loadingTitles, setLoadingTitles] = useState(false);
  const [loadingArticle, setLoadingArticle] = useState(false);
  const [selectedGroupId, setSelectedGroupId] = useState<string>('');

  const { categories } = useCategories();

  const handleGroupChange = (value: string) => {
    setSelectedGroupId(value);
    const group = keywordGroups?.find((g) => String(g.id) === value);
    const groupKeywords = Array.isArray(group?.keywords) ? group?.keywords : [];
    if (groupKeywords.length > 0) {
      setKeywords(groupKeywords.join(', '));
    } else {
      setKeywords('');
    }
  };

  // 生成标题建议
  const generateTitleIdeas = async () => {
    if (!topic) {
      toast.error('请输入文章主题');
      return;
    }

    setLoadingTitles(true);
    try {
      const response = await fetch('/api/admin/content/generate-titles', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic,
          count: 8,
          language: language === 'both' ? 'zh' : language,
        }),
      });

      const data = await response.json();
      if (data.success) {
        setTitleIdeas(data.data);
        toast.success('标题建议已生成');
      } else {
        toast.error(data.error?.message || '生成失败');
      }
    } catch (error) {
      console.error('Failed to generate title ideas:', error);
      toast.error('网络错误');
    } finally {
      setLoadingTitles(false);
    }
  };

  // 生成文章
  const generateArticle = async () => {
    if (!topic || !keywords) {
      toast.error('请填写主题和关键词');
      return;
    }

    setLoadingArticle(true);
    setStep('generating');

    try {
      const response = await fetch('/api/admin/content/generate', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          topic: selectedTitle || topic,
          keywords: keywords.split(',').map(k => k.trim()).filter(Boolean),
          category_id: categoryId || undefined,
          language,
          tone,
          auto_publish: autoPublish,
          generate_images: generateImages,
        }),
      });

      const data = await response.json();
      if (data.success) {
        const isPublished =
          data.published === true || (data.data && data.data.published === true);

        const generatedPayload = isPublished
          ? data.data?.generated || data.data?.article || data.data
          : data.data;

        const enrichedGenerated = {
          ...generatedPayload,
          category_id: categoryId || undefined,
          language,
        };

        setGeneratedArticle(enrichedGenerated);
        setStep('preview');

        if (isPublished && data.data?.article) {
          toast.success('文章已生成并自动发布');
          onGenerated(data.data.article);
        } else {
          toast.success('文章生成成功');
        }
      } else {
        toast.error(data.error?.message || '生成失败');
        setStep('input');
      }
    } catch (error) {
      console.error('Failed to generate article:', error);
      toast.error('网络错误');
      setStep('input');
    } finally {
      setLoadingArticle(false);
    }
  };

  // 确认使用生成的文章
  const confirmUseArticle = () => {
    if (generatedArticle) {
      onGenerated(generatedArticle);
      onClose();
    }
  };

  return (
    <div
      className={
        fullPage
          ? 'space-y-6'
          : 'space-y-6 max-h-[80vh] overflow-y-auto pr-2'
      }
    >
      {step === 'input' && (
        <div className="flex flex-col gap-6">
          <div className="flex-1">
          <div className="space-y-2">
            <Label>文章主题 *</Label>
            <Textarea
              value={topic}
              onChange={(e) => setTopic(e.target.value)}
              placeholder="例如：如何通过 ATS 筛选、面试技巧分享等"
              rows={2}
            />
          </div>

          {/* 生成标题建议 */}
          {topic && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <Label>标题建议</Label>
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={generateTitleIdeas}
                  disabled={loadingTitles}
                >
                  {loadingTitles ? (
                    <Loader2 className="h-4 w-4 animate-spin mr-1" />
                  ) : (
                    <Lightbulb className="h-4 w-4 mr-1" />
                  )}
                  生成建议
                </Button>
              </div>
              
              {titleIdeas.length > 0 && (
                <div className="space-y-2">
                  {titleIdeas.map((title, idx) => (
                    <div
                      key={idx}
                      onClick={() => setSelectedTitle(title)}
                      className={`p-3 rounded-lg border cursor-pointer transition-colors ${
                        selectedTitle === title
                          ? 'border-primary bg-primary/5'
                          : 'border-gray-200 hover:border-gray-300'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        {selectedTitle === title && (
                          <Check className="h-4 w-4 text-primary shrink-0" />
                        )}
                        <span className="text-sm">{title}</span>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}

          {/* 关键词 */}
          <div className="space-y-2">
            <div className="flex items-center justify-between gap-2">
              <Label>关键词 *（用逗号分隔）</Label>
              {keywordGroups && keywordGroups.length > 0 && (
                <div className="flex items-center gap-2">
                  <Select value={selectedGroupId} onValueChange={handleGroupChange}>
                    <SelectTrigger className="h-8 w-[180px]">
                      <SelectValue placeholder="选择关键词分组" />
                    </SelectTrigger>
                    <SelectContent>
                      {keywordGroups.map((group) => (
                        <SelectItem key={group.id} value={String(group.id)}>
                          {group.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>
              )}
            </div>
            <Input
              value={keywords}
              onChange={(e) => setKeywords(e.target.value)}
              placeholder="例如：ATS, 简历优化, 求职技巧"
            />
            <p className="text-xs text-muted-foreground">
              建议 3-5 个核心关键词，用于 SEO 优化
            </p>
          </div>

          {/* 分类 */}
          <div className="space-y-2">
            <Label>文章分类</Label>
            <Select value={categoryId} onValueChange={setCategoryId}>
              <SelectTrigger>
                <SelectValue placeholder="选择分类" />
              </SelectTrigger>
              <SelectContent>
                {categories.map((cat) => (
                  <SelectItem key={cat.id} value={cat.id}>
                    {cat.name_zh}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>

          {/* 语言 */}
          <div className="space-y-2">
            <Label>生成语言</Label>
            <div className="flex gap-2">
              {[
                { value: 'zh', label: '中文', icon: '📝' },
                { value: 'en', label: '英文', icon: '📝' },
                { value: 'both', label: '双语', icon: '🌐' },
              ].map((opt) => (
                <Button
                  key={opt.value}
                  type="button"
                  variant={language === opt.value ? 'default' : 'outline'}
                  className="flex-1"
                  onClick={() => setLanguage(opt.value as typeof language)}
                >
                  <span className="mr-1">{opt.icon}</span>
                  {opt.label}
                </Button>
              ))}
            </div>
          </div>

          {/* 语气 */}
          <div className="space-y-2">
            <Label>文章语气</Label>
            <Select value={tone} onValueChange={setTone}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="professional">专业权威</SelectItem>
                <SelectItem value="casual">轻松易懂</SelectItem>
                <SelectItem value="technical">技术深度</SelectItem>
              </SelectContent>
            </Select>
          </div>

          {/* 高级选项 */}
          <Card className="bg-muted/50">
            <CardContent className="pt-6 space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="flex items-center gap-2">
                    <Image className="h-4 w-4" />
                    自动配图
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    使用 AI 根据文章主题生成配图（DALL-E 3）
                  </p>
                </div>
                <Switch checked={generateImages} onCheckedChange={setGenerateImages} />
              </div>

              <div className="flex items-center justify-between">
                <div>
                  <Label className="flex items-center gap-2 text-orange-600">
                    <Send className="h-4 w-4" />
                    自动发布
                  </Label>
                  <p className="text-xs text-muted-foreground">
                    生成后直接发布，无需审核
                  </p>
                </div>
                <Switch checked={autoPublish} onCheckedChange={setAutoPublish} />
              </div>
            </CardContent>
          </Card>

          {/* 生成按钮 */}
          <Button
            onClick={generateArticle}
            disabled={loadingArticle || !topic || !keywords}
            className="w-full"
            size="lg"
          >
            {loadingArticle ? (
              <>
                <Loader2 className="h-5 w-5 animate-spin mr-2" />
                正在生成中...（约 30-60 秒）
              </>
            ) : (
              <>
                <Wand2 className="h-5 w-5 mr-2" />
                开始生成文章
              </>
            )}
          </Button>
          </div>
        </div>
      )}

      {step === 'generating' && (
        <div className="py-12 text-center space-y-4">
          <div className="relative inline-block">
            <div className="w-16 h-16 border-4 border-primary/20 border-t-primary rounded-full animate-spin" />
            <Sparkles className="absolute inset-0 m-auto h-6 w-6 text-primary" />
          </div>
          <h3 className="text-lg font-semibold">AI 正在创作文章...</h3>
          <p className="text-muted-foreground max-w-sm mx-auto">
            正在根据 SEO/GEO 最佳实践生成优化内容，包括标题、正文、FAQ 和关键词布局
          </p>
          <div className="flex justify-center gap-2 text-sm text-muted-foreground">
            <Badge variant="outline">分析关键词</Badge>
            <Badge variant="outline">构建大纲</Badge>
            <Badge variant="outline">生成内容</Badge>
            <Badge variant="outline">优化 SEO</Badge>
          </div>
        </div>
      )}

      {step === 'preview' && generatedArticle && (
        <div className="space-y-4">
          <div className="bg-green-50 border border-green-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-green-800">
              <Check className="h-5 w-5" />
              <span className="font-medium">文章生成成功！</span>
            </div>
            <p className="text-sm text-green-700 mt-1">
              {autoPublish 
                ? '文章已自动发布到您的博客' 
                : '请审核内容后选择是否使用'}
            </p>
          </div>

          <Card>
            <CardHeader>
              <CardTitle className="text-lg">{generatedArticle.title || generatedArticle.zh?.title}</CardTitle>
              <CardDescription>
                字数：{(generatedArticle.content || generatedArticle.zh?.content)?.length || 0} 字符
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {/* SEO 信息 */}
              <div className="space-y-2 text-sm">
                <div className="p-2 bg-gray-50 rounded">
                  <span className="text-muted-foreground">Meta Title:</span>
                  <p>{generatedArticle.meta_title || generatedArticle.zh?.meta_title}</p>
                </div>
                <div className="p-2 bg-gray-50 rounded">
                  <span className="text-muted-foreground">Meta Description:</span>
                  <p>{generatedArticle.meta_description || generatedArticle.zh?.meta_description}</p>
                </div>
              </div>

              {/* 关键词 */}
              <div>
                <span className="text-sm text-muted-foreground">关键词：</span>
                <div className="flex flex-wrap gap-1 mt-1">
                  {(generatedArticle.keywords || generatedArticle.zh?.keywords)?.map((kw: string) => (
                    <Badge key={kw} variant="secondary">{kw}</Badge>
                  ))}
                </div>
              </div>

              {/* 内容预览 */}
              <div>
                <span className="text-sm text-muted-foreground">内容预览：</span>
                <div 
                  className="mt-2 p-3 bg-gray-50 rounded text-sm line-clamp-6"
                  dangerouslySetInnerHTML={{ 
                    __html: (generatedArticle.content || generatedArticle.zh?.content)?.substring(0, 500) + '...' 
                  }}
                />
              </div>

              {/* AI 生成配图 */}
              {generateImages && generatedArticle.images && (
                <div>
                  <span className="text-sm text-muted-foreground">AI 生成配图：</span>
                  <div className="grid grid-cols-3 gap-2 mt-2">
                    {generatedArticle.images.map((img, idx) => (
                      <div key={idx} className="aspect-video bg-gray-100 rounded overflow-hidden relative group">
                        <img 
                          src={img.url || img.local_path} 
                          alt={img.alt || generatedArticle.title}
                          className="w-full h-full object-cover"
                          onError={(e) => {
                            (e.target as HTMLImageElement).src = 'https://via.placeholder.com/400x300?text=AI+Image';
                          }}
                        />
                        <div className="absolute inset-0 bg-black/50 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
                          <span className="text-white text-xs text-center px-2">{img.alt || 'AI 生成'}</span>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* FAQ 预览 */}
              {generatedArticle.faq && generatedArticle.faq.length > 0 && (
                <div>
                  <span className="text-sm text-muted-foreground">FAQ 预览：</span>
                  <div className="mt-2 space-y-2">
                    {generatedArticle.faq.slice(0, 2).map((item, idx) => (
                      <div key={idx} className="p-2 bg-gray-50 rounded text-sm">
                        <p className="font-medium">Q: {item.question}</p>
                        <p className="text-muted-foreground mt-1">A: {item.answer.substring(0, 100)}...</p>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          <div className="flex gap-3">
            <Button variant="outline" onClick={() => setStep('input')} className="flex-1">
              重新生成
            </Button>
            <Button onClick={confirmUseArticle} className="flex-1">
              <Check className="h-4 w-4 mr-2" />
              使用此文章
            </Button>
          </div>
        </div>
      )}
    </div>
  );
}
