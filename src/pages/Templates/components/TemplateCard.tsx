import { memo, useCallback } from 'react';
import { Eye, Check } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import type { Template } from '../types/template';
import type { IndustryFilter } from '../types/template';

interface TemplateCardProps {
  template: Template;
  isUsed: boolean;
  industryFilters: IndustryFilter[];
  isEnglish: boolean;
  onPreview: (template: Template) => void;
  onUse: (templateId: string) => void;
}

// 获取 ATS 分数颜色
function getATSColor(score: number): string {
  if (score >= 95) return 'bg-green-500';
  if (score >= 90) return 'bg-blue-500';
  if (score >= 85) return 'bg-yellow-500';
  return 'bg-orange-500';
}

function getATSTextColor(score: number): string {
  if (score >= 95) return 'text-green-600';
  if (score >= 90) return 'text-blue-600';
  if (score >= 85) return 'text-yellow-600';
  return 'text-orange-600';
}

export const TemplateCard = memo(function TemplateCard({
  template,
  isUsed,
  industryFilters,
  isEnglish,
  onPreview,
  onUse,
}: TemplateCardProps) {
  const handleKeyDown = useCallback(
    (e: React.KeyboardEvent) => {
      if (e.key === 'Enter' || e.key === ' ') {
        e.preventDefault();
        onPreview(template);
      }
    },
    [onPreview, template]
  );

  const industryName = industryFilters.find((i) => i.id === template.industry)?.[isEnglish ? 'nameEn' : 'name'] ||
    (isEnglish ? 'Tech' : '技术岗');

  return (
    <article
      className="template-card bg-card rounded-xl border shadow-sm overflow-hidden hover:shadow-lg transition-all duration-300 group"
      role="button"
      tabIndex={0}
      aria-label={`${isEnglish ? template.nameEn : template.name} ${isEnglish ? 'template' : '模板'}，ATS ${isEnglish ? 'score' : '评分'} ${template.atsScore}`}
      onKeyDown={handleKeyDown}
    >
      {/* Preview Area */}
      <div
        className="relative h-72 bg-gradient-to-br from-gray-50 to-gray-100 dark:from-gray-800 dark:to-gray-900 overflow-hidden cursor-pointer"
        onClick={() => onPreview(template)}
      >
        <div className="absolute inset-4">
          <img
            src={template.previewImage}
            alt={isEnglish ? template.nameEn : template.name}
            className="w-full h-full object-cover rounded-lg shadow-md"
            loading="lazy"
          />

          {/* ATS Score Badge */}
          <div className="absolute top-2 right-2">
            <Badge className={`${getATSColor(template.atsScore)} text-white text-xs font-bold`}>
              ATS {template.atsScore}
            </Badge>
          </div>

          {/* New/Popular badges */}
          {(template.isNew || template.isPopular) && (
            <div className="absolute top-2 left-2 flex gap-1">
              {template.isNew && (
                <Badge className="bg-blue-500 text-white text-xs">NEW</Badge>
              )}
              {template.isPopular && (
                <Badge className="bg-orange-500 text-white text-xs">HOT</Badge>
              )}
            </div>
          )}
        </div>

        {/* Hover Overlay */}
        <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center">
          <Button variant="secondary" className="gap-2">
            <Eye className="w-4 h-4" />
            {isEnglish ? 'Preview' : '预览'}
          </Button>
        </div>
      </div>

      {/* Info Section */}
      <div className="p-4">
        <h3 className="font-semibold text-foreground mb-1">
          {isEnglish ? template.nameEn : template.name}
        </h3>
        <p className="text-sm text-muted-foreground mb-3 line-clamp-2">
          {isEnglish ? template.descriptionEn : template.description}
        </p>

        {/* ATS Score Bar */}
        <div className="mb-3">
          <div className="flex items-center justify-between mb-1">
            <span className="text-xs text-muted-foreground">ATS</span>
            <span className={`text-xs font-semibold ${getATSTextColor(template.atsScore)}`}>
              {template.atsScore}
            </span>
          </div>
          <div className="h-1.5 bg-muted rounded-full overflow-hidden">
            <div
              className={`h-full ${getATSColor(template.atsScore)} transition-all duration-500`}
              style={{ width: `${template.atsScore}%` }}
            />
          </div>
        </div>

        {/* Tags */}
        <div className="flex flex-wrap gap-1.5 mb-4">
          {(isEnglish ? template.tagsEn : template.tags).slice(0, 2).map((tag) => (
            <span key={tag} className="text-xs px-2 py-0.5 bg-muted text-muted-foreground rounded">
              {tag}
            </span>
          ))}
        </div>

        {/* Industry Badge & Use Button */}
        <div className="flex items-center justify-between">
          <Badge variant="outline" className="text-xs">
            {industryName}
          </Badge>

          <Button
            size="sm"
            onClick={() => onUse(template.id)}
            disabled={isUsed}
            className={`gap-1 ${
              isUsed ? 'bg-green-500 hover:bg-green-500' : 'bg-primary hover:bg-primary/90'
            }`}
          >
            {isUsed ? (
              <>
                <Check className="w-3 h-3" />
                {isEnglish ? 'Used' : '已使用'}
              </>
            ) : (
              <>{isEnglish ? 'Use' : '使用'}</>
            )}
          </Button>
        </div>
      </div>
    </article>
  );
});
