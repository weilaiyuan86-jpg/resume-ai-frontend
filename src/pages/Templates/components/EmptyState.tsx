import { memo } from 'react';
import { Search, RefreshCw } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface EmptyStateProps {
  isEnglish: boolean;
  onReset: () => void;
}

export const EmptyState = memo(function EmptyState({ isEnglish, onReset }: EmptyStateProps) {
  return (
    <div className="text-center py-16">
      <div className="w-16 h-16 bg-muted rounded-full flex items-center justify-center mx-auto mb-4">
        <Search className="w-8 h-8 text-muted-foreground" />
      </div>
      <h3 className="text-lg font-semibold text-foreground mb-2">
        {isEnglish ? 'No templates found' : '未找到模板'}
      </h3>
      <p className="text-muted-foreground mb-4">
        {isEnglish
          ? 'Try adjusting filters or search keywords'
          : '尝试调整筛选条件或搜索关键词'}
      </p>
      <Button variant="outline" onClick={onReset} className="gap-2">
        <RefreshCw className="w-4 h-4" />
        {isEnglish ? 'Reset all filters' : '重置所有筛选'}
      </Button>
    </div>
  );
});
