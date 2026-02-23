import { memo } from 'react';
import type { StyleIntro } from '../types/template';

interface StyleGuideSectionProps {
  styles: StyleIntro[];
  isEnglish: boolean;
}

export const StyleGuideSection = memo(function StyleGuideSection({
  styles,
  isEnglish,
}: StyleGuideSectionProps) {
  return (
    <section className="border-t border-border" aria-labelledby="styles-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="text-center mb-12">
          <h2 id="styles-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
            {isEnglish ? 'Template Styles' : '模板风格介绍'}
          </h2>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            {isEnglish
              ? '5 carefully designed styles for different industries and positions'
              : '5种精心设计的风格，适配不同行业和职位需求'}
          </p>
        </div>

        <div className="space-y-6">
          {styles.map((style, index) => (
            <div
              key={style.id}
              className={`style-card bg-card rounded-xl p-6 border shadow-sm ${
                index % 2 === 1 ? 'lg:flex-row-reverse' : ''
              }`}
            >
              <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 items-center">
                {/* Style Preview Placeholder */}
                <div className="lg:col-span-1">
                  <div className="aspect-[3/4] bg-gradient-to-br from-gray-100 to-gray-200 dark:from-gray-800 dark:to-gray-900 rounded-lg flex items-center justify-center">
                    <div className="text-center p-4">
                      <div className="w-16 h-20 bg-white dark:bg-gray-700 rounded shadow-sm mx-auto mb-2 flex items-center justify-center">
                        <span className="text-2xl font-bold text-primary">
                          {style.nameEn.charAt(0)}
                        </span>
                      </div>
                      <span className="text-xs text-muted-foreground">
                        {isEnglish ? style.nameEn : style.name}
                      </span>
                    </div>
                  </div>
                </div>

                {/* Style Info */}
                <div className="lg:col-span-2 space-y-4">
                  <div className="flex items-center gap-3">
                    <span className="px-3 py-1 bg-primary/10 text-primary text-sm font-medium rounded-full">
                      {isEnglish ? style.nameEn : style.name}
                    </span>
                  </div>
                  <p className="text-muted-foreground">
                    {isEnglish ? style.descriptionEn : style.description}
                  </p>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">
                      {isEnglish ? 'Suitable for:' : '适合职位：'}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {isEnglish ? style.suitableEn : style.suitable}
                    </p>
                  </div>

                  <div>
                    <p className="text-sm font-medium text-foreground mb-2">
                      {isEnglish ? 'Features:' : '特色功能：'}
                    </p>
                    <div className="flex flex-wrap gap-2">
                      {(isEnglish ? style.featuresEn : style.features).map((feature, idx) => (
                        <span key={idx} className="text-xs px-2 py-1 bg-muted rounded">
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
