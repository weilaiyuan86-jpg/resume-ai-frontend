import { memo } from 'react';
import { Sparkles } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface CTASectionProps {
  isEnglish: boolean;
  onBrowseAll: () => void;
}

export const CTASection = memo(function CTASection({ isEnglish, onBrowseAll }: CTASectionProps) {
  return (
    <section className="border-t border-border bg-primary/5" aria-label={isEnglish ? 'Get Started' : '开始使用'}>
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
        <h2 className="text-2xl md:text-3xl font-bold text-foreground mb-4">
          {isEnglish
            ? 'Ready to create your professional resume?'
            : '准备好创建你的专业简历了吗？'}
        </h2>
        <p className="text-muted-foreground max-w-2xl mx-auto mb-8">
          {isEnglish
            ? 'Choose the right template and create an ATS-optimized professional resume in minutes'
            : '选择适合的模板，几分钟内创建一份通过ATS筛选的专业简历'}
        </p>
        <Button size="lg" className="gap-2" onClick={onBrowseAll}>
          <Sparkles className="w-5 h-5" />
          {isEnglish ? 'Browse All Templates' : '浏览全部模板'}
        </Button>
      </div>
    </section>
  );
});
