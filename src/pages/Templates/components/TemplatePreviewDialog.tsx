import { memo } from 'react';
import { Check, Sparkles, Star, Download, Calendar, Users } from 'lucide-react';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Template } from '../types/template';
import type { IndustryFilter } from '../types/template';

interface TemplatePreviewDialogProps {
  template: Template | null;
  isUsed: boolean;
  industryFilters: IndustryFilter[];
  isEnglish: boolean;
  onClose: () => void;
  onUse: (templateId: string) => void;
}

// 获取 ATS 分数颜色
function getATSColor(score: number): string {
  if (score >= 95) return 'bg-green-500';
  if (score >= 90) return 'bg-blue-500';
  if (score >= 85) return 'bg-yellow-500';
  return 'bg-orange-500';
}

export const TemplatePreviewDialog = memo(function TemplatePreviewDialog({
  template,
  isUsed,
  industryFilters,
  isEnglish,
  onClose,
  onUse,
}: TemplatePreviewDialogProps) {
  if (!template) return null;

  const industryName = industryFilters.find((i) => i.id === template.industry)?.[isEnglish ? 'nameEn' : 'name'] ||
    (isEnglish ? 'Tech' : '技术岗');

  const tags = isEnglish ? template.tagsEn : template.tags;
  const features = isEnglish ? template.featuresEn : template.features;
  const suitableFor = isEnglish ? template.suitableForEn : template.suitableFor;

  return (
    <Dialog open={!!template} onOpenChange={onClose}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-auto">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          {/* Left: Large Preview */}
          <div className="bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 rounded-xl p-4">
            <img
              src={template.previewImage}
              alt={isEnglish ? template.nameEn : template.name}
              className="w-full rounded-lg shadow-lg"
            />
          </div>

          {/* Right: Details */}
          <div className="space-y-4">
            <DialogHeader>
              <div className="flex items-center gap-3 flex-wrap">
                <DialogTitle>{isEnglish ? template.nameEn : template.name}</DialogTitle>
                <Badge className={`${getATSColor(template.atsScore)} text-white`}>
                  ATS {template.atsScore}
                </Badge>
                {template.isNew && (
                  <Badge className="bg-blue-500 text-white">NEW</Badge>
                )}
                {template.isPopular && (
                  <Badge className="bg-orange-500 text-white">HOT</Badge>
                )}
              </div>
              <DialogDescription className="pt-2">
                {isEnglish ? template.descriptionEn : template.description}
              </DialogDescription>
            </DialogHeader>

            {/* Quick Stats */}
            <div className="grid grid-cols-3 gap-4 py-4 border-y">
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-amber-500 mb-1">
                  <Star className="w-4 h-4 fill-current" />
                  <span className="font-bold">{template.atsScore}</span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {isEnglish ? 'ATS Score' : 'ATS 评分'}
                </span>
              </div>
              <div className="text-center border-x">
                <div className="flex items-center justify-center gap-1 text-primary mb-1">
                  <Download className="w-4 h-4" />
                  <span className="font-bold">
                    {(template.downloadCount / 1000).toFixed(1)}k
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {isEnglish ? 'Downloads' : '下载次数'}
                </span>
              </div>
              <div className="text-center">
                <div className="flex items-center justify-center gap-1 text-muted-foreground mb-1">
                  <Calendar className="w-4 h-4" />
                  <span className="font-bold text-foreground">
                    {new Date(template.updatedAt).toLocaleDateString(
                      isEnglish ? 'en-US' : 'zh-CN',
                      { month: 'short', year: 'numeric' }
                    )}
                  </span>
                </div>
                <span className="text-xs text-muted-foreground">
                  {isEnglish ? 'Updated' : '更新日期'}
                </span>
              </div>
            </div>

            {/* Industry & Tags */}
            <div className="space-y-3">
              <div className="flex items-center gap-2">
                <span className="text-sm text-muted-foreground">
                  {isEnglish ? 'Industry:' : '行业:'}
                </span>
                <Badge variant="outline">{industryName}</Badge>
              </div>
              <div className="flex flex-wrap gap-2">
                {tags.map((tag) => (
                  <span
                    key={tag}
                    className="text-xs px-2 py-1 bg-muted text-muted-foreground rounded"
                  >
                    {tag}
                  </span>
                ))}
              </div>
            </div>

            {/* Suitable For */}
            <div>
              <h4 className="font-medium mb-2 flex items-center gap-2">
                <Users className="w-4 h-4" />
                {isEnglish ? 'Suitable for' : '适用职位'}
              </h4>
              <div className="flex flex-wrap gap-2">
                {suitableFor.map((job) => (
                  <Badge key={job} variant="secondary">
                    {job}
                  </Badge>
                ))}
              </div>
            </div>

            {/* Features */}
            <div>
              <h4 className="font-medium mb-2">{isEnglish ? 'Features' : '功能特性'}</h4>
              <ul className="space-y-1">
                {features.map((feature, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                    {feature}
                  </li>
                ))}
              </ul>
            </div>

            {/* Action Buttons */}
            <div className="pt-4 flex gap-3">
              <Button
                className="flex-1 gap-2"
                onClick={() => onUse(template.id)}
                disabled={isUsed}
              >
                {isUsed ? (
                  <>
                    <Check className="w-4 h-4" />
                    {isEnglish ? 'Already Used' : '已使用'}
                  </>
                ) : (
                  <>
                    <Sparkles className="w-4 h-4" />
                    {isEnglish ? 'Use This Template' : '使用此模板'}
                  </>
                )}
              </Button>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
});
