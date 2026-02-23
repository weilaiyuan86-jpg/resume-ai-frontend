import { memo } from 'react';
import { Shield, Palette, Layers } from 'lucide-react';
import type { WhyChooseItem } from '../types/template';

const iconMap: Record<string, React.ElementType> = {
  Shield,
  Palette,
  Layers,
};

interface WhyChooseSectionProps {
  data: WhyChooseItem[];
  isEnglish: boolean;
}

export const WhyChooseSection = memo(function WhyChooseSection({
  data,
  isEnglish,
}: WhyChooseSectionProps) {
  return (
    <section
      className="border-t border-border bg-gradient-to-b from-background to-muted/20"
      aria-labelledby="why-choose-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="why-choose-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'Why Choose Our Templates' : '为什么选择我们的模板'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {isEnglish
              ? 'Professional ATS-optimized resume templates to help you pass screening and get more interviews'
              : '专业团队打造的ATS优化简历模板，帮助你轻松通过筛选，获得更多面试机会'}
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
          {data.map((item, index) => {
            const Icon = iconMap[item.icon];
            return (
              <div
                key={index}
                className="why-choose-card bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition-shadow"
              >
                <div className="flex items-start gap-4">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                    {Icon && <Icon className="w-6 h-6 text-primary" />}
                  </div>
                  <div className="flex-1">
                    <h3 className="font-semibold text-foreground mb-2">
                      {isEnglish ? item.titleEn : item.title}
                    </h3>
                    <p className="text-sm text-muted-foreground mb-4">
                      {isEnglish ? item.descriptionEn : item.description}
                    </p>
                    <div className="flex items-baseline gap-2">
                      <span className="text-2xl font-bold text-primary">{item.stat}</span>
                      <span className="text-sm text-muted-foreground">
                        {isEnglish ? item.statLabelEn : item.statLabel}
                      </span>
                    </div>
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
