import { memo } from 'react';
import { Check, Shield, Lightbulb } from 'lucide-react';
import type { atsSystems, avoidFormats } from '../data/templates';

type ATSSystemsType = typeof atsSystems;
type AvoidFormatsType = typeof avoidFormats;

interface ATSSectionProps {
  atsSystems: ATSSystemsType;
  avoidFormats: AvoidFormatsType;
  isEnglish: boolean;
}

export const ATSSection = memo(function ATSSection({
  atsSystems,
  avoidFormats,
  isEnglish,
}: ATSSectionProps) {
  return (
    <section className="border-t border-border" aria-labelledby="ats-title">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-2 gap-12">
          {/* Left: ATS Explanation */}
          <div>
            <h2 id="ats-title" className="text-2xl md:text-3xl font-bold text-foreground mb-4">
              {isEnglish ? 'ATS Compatibility' : 'ATS兼容性说明'}
            </h2>
            <p className="text-muted-foreground mb-6">
              {isEnglish
                ? 'ATS (Applicant Tracking System) is used by most companies to filter resumes. All our templates are rigorously tested to ensure they can be parsed correctly by mainstream ATS systems.'
                : 'ATS（Applicant Tracking System，申请人追踪系统）是大多数公司用来筛选简历的自动化工具。我们的所有模板都经过严格测试，确保能够被主流ATS系统正确解析。'}
            </p>

            <div className="space-y-4">
              {[
                {
                  title: isEnglish ? 'Standard fonts and formats' : '标准字体和格式',
                  desc: isEnglish
                    ? 'Use standard fonts like Arial, Calibri to ensure ATS recognition'
                    : '使用Arial、Calibri等标准字体，确保ATS正确识别',
                },
                {
                  title: isEnglish ? 'Clear hierarchy' : '清晰的层级结构',
                  desc: isEnglish
                    ? 'Use standard heading levels so ATS can accurately identify sections'
                    : '使用标准标题层级，ATS能准确识别各版块内容',
                },
                {
                  title: isEnglish ? 'Keyword optimization' : '关键词优化',
                  desc: isEnglish
                    ? 'Template structure supports keyword highlighting to improve matching'
                    : '模板结构支持关键词突出显示，提高匹配度',
                },
              ].map((item, index) => (
                <div key={index} className="ats-item flex items-start gap-3">
                  <div className="w-6 h-6 rounded-full bg-green-100 dark:bg-green-900/30 flex items-center justify-center flex-shrink-0 mt-0.5">
                    <Check className="w-4 h-4 text-green-600" />
                  </div>
                  <div>
                    <p className="font-medium text-foreground">{item.title}</p>
                    <p className="text-sm text-muted-foreground">{item.desc}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>

          {/* Right: ATS Systems & Avoid List */}
          <div className="space-y-8">
            {/* Compatible ATS Systems */}
            <div className="ats-item bg-card rounded-xl p-6 border">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Shield className="w-5 h-5 text-primary" />
                {isEnglish ? 'Compatible ATS Systems' : '兼容的ATS系统'}
              </h3>
              <div className="grid grid-cols-2 sm:grid-cols-3 gap-3">
                {atsSystems.map((system) => (
                  <div key={system} className="flex items-center gap-2 text-sm text-muted-foreground">
                    <Check className="w-4 h-4 text-green-500" />
                    {system}
                  </div>
                ))}
              </div>
            </div>

            {/* Format to Avoid */}
            <div className="ats-item bg-amber-50 dark:bg-amber-950/20 rounded-xl p-6 border border-amber-200 dark:border-amber-800">
              <h3 className="font-semibold text-foreground mb-4 flex items-center gap-2">
                <Lightbulb className="w-5 h-5 text-amber-600" />
                {isEnglish ? 'Formats to Avoid' : '避免的格式问题'}
              </h3>
              <ul className="space-y-2">
                {avoidFormats.map((item, index) => (
                  <li key={index} className="flex items-start gap-2 text-sm text-muted-foreground">
                    <span className="text-red-500 font-bold">{item.icon}</span>
                    {isEnglish ? item.textEn : item.text}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
});
