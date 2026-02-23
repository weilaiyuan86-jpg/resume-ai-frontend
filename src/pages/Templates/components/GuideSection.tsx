import { memo } from 'react';
import { MousePointer, FileCheck, Zap, Download } from 'lucide-react';
import type { UsageStep } from '../types/template';

const iconMap: Record<string, React.ElementType> = {
  MousePointer,
  FileCheck,
  Zap,
  Download,
};

interface GuideSectionProps {
  steps: UsageStep[];
  isEnglish: boolean;
}

export const GuideSection = memo(function GuideSection({ steps, isEnglish }: GuideSectionProps) {
  return (
    <section
      className="border-t border-border bg-muted/30"
      aria-labelledby="guide-title"
    >
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="guide-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'How to Use' : '模板使用指南'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {isEnglish
              ? '4 simple steps to create a professional ATS-optimized resume'
              : '简单4步，快速创建专业的ATS优化简历'}
          </p>
        </div>

        <div className="relative">
          {/* Timeline line - hidden on mobile */}
          <div className="hidden md:block absolute top-1/2 left-0 right-0 h-0.5 bg-gradient-to-r from-primary/20 via-primary to-primary/20 -translate-y-1/2" />

          <div className="grid grid-cols-1 md:grid-cols-4 gap-6 relative">
            {steps.map((step, index) => {
              const Icon = iconMap[step.icon];
              return (
                <div key={index} className="guide-step relative">
                  <div className="bg-card rounded-xl p-6 border shadow-sm hover:shadow-md transition-all hover:-translate-y-1">
                    {/* Step number */}
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 w-8 h-8 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-bold text-sm">
                      {step.step}
                    </div>

                    <div className="pt-4 text-center">
                      <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mx-auto mb-4">
                        {Icon && <Icon className="w-6 h-6 text-primary" />}
                      </div>
                      <h3 className="font-semibold text-foreground mb-2">
                        {isEnglish ? step.titleEn : step.title}
                      </h3>
                      <p className="text-sm text-muted-foreground">
                        {isEnglish ? step.descriptionEn : step.description}
                      </p>
                    </div>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
});
