import { memo } from 'react';
import { Briefcase, TrendingUp, Target, GraduationCap, ArrowRight, Users } from 'lucide-react';
import type { IndustryRecommendation } from '../types/template';

const iconMap: Record<string, React.ElementType> = {
  Briefcase,
  TrendingUp,
  Target,
  GraduationCap,
  ArrowRight,
  Users,
};

interface IndustrySectionProps {
  recommendations: IndustryRecommendation[];
  isEnglish: boolean;
}

export const IndustrySection = memo(function IndustrySection({
  recommendations,
  isEnglish,
}: IndustrySectionProps) {
  return (
    <section
      className="border-t border-border bg-muted/30"
      aria-labelledby="industry-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="industry-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'Industry Recommendations' : '行业适配建议'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {isEnglish
              ? 'Choose the best template and optimization strategy based on industry'
              : '根据不同行业特点，选择最适合的模板和优化策略'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {recommendations.map((item, index) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={index}
                className="industry-card bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition-all"
              >
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                    {Icon && <Icon className="w-5 h-5 text-primary" />}
                  </div>
                  <h3 className="font-semibold text-foreground">
                    {isEnglish ? item.industryEn : item.industry}
                  </h3>
                </div>

                <p className="text-sm text-muted-foreground mb-4">
                  {isEnglish ? item.descriptionEn : item.description}
                </p>

                <div className="space-y-3">
                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      {isEnglish ? 'Recommended Style' : '推荐风格'}
                    </p>
                    <p className="text-sm font-medium text-foreground">
                      {isEnglish ? item.recommendedStyleEn : item.recommendedStyle}
                    </p>
                  </div>

                  <div>
                    <p className="text-xs text-muted-foreground mb-1">
                      {isEnglish ? 'Key Points' : '关键要点'}
                    </p>
                    <ul className="space-y-1">
                      {(isEnglish ? item.keyPointsEn : item.keyPoints).map((point, idx) => (
                        <li
                          key={idx}
                          className="text-sm text-foreground flex items-center gap-1"
                        >
                          <ArrowRight className="w-3 h-3 text-primary flex-shrink-0" />
                          {point}
                        </li>
                      ))}
                    </ul>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </section>
  );
});
