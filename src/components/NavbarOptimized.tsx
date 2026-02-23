/**
 * 优化版导航栏组件
 * 改进导航结构，使用下拉菜单分类，提升用户体验
 */

import { useState, useEffect } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { 
  Menu, 
  X, 
  Globe, 
  ChevronDown,
  FileText,
  Briefcase,
  BookOpen,
  DollarSign,
  Target,
  Layout,
  MessageSquare,
  Mail,
  Newspaper,
  HelpCircle,
  Users,
  Building2,
  Zap
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useAuth } from '@/contexts/auth-core';
import { useTranslation } from 'react-i18next';
import { UserEntitlementsDisplay } from '@/components/UserEntitlementsDisplay';
import { RegionSelector } from '@/components/RegionSelector';
import { cn } from '@/lib/utils';

// 产品菜单项
const productItems = [
  {
    name: 'ATS 简历检测',
    nameEn: 'ATS Resume Check',
    href: '/ats-checker',
    icon: Target,
    description: '检测简历 ATS 兼容性',
    descriptionEn: 'Check resume ATS compatibility',
    highlight: true,
  },
  {
    name: '简历编辑器',
    nameEn: 'Resume Editor',
    href: '/resume-editor',
    icon: FileText,
    description: 'AI 辅助简历制作',
    descriptionEn: 'AI-powered resume builder',
    highlight: true,
  },
  {
    name: '求职追踪',
    nameEn: 'Job Tracker',
    href: '/job-tracker',
    icon: Briefcase,
    description: '管理求职进度',
    descriptionEn: 'Track job applications',
  },
  {
    name: 'AI 模拟面试',
    nameEn: 'AI Interview',
    href: '/ai-interview',
    icon: MessageSquare,
    description: '智能面试练习',
    descriptionEn: 'Practice with AI interviewer',
  },
  {
    name: '简历模板',
    nameEn: 'Templates',
    href: '/templates',
    icon: Layout,
    description: '专业模板库',
    descriptionEn: 'Professional templates',
  },
];

// 资源菜单项
const resourceItems = [
  {
    name: '求职指南',
    nameEn: 'Career Guide',
    href: '/resources/checklist',
    icon: BookOpen,
    description: '系统求职攻略',
    descriptionEn: 'Comprehensive career guide',
  },
  {
    name: '技术关键词',
    nameEn: 'Tech Keywords',
    href: '/resources/tech-keywords',
    icon: Zap,
    description: '简历关键词库',
    descriptionEn: 'Resume keyword library',
  },
  {
    name: '博客',
    nameEn: 'Blog',
    href: '/blog',
    icon: Newspaper,
    description: '求职技巧文章',
    descriptionEn: 'Career tips & insights',
  },
  {
    name: '帮助中心',
    nameEn: 'Help Center',
    href: '/help',
    icon: HelpCircle,
    description: '常见问题解答',
    descriptionEn: 'FAQs & support',
  },
];

// 公司菜单项
const companyItems = [
  {
    name: '关于我们',
    nameEn: 'About',
    href: '/about',
    icon: Building2,
  },
  {
    name: '联系我们',
    nameEn: 'Contact',
    href: '/contact',
    icon: Mail,
  },
  {
    name: '合作伙伴',
    nameEn: 'Partners',
    href: '/partners',
    icon: Users,
  },
  {
    name: '加入我们',
    nameEn: 'Careers',
    href: '/careers',
    icon: Briefcase,
  },
];

export default function NavbarOptimized() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<string | null>(null);
  const { isLoggedIn, canAccessAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useSiteConfig();
  const { i18n } = useTranslation();

  const isEnglish = i18n.language === 'en';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 切换语言
  const handleLanguageSwitch = () => {
    const newLang = isEnglish ? 'zh' : 'en';
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18nextLng', newLang);
    
    const currentPath = location.pathname;
    let newPath: string;
    
    if (isEnglish) {
      newPath = currentPath.replace(/^\/en(\/|$)/, '/');
    } else {
      newPath = currentPath === '/' ? '/en' : `/en${currentPath}`;
    }
    
    navigate(newPath);
    window.dispatchEvent(new CustomEvent('language-changed', { detail: { lang: newLang } }));
  };

  // 检查是否当前页面
  const isActive = (href: string) => {
    if (href === '/') {
      return location.pathname === '/' || location.pathname === '/en';
    }
    return location.pathname.startsWith(href);
  };

  const brandName = config.siteName || 'EvalShare';
  const brandTagline = config.header?.tagline || (isEnglish ? 'AI Resume Platform' : 'AI 简历平台');

  return (
    <>
      <nav
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-300',
          isScrolled 
            ? 'bg-white/95 backdrop-blur-md shadow-sm py-2' 
            : 'bg-transparent py-4'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between h-14">
            {/* Logo */}
            <Link to={isEnglish ? '/en' : '/'} className="flex items-center gap-2 group">
              <div className="w-9 h-9 rounded-lg bg-brand-orange flex items-center justify-center shadow-lg">
                <span className="text-lg font-bold text-white">E</span>
              </div>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-lg font-bold text-gray-900">{brandName}</span>
                <span className="text-[10px] text-gray-500">{brandTagline}</span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-1">
              {/* 产品下拉菜单 */}
              <DropdownMenu 
                open={activeDropdown === 'product'} 
                onOpenChange={(open) => setActiveDropdown(open ? 'product' : null)}
              >
                <DropdownMenuTrigger asChild>
                  <button className={cn(
                    'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    productItems.some(item => isActive(item.href))
                      ? 'text-brand-orange bg-orange-50'
                      : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50'
                  )}>
                    {isEnglish ? 'Products' : '产品'}
                    <ChevronDown className={cn(
                      'w-4 h-4 transition-transform',
                      activeDropdown === 'product' && 'rotate-180'
                    )} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-72 p-2">
                  {productItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link
                          to={item.href}
                          className={cn(
                            'flex items-start gap-3 p-3 rounded-lg transition-colors',
                            isActive(item.href) 
                              ? 'bg-orange-50 text-brand-orange' 
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <div className={cn(
                            'p-2 rounded-lg',
                            item.highlight 
                              ? 'bg-brand-orange/10 text-brand-orange' 
                              : 'bg-gray-100 text-gray-600'
                          )}>
                            <Icon className="w-4 h-4" />
                          </div>
                          <div className="flex-1">
                            <div className="font-medium text-sm">
                              {isEnglish ? item.nameEn : item.name}
                            </div>
                            <div className="text-xs text-gray-500 mt-0.5">
                              {isEnglish ? item.descriptionEn : item.description}
                            </div>
                          </div>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* 资源下拉菜单 */}
              <DropdownMenu
                open={activeDropdown === 'resources'} 
                onOpenChange={(open) => setActiveDropdown(open ? 'resources' : null)}
              >
                <DropdownMenuTrigger asChild>
                  <button className={cn(
                    'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    resourceItems.some(item => isActive(item.href))
                      ? 'text-brand-orange bg-orange-50'
                      : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50'
                  )}>
                    {isEnglish ? 'Resources' : '资源'}
                    <ChevronDown className={cn(
                      'w-4 h-4 transition-transform',
                      activeDropdown === 'resources' && 'rotate-180'
                    )} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-64 p-2">
                  {resourceItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link
                          to={item.href}
                          className={cn(
                            'flex items-center gap-3 p-2.5 rounded-lg transition-colors',
                            isActive(item.href) 
                              ? 'bg-orange-50 text-brand-orange' 
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <Icon className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">{isEnglish ? item.nameEn : item.name}</span>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>

              {/* 定价 */}
              <Link
                to={isEnglish ? '/en/pricing' : '/pricing'}
                className={cn(
                  'px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                  isActive('/pricing') || isActive('/en/pricing')
                    ? 'text-brand-orange bg-orange-50'
                    : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50'
                )}
              >
                {isEnglish ? 'Pricing' : '定价'}
              </Link>

              {/* 公司下拉菜单 */}
              <DropdownMenu
                open={activeDropdown === 'company'} 
                onOpenChange={(open) => setActiveDropdown(open ? 'company' : null)}
              >
                <DropdownMenuTrigger asChild>
                  <button className={cn(
                    'flex items-center gap-1 px-3 py-2 text-sm font-medium rounded-lg transition-colors',
                    companyItems.some(item => isActive(item.href))
                      ? 'text-brand-orange bg-orange-50'
                      : 'text-gray-700 hover:text-brand-orange hover:bg-gray-50'
                  )}>
                    {isEnglish ? 'Company' : '公司'}
                    <ChevronDown className={cn(
                      'w-4 h-4 transition-transform',
                      activeDropdown === 'company' && 'rotate-180'
                    )} />
                  </button>
                </DropdownMenuTrigger>
                <DropdownMenuContent align="start" className="w-48 p-2">
                  {companyItems.map((item) => {
                    const Icon = item.icon;
                    return (
                      <DropdownMenuItem key={item.href} asChild className="p-0">
                        <Link
                          to={item.href}
                          className={cn(
                            'flex items-center gap-3 p-2.5 rounded-lg transition-colors',
                            isActive(item.href) 
                              ? 'bg-orange-50 text-brand-orange' 
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <Icon className="w-4 h-4 text-gray-500" />
                          <span className="text-sm">{isEnglish ? item.nameEn : item.name}</span>
                        </Link>
                      </DropdownMenuItem>
                    );
                  })}
                </DropdownMenuContent>
              </DropdownMenu>
            </div>

            {/* Right Actions */}
            <div className="flex items-center gap-2">
              {/* 地区选择器 */}
              <div className="hidden md:block">
                <RegionSelector />
              </div>

              {/* 语言切换 */}
              <Button
                variant="ghost"
                size="sm"
                onClick={handleLanguageSwitch}
                className="hidden sm:flex items-center gap-1.5 text-gray-600 hover:text-brand-orange"
              >
                <Globe className="w-4 h-4" />
                <span className="text-sm">{isEnglish ? '中文' : 'EN'}</span>
              </Button>

              {/* 用户相关 */}
              {isLoggedIn ? (
                <div className="hidden lg:flex items-center gap-3">
                  <UserEntitlementsDisplay className="hidden xl:flex" />
                  {canAccessAdmin && (
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-gray-600 hover:text-brand-orange"
                    >
                      后台
                    </Link>
                  )}
                  <Link
                    to={isEnglish ? '/en/profile' : '/profile'}
                    className="px-4 py-2 bg-brand-orange text-white rounded-lg text-sm font-medium hover:bg-brand-orange/90 transition-colors"
                  >
                    {isEnglish ? 'Profile' : '个人中心'}
                  </Link>
                </div>
              ) : (
                <div className="flex items-center gap-2">
                  <Link
                    to={isEnglish ? '/en/login' : '/login'}
                    className="hidden sm:block px-3 py-2 text-sm font-medium text-gray-600 hover:text-brand-orange transition-colors"
                  >
                    {isEnglish ? 'Login' : '登录'}
                  </Link>
                  <Link
                    to={isEnglish ? '/en/ats-checker' : '/ats-checker'}
                    className="px-4 py-2 bg-brand-orange text-white rounded-lg text-sm font-medium hover:bg-brand-orange/90 transition-colors shadow-lg shadow-brand-orange/20"
                  >
                    {isEnglish ? 'Get Started' : '免费开始'}
                  </Link>
                </div>
              )}

              {/* Mobile Menu Button */}
              <button
                onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
                className="lg:hidden p-2 text-gray-600 hover:text-brand-orange hover:bg-gray-100 rounded-lg transition-colors"
                aria-label={isMobileMenuOpen ? '关闭菜单' : '打开菜单'}
                aria-expanded={isMobileMenuOpen}
              >
                {isMobileMenuOpen ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
              </button>
            </div>
          </div>
        </div>
      </nav>

      {/* Mobile Menu */}
      {isMobileMenuOpen && (
        <div className="fixed inset-0 z-40 lg:hidden">
          {/* Backdrop */}
          <div 
            className="absolute inset-0 bg-black/50 backdrop-blur-sm"
            onClick={() => setIsMobileMenuOpen(false)}
          />
          
          {/* Menu Content */}
          <div className="absolute right-0 top-0 bottom-0 w-80 max-w-[85vw] bg-white shadow-xl overflow-y-auto">
            <div className="p-4">
              {/* Mobile Header */}
              <div className="flex items-center justify-between mb-6">
                <span className="text-lg font-bold">{isEnglish ? 'Menu' : '菜单'}</span>
                <button
                  onClick={() => setIsMobileMenuOpen(false)}
                  className="p-2 hover:bg-gray-100 rounded-lg"
                >
                  <X className="w-5 h-5" />
                </button>
              </div>

              {/* Mobile Navigation Links */}
              <div className="space-y-6">
                {/* 产品 */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    {isEnglish ? 'Products' : '产品'}
                  </h3>
                  <div className="space-y-1">
                    {productItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 px-3 py-3 rounded-lg transition-colors',
                            isActive(item.href)
                              ? 'bg-orange-50 text-brand-orange'
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <div>
                            <div className="font-medium text-sm">{isEnglish ? item.nameEn : item.name}</div>
                            <div className="text-xs text-gray-500">{isEnglish ? item.descriptionEn : item.description}</div>
                          </div>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* 资源 */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    {isEnglish ? 'Resources' : '资源'}
                  </h3>
                  <div className="space-y-1">
                    {resourceItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                            isActive(item.href)
                              ? 'bg-orange-50 text-brand-orange'
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm">{isEnglish ? item.nameEn : item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>

                {/* 定价 */}
                <Link
                  to={isEnglish ? '/en/pricing' : '/pricing'}
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'flex items-center gap-3 px-3 py-3 rounded-lg transition-colors',
                    isActive('/pricing')
                      ? 'bg-orange-50 text-brand-orange'
                      : 'hover:bg-gray-50'
                  )}
                >
                  <DollarSign className="w-5 h-5" />
                  <span className="font-medium">{isEnglish ? 'Pricing' : '定价'}</span>
                </Link>

                {/* 公司 */}
                <div>
                  <h3 className="text-xs font-semibold text-gray-400 uppercase tracking-wider mb-3">
                    {isEnglish ? 'Company' : '公司'}
                  </h3>
                  <div className="space-y-1">
                    {companyItems.map((item) => {
                      const Icon = item.icon;
                      return (
                        <Link
                          key={item.href}
                          to={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 px-3 py-2.5 rounded-lg transition-colors',
                            isActive(item.href)
                              ? 'bg-orange-50 text-brand-orange'
                              : 'hover:bg-gray-50'
                          )}
                        >
                          <Icon className="w-5 h-5" />
                          <span className="text-sm">{isEnglish ? item.nameEn : item.name}</span>
                        </Link>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Mobile Footer */}
              <div className="mt-8 pt-6 border-t">
                <div className="flex items-center justify-between mb-4">
                  <RegionSelector />
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleLanguageSwitch}
                  >
                    <Globe className="w-4 h-4 mr-1.5" />
                    {isEnglish ? '中文' : 'English'}
                  </Button>
                </div>
                
                {!isLoggedIn && (
                  <div className="space-y-2">
                    <Link
                      to={isEnglish ? '/en/login' : '/login'}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full py-3 text-center text-gray-700 font-medium border rounded-lg hover:bg-gray-50"
                    >
                      {isEnglish ? 'Login' : '登录'}
                    </Link>
                    <Link
                      to={isEnglish ? '/en/ats-checker' : '/ats-checker'}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className="block w-full py-3 text-center text-white font-medium bg-brand-orange rounded-lg hover:bg-brand-orange/90"
                    >
                      {isEnglish ? 'Get Started' : '免费开始'}
                    </Link>
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
