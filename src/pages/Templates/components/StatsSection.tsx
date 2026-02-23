import { memo } from 'react';

interface StatsSectionProps {
  isEnglish: boolean;
}

export const StatsSection = memo(function StatsSection({ isEnglish }: StatsSectionProps) {
  const stats = [
    { value: '98%', label: isEnglish ? 'Avg ATS Pass Rate' : '平均 ATS 通过率' },
    { value: '80+', label: isEnglish ? 'Professional Templates' : '专业模板' },
    { value: '6', label: isEnglish ? 'Industries Covered' : '行业覆盖' },
    { value: '24/7', label: isEnglish ? 'AI Support' : 'AI 优化支持' },
  ];

  return (
    <section className="border-t border-border" aria-label={isEnglish ? 'Statistics' : '统计数据'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
          {stats.map((stat, index) => (
            <div key={index}>
              <p className="text-3xl md:text-4xl font-bold text-primary">{stat.value}</p>
              <p className="text-sm text-muted-foreground mt-1">{stat.label}</p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
});
