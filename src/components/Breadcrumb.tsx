/**
 * 面包屑导航组件
 * 支持结构化数据标记，有利于 SEO
 */

import { Link, useLocation } from 'react-router-dom';
import { ChevronRight, Home } from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { cn } from '@/lib/utils';

interface BreadcrumbItem {
  label: string;
  href?: string;
  isCurrent?: boolean;
}

interface BreadcrumbProps {
  items?: BreadcrumbItem[];
  className?: string;
  showHome?: boolean;
  separator?: React.ReactNode;
}

// 路径映射表
const pathMap: Record<string, { label: string; href: string }> = {
  '': { label: '首页', href: '/' },
  'en': { label: 'Home', href: '/en' },
  'ats-checker': { label: 'ATS 检测', href: '/ats-checker' },
  'resume-editor': { label: '简历编辑器', href: '/resume-editor' },
  'job-tracker': { label: '求职追踪', href: '/job-tracker' },
  'ai-interview': { label: 'AI 面试', href: '/ai-interview' },
  'templates': { label: '简历模板', href: '/templates' },
  'pricing': { label: '定价', href: '/pricing' },
  'blog': { label: '博客', href: '/blog' },
  'about': { label: '关于我们', href: '/about' },
  'contact': { label: '联系我们', href: '/contact' },
  'careers': { label: '加入我们', href: '/careers' },
  'partners': { label: '合作伙伴', href: '/partners' },
  'help': { label: '帮助中心', href: '/help' },
  'privacy': { label: '隐私政策', href: '/privacy' },
  'terms': { label: '服务条款', href: '/terms' },
  'refund-policy': { label: '退款政策', href: '/refund-policy' },
  'cookies': { label: 'Cookie 政策', href: '/cookies' },
  'profile': { label: '个人中心', href: '/profile' },
  'admin': { label: '后台管理', href: '/admin' },
  // 岗位特定页面
  'software-engineer': { label: '软件工程师', href: '/ats-checker/software-engineer' },
  'product-manager': { label: '产品经理', href: '/ats-checker/product-manager' },
  'data-scientist': { label: '数据科学家', href: '/ats-checker/data-scientist' },
  'ux-designer': { label: 'UX 设计师', href: '/ats-checker/ux-designer' },
  'marketing-manager': { label: '营销经理', href: '/ats-checker/marketing-manager' },
  'financial-analyst': { label: '财务分析师', href: '/ats-checker/financial-analyst' },
  'project-manager': { label: '项目经理', href: '/ats-checker/project-manager' },
  'business-analyst': { label: '业务分析师', href: '/ats-checker/business-analyst' },
  // 资源页面
  'resources': { label: '资源', href: '/resources' },
  'checklist': { label: '求职清单', href: '/resources/checklist' },
  'tech-keywords': { label: '技术关键词', href: '/resources/tech-keywords' },
  'resume-tips': { label: '简历技巧', href: '/resources/resume-tips' },
};

// 生成结构化数据
const generateStructuredData = (items: BreadcrumbItem[], baseUrl: string) => {
  return {
    '@context': 'https://schema.org',
    '@type': 'BreadcrumbList',
    itemListElement: items.map((item, index) => ({
      '@type': 'ListItem',
      position: index + 1,
      name: item.label,
      item: item.href ? `${baseUrl}${item.href}` : undefined,
    })),
  };
};

export function Breadcrumb({
  items: propItems,
  className,
  showHome = true,
  separator = <ChevronRight className="w-4 h-4" />,
}: BreadcrumbProps) {
  const location = useLocation();
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';

  // 如果没有传入 items，自动生成
  const items = propItems || (() => {
    const paths = location.pathname.split('/').filter(Boolean);
    const generatedItems: BreadcrumbItem[] = [];
    
    // 添加首页
    if (showHome) {
      const isEnglish = paths[0] === 'en';
      generatedItems.push({
        label: isEnglish ? 'Home' : '首页',
        href: isEnglish ? '/en' : '/',
      });
    }

    // 构建路径
    let currentPath = '';
    paths.forEach((path, index) => {
      currentPath += `/${path}`;
      const pathInfo = pathMap[path];
      
      if (pathInfo) {
        generatedItems.push({
          label: pathInfo.label,
          href: index < paths.length - 1 ? currentPath : undefined,
          isCurrent: index === paths.length - 1,
        });
      }
    });

    return generatedItems;
  })();

  // 生成结构化数据
  const structuredData = generateStructuredData(items, baseUrl);

  if (items.length <= 1) return null;

  return (
    <>
      {/* 结构化数据 */}
      <Helmet>
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      {/* 面包屑导航 */}
      <nav
        aria-label="Breadcrumb"
        className={cn(
          'flex items-center flex-wrap text-sm text-gray-500 py-4',
          className
        )}
      >
        <ol className="flex items-center flex-wrap gap-2">
          {items.map((item, index) => {
            const isLast = index === items.length - 1;
            
            return (
              <li key={index} className="flex items-center gap-2">
                {index > 0 && (
                  <span className="text-gray-400" aria-hidden="true">
                    {separator}
                  </span>
                )}
                
                {isLast || !item.href ? (
                  <span
                    className={cn(
                      'text-gray-900 font-medium',
                      isLast && 'text-brand-orange'
                    )}
                    aria-current="page"
                  >
                    {item.label}
                  </span>
                ) : (
                  <Link
                    to={item.href}
                    className="hover:text-brand-orange transition-colors flex items-center gap-1"
                  >
                    {index === 0 && showHome && (
                      <Home className="w-4 h-4" />
                    )}
                    {item.label}
                  </Link>
                )}
              </li>
            );
          })}
        </ol>
      </nav>
    </>
  );
}

// 简化的面包屑（仅用于特定场景）
export function SimpleBreadcrumb({
  items,
  className,
}: {
  items: { label: string; href?: string }[];
  className?: string;
}) {
  return (
    <Breadcrumb
      items={items.map((item, index) => ({
        ...item,
        isCurrent: index === items.length - 1,
      }))}
      className={className}
      showHome={false}
    />
  );
}

export default Breadcrumb;
