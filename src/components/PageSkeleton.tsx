/**
 * 页面加载骨架屏
 * Page Skeleton Loading Component
 */

import { Skeleton } from '@/components/ui/skeleton';

/**
 * 通用页面骨架屏
 */
export function PageSkeleton() {
  return (
    <div className="min-h-screen bg-background">
      <main className="pt-16">
        {/* Hero 区域骨架 */}
        <section className="py-16 md:py-24 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="text-center space-y-6">
              <Skeleton className="h-12 w-3/4 mx-auto max-w-2xl" />
              <Skeleton className="h-6 w-2/3 mx-auto max-w-xl" />
              <div className="flex justify-center gap-4 pt-4">
                <Skeleton className="h-12 w-36" />
                <Skeleton className="h-12 w-36" />
              </div>
            </div>
          </div>
        </section>

        {/* 内容区域骨架 */}
        <section className="py-12 px-4 sm:px-6 lg:px-8">
          <div className="max-w-7xl mx-auto">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
              {Array.from({ length: 6 }).map((_, i) => (
                <div key={`grid-${i}`} className="space-y-4 p-6 rounded-lg border">
                  <Skeleton className="h-8 w-16" />
                  <Skeleton className="h-6 w-full" />
                  <Skeleton className="h-4 w-5/6" />
                  <Skeleton className="h-4 w-4/6" />
                </div>
              ))}
            </div>
          </div>
        </section>
      </main>
    </div>
  );
}

/**
 * 卡片列表骨架屏
 */
export function CardListSkeleton({ count = 3 }: { count?: number }) {
  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
      {Array.from({ length: count }).map((_, i) => (
        <CardSkeleton key={`card-${i}`} />
      ))}
    </div>
  );
}

/**
 * 单个卡片骨架
 */
export function CardSkeleton() {
  return (
    <div className="rounded-lg border bg-card p-6 space-y-4">
      <div className="flex items-start justify-between">
        <Skeleton className="h-10 w-10 rounded-lg" />
        <Skeleton className="h-6 w-16" />
      </div>
      <Skeleton className="h-6 w-3/4" />
      <Skeleton className="h-4 w-full" />
      <Skeleton className="h-4 w-5/6" />
      <div className="pt-2 flex gap-2">
        <Skeleton className="h-8 w-20" />
        <Skeleton className="h-8 w-20" />
      </div>
    </div>
  );
}

/**
 * 表单骨架屏
 */
export function FormSkeleton({ fields = 4 }: { fields?: number }) {
  return (
    <div className="space-y-6 max-w-xl mx-auto">
      {Array.from({ length: fields }).map((_, i) => (
        <div key={`field-${i}`} className="space-y-2">
          <Skeleton className="h-4 w-24" />
          <Skeleton className="h-10 w-full" />
        </div>
      ))}
      <Skeleton className="h-12 w-full" />
    </div>
  );
}

/**
 * 表格骨架屏
 */
export function TableSkeleton({ rows = 5 }: { rows?: number }) {
  return (
    <div className="rounded-lg border">
      {/* 表头 */}
      <div className="flex gap-4 p-4 border-b bg-muted/50">
        {Array.from({ length: 4 }).map((_, i) => (
          <Skeleton key={i} className="h-4 flex-1" />
        ))}
      </div>
      {/* 行 */}
      {Array.from({ length: rows }).map((_, i) => (
        <div key={i} className="flex gap-4 p-4 border-b last:border-0">
          {Array.from({ length: 4 }).map((_, j) => (
            <Skeleton key={`cell-${i}-${j}`} className="h-4 flex-1" />
          ))}
        </div>
      ))}
    </div>
  );
}

/**
 * 文章内容骨架屏
 */
export function ArticleSkeleton() {
  return (
    <div className="max-w-3xl mx-auto space-y-8">
      {/* 标题 */}
      <div className="space-y-4">
        <Skeleton className="h-10 w-full" />
        <Skeleton className="h-6 w-2/3" />
      </div>
      
      {/* 元信息 */}
      <div className="flex items-center gap-4">
        <Skeleton className="h-12 w-12 rounded-full" />
        <div className="space-y-2">
          <Skeleton className="h-4 w-32" />
          <Skeleton className="h-3 w-24" />
        </div>
      </div>
      
      {/* 封面图 */}
      <Skeleton className="h-64 w-full rounded-lg" />
      
      {/* 内容段落 */}
      <div className="space-y-4">
        {Array.from({ length: 6 }).map((_, i) => (
          <div key={`para-${i}`} className="space-y-2">
            {i % 3 === 0 && <Skeleton className="h-6 w-1/3" />}
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-full" />
            <Skeleton className="h-4 w-5/6" />
          </div>
        ))}
      </div>
    </div>
  );
}

/**
 * 仪表盘骨架屏
 */
export function DashboardSkeleton() {
  return (
    <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {Array.from({ length: 4 }).map((_, i) => (
          <div key={`stat-${i}`} className="p-6 rounded-lg border bg-card">
            <Skeleton className="h-4 w-20 mb-2" />
            <Skeleton className="h-8 w-16" />
          </div>
        ))}
      </div>
      
      {/* 图表区域 */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 p-6 rounded-lg border bg-card">
          <Skeleton className="h-6 w-32 mb-4" />
          <Skeleton className="h-64 w-full" />
        </div>
        <div className="p-6 rounded-lg border bg-card">
          <Skeleton className="h-6 w-32 mb-4" />
          <div className="space-y-3">
            {Array.from({ length: 5 }).map((_, i) => (
              <Skeleton key={`activity-${i}`} className="h-12 w-full" />
            ))}
          </div>
        </div>
      </div>
    </div>
  );
}

/**
 * 列表骨架屏
 */
export function ListSkeleton({ items = 5 }: { items?: number }) {
  return (
    <div className="space-y-3">
      {Array.from({ length: items }).map((_, i) => (
        <div key={`item-${i}`} className="flex items-center gap-4 p-4 rounded-lg border">
          <Skeleton className="h-12 w-12 rounded-lg" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-5 w-1/3" />
            <Skeleton className="h-4 w-1/2" />
          </div>
          <Skeleton className="h-8 w-20" />
        </div>
      ))}
    </div>
  );
}

/**
 * 侧边栏 + 内容布局骨架
 */
export function SidebarLayoutSkeleton() {
  return (
    <div className="flex gap-6">
      {/* 侧边栏 */}
      <div className="hidden lg:block w-64 shrink-0">
        <div className="sticky top-20 space-y-2">
          {Array.from({ length: 8 }).map((_, i) => (
            <Skeleton key={`sidebar-${i}`} className="h-10 w-full" />
          ))}
        </div>
      </div>
      
      {/* 主内容 - 使用简化的骨架屏而非完整的 PageSkeleton */}
      <div className="flex-1 min-w-0">
        <div className="min-h-screen bg-background">
          <main className="pt-16">
            <section className="py-12 px-4 sm:px-6 lg:px-8">
              <div className="max-w-7xl mx-auto space-y-6">
                <Skeleton className="h-8 w-1/2" />
                <Skeleton className="h-4 w-full" />
                <Skeleton className="h-4 w-3/4" />
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
                  {Array.from({ length: 3 }).map((_, i) => (
                    <div key={`content-${i}`} className="space-y-4 p-6 rounded-lg border">
                      <Skeleton className="h-6 w-full" />
                      <Skeleton className="h-4 w-5/6" />
                    </div>
                  ))}
                </div>
              </div>
            </section>
          </main>
        </div>
      </div>
    </div>
  );
}

export default PageSkeleton;
