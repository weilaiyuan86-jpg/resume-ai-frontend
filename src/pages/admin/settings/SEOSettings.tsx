/**
 * SEO 设置组件
 * SEO Settings Component
 * 
 * 支持中文和英文独立的 SEO 配置
 */

import { Controller } from 'react-hook-form';
import { FileText, HelpCircle } from 'lucide-react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Separator } from '@/components/ui/separator';
import type { UseFormReturn } from 'react-hook-form';
import type { SystemSettings } from '@/schemas/admin';

interface SEOSettingsProps {
  form: UseFormReturn<SystemSettings>;
}

export function SEOSettings({ form }: SEOSettingsProps) {
  return (
    <Card className="mt-6">
      <CardHeader>
        <CardTitle className="flex items-center gap-2">
          <FileText className="h-5 w-5" />
          SEO 设置
        </CardTitle>
        <CardDescription>
          配置中文和英文页面的 SEO 信息
        </CardDescription>
      </CardHeader>
      <CardContent className="space-y-6">
        {/* 中文 SEO */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-red-100 text-red-700">
              🇨🇳 中文
            </Badge>
            <h4 className="font-semibold">中文页面 SEO</h4>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-title">网站标题（中文）</Label>
            <Controller
              name="siteTitle"
              control={form.control}
              render={({ field }) => (
                <Input {...field} value={field.value || ''} placeholder="不超过 60 个字符" />
              )}
            />
            <p className="text-sm text-muted-foreground">
              显示在浏览器标签页和搜索引擎结果中（中文版）
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-description">网站描述（中文）</Label>
            <Controller
              name="siteDescription"
              control={form.control}
              render={({ field }) => (
                <Input {...field} value={field.value || ''} placeholder="不超过 160 个字符" />
              )}
            />
            <p className="text-sm text-muted-foreground">
              搜索引擎结果页面显示的摘要信息（中文版）
            </p>
          </div>
        </div>

        <Separator />

        {/* 英文 SEO */}
        <div className="space-y-4">
          <div className="flex items-center gap-2">
            <Badge variant="secondary" className="bg-blue-100 text-blue-700">
              🇺🇸 英文
            </Badge>
            <h4 className="font-semibold">English Pages SEO</h4>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-title-en">Site Title (English)</Label>
            <Controller
              name="siteTitleEn"
              control={form.control}
              render={({ field }) => (
                <Input {...field} value={field.value || ''} placeholder="Max 60 characters" />
              )}
            />
            <p className="text-sm text-muted-foreground">
              Displayed in browser tabs and search engine results (English version)
            </p>
          </div>
          <div className="space-y-2">
            <Label htmlFor="site-description-en">Site Description (English)</Label>
            <Controller
              name="siteDescriptionEn"
              control={form.control}
              render={({ field }) => (
                <Input {...field} value={field.value || ''} placeholder="Max 160 characters" />
              )}
            />
            <p className="text-sm text-muted-foreground">
              Meta description for search engine results (English version)
            </p>
          </div>
        </div>

        <Separator />

        {/* SEO 工具 */}
        <div className="flex items-center gap-6 pt-2">
          <div className="flex items-center gap-2">
            <Controller
              name="enableSitemap"
              control={form.control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label>生成 Sitemap</Label>
          </div>
          <div className="flex items-center gap-2">
            <Controller
              name="enableRobots"
              control={form.control}
              render={({ field }) => (
                <Switch checked={field.value} onCheckedChange={field.onChange} />
              )}
            />
            <Label>生成 Robots.txt</Label>
          </div>
        </div>

        {/* SEO 优化建议 */}
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <h4 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
            <HelpCircle className="h-4 w-4" />
            SEO 优化建议
          </h4>
          <ul className="space-y-1 text-sm text-blue-800">
            <li>• <strong>标题优化：</strong>包含核心关键词，控制在 60 字符以内</li>
            <li>• <strong>描述优化：</strong>简洁明了，包含主要功能点，控制在 160 字符以内</li>
            <li>• <strong>中英文独立：</strong>中英文版本应分别优化，符合各自语言习惯</li>
            <li>• <strong>关键词布局：</strong>在标题和描述中自然融入关键词</li>
          </ul>
        </div>
      </CardContent>
    </Card>
  );
}
