/**
 * 重构后的导航栏组件
 * - 支持产品/资源下拉菜单
 * - 更好的移动端适配
 * - 无障碍访问支持
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, FileSearch, FileEdit, Mail, MessageSquare, DollarSign, HelpCircle, BookOpen, Wrench, Target, FileText, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useAuth } from '@/contexts/auth-core';
import { useTranslation } from 'react-i18next';

import { UserEntitlementsDisplay } from '@/components/UserEntitlementsDisplay';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';
import { cn } from '@/lib/utils';
import { useFocusTrap } from '@/components/AccessibleComponents';

// 产品菜单项
const productItems = [
  { 
    name: 'ATS 检测', 
    href: '/ats-checker', 
    icon: FileSearch,
    description: '检测简历匹配度',
  },
  { 
    name: '简历编辑', 
    href: '/resume-editor', 
    icon: FileEdit,
    description: '智能简历编辑器',
  },
  { 
    name: '求职信', 
    href: '/cover-letter', 
    icon: Mail,
    description: 'AI生成求职信',
  },
  { 
    name: 'AI 面试', 
    href: '/ai-interview', 
    icon: MessageSquare,
    description: '模拟面试练习',
  },
];

// 资源菜单项
const resourceItems = [
  { 
    name: '薪资指南', 
    href: '/salary-guide', 
    icon: DollarSign,
    description: '各岗位薪资参考',
  },
  { 
    name: '面试题库', 
    href: '/interview-prep', 
    icon: HelpCircle,
    description: '高频面试题整理',
  },
  { 
    name: '求职路线图', 
    href: '/job-goal-planner', 
    icon: BookOpen,
    description: '规划求职路径',
  },
  { 
    name: '博客', 
    href: '/blog', 
    icon: BookOpen,
    description: '求职干货分享',
  },
];

interface DropdownMenuProps {
  title: string;
  items: typeof productItems;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function DropdownMenu({ title, items, isOpen, onToggle, onClose }: DropdownMenuProps) {
  const { containerRef, handleKeyDown } = useFocusTrap(isOpen);
  const buttonRef = useRef<HTMLButtonElement>(null);

  // 处理键盘导航
  const handleItemKeyDown = useCallback((e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % items.length;
      const nextElement = containerRef.current?.querySelectorAll('a')[nextIndex] as HTMLElement;
      nextElement?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = index === 0 ? items.length - 1 : index - 1;
      const prevElement = containerRef.current?.querySelectorAll('a')[prevIndex] as HTMLElement;
      prevElement?.focus();
    } else if (e.key === 'Escape') {
      onClose();
      buttonRef.current?.focus();
    }
  }, [items.length, onClose, containerRef]);

  return (
    <div className="relative" ref={containerRef} onKeyDown={isOpen ? handleKeyDown : undefined}>
      <button
        ref={buttonRef}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className={cn(
          'flex items-center gap-1 px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
          'hover:text-brand-orange focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          isOpen ? 'text-brand-orange bg-brand-orange/5' : 'text-brand-gray-1'
        )}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {title}
        <ChevronDown 
          className={cn(
            'w-4 h-4 transition-transform duration-200',
            isOpen && 'rotate-180'
          )} 
        />
      </button>

      {/* Dropdown */}
      {isOpen && (
        <>
          {/* Backdrop */}
          <div 
            className="fixed inset-0 z-40" 
            onClick={onClose}
            aria-hidden="true"
          />
          
          {/* Menu */}
          <div 
            className={cn(
              'absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-border z-50',
              'py-2 animate-in fade-in slide-in-from-top-2 duration-200'
            )}
            role="menu"
          >
            {items.map((item, index) => {
              const Icon = item.icon;
              return (
                <Link
                  key={item.href}
                  to={item.href}
                  onClick={onClose}
                  onKeyDown={(e) => handleItemKeyDown(e, index)}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 text-sm transition-colors',
                    'hover:bg-brand-orange/5 focus:bg-brand-orange/5 focus:outline-none',
                    'group'
                  )}
                  role="menuitem"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-orange/20 transition-colors">
                    <Icon className="w-4 h-4 text-brand-orange" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{item.name}</div>
                    <div className="text-xs text-muted-foreground mt-0.5">{item.description}</div>
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

// 工具图标映射
const toolIconMap: Record<string, typeof Wrench> = {
  Wrench,
  Mail,
  Target,
  FileText,
  Globe,
  BookOpen,
  FileEdit,
  FileSearch,
  MessageSquare,
  DollarSign,
  HelpCircle,
};

// 工具下拉菜单组件
interface ToolsDropdownProps {
  config: {
    title: string;
    titleEn: string;
    items: Array<{
      id?: string;
      name: string;
      nameEn?: string;
      href: string;
      icon?: string;
      description?: string;
      descriptionEn?: string;
      enabled?: boolean;
      order?: number;
    }>;
  };
  isEnglish: boolean;
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function ToolsDropdown({ config, isEnglish, isOpen, onToggle, onClose }: ToolsDropdownProps) {
  const { containerRef, handleKeyDown } = useFocusTrap(isOpen);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  // 过滤并排序工具项
  const toolItems = config.items
    .filter(item => item.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleItemKeyDown = useCallback((e: React.KeyboardEvent, index: number) => {
    if (e.key === 'ArrowDown') {
      e.preventDefault();
      const nextIndex = (index + 1) % toolItems.length;
      const nextElement = containerRef.current?.querySelectorAll('a')[nextIndex] as HTMLElement;
      nextElement?.focus();
    } else if (e.key === 'ArrowUp') {
      e.preventDefault();
      const prevIndex = index === 0 ? toolItems.length - 1 : index - 1;
      const prevElement = containerRef.current?.querySelectorAll('a')[prevIndex] as HTMLElement;
      prevElement?.focus();
    } else if (e.key === 'Escape') {
      onClose();
      buttonRef.current?.focus();
    }
  }, [toolItems.length, onClose, containerRef]);

  if (toolItems.length === 0) return null;

  return (
    <div className="relative" ref={containerRef} onKeyDown={isOpen ? handleKeyDown : undefined}>
      <button
        ref={buttonRef}
        onClick={onToggle}
        onKeyDown={(e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            onToggle();
          }
        }}
        className={cn(
          'flex items-center gap-1 px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
          'hover:text-brand-orange focus:outline-none focus:ring-2 focus:ring-primary focus:ring-offset-2',
          isOpen ? 'text-brand-orange bg-brand-orange/5' : 'text-brand-gray-1'
        )}
        aria-expanded={isOpen}
        aria-haspopup="true"
      >
        {isEnglish ? config.titleEn : config.title}
        <ChevronDown 
          className={cn(
            'w-4 h-4 transition-transform duration-200',
            isOpen && 'rotate-180'
          )} 
        />
      </button>

      {isOpen && (
        <>
          <div 
            className="fixed inset-0 z-40" 
            onClick={onClose}
            aria-hidden="true"
          />
          
          <div 
            className={cn(
              'absolute top-full left-0 mt-2 w-64 bg-white rounded-xl shadow-xl border border-border z-50',
              'py-2 animate-in fade-in slide-in-from-top-2 duration-200'
            )}
            role="menu"
          >
            {toolItems.map((item, index) => {
              const IconComponent = toolIconMap[item.icon || ''] || Wrench;
              const name = isEnglish ? (item.nameEn || item.name) : item.name;
              const description = isEnglish ? (item.descriptionEn || item.description) : item.description;
              
              return (
                <Link
                  key={item.id || item.href}
                  to={item.href}
                  onClick={onClose}
                  onKeyDown={(e) => handleItemKeyDown(e, index)}
                  className={cn(
                    'flex items-start gap-3 px-4 py-3 text-sm transition-colors',
                    'hover:bg-brand-orange/5 focus:bg-brand-orange/5 focus:outline-none',
                    'group'
                  )}
                  role="menuitem"
                >
                  <div className="w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0 group-hover:bg-brand-orange/20 transition-colors">
                    <IconComponent className="w-4 h-4 text-brand-orange" />
                  </div>
                  <div>
                    <div className="font-medium text-foreground">{name}</div>
                    {description && (
                      <div className="text-xs text-muted-foreground mt-0.5">{description}</div>
                    )}
                  </div>
                </Link>
              );
            })}
          </div>
        </>
      )}
    </div>
  );
}

interface NavbarProps {
  showLanguageSwitcher?: boolean;
}

export default function Navbar({ showLanguageSwitcher = false }: NavbarProps) {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'product' | 'resource' | 'tools' | null>(null);
  const { isLoggedIn, canAccessAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useSiteConfig();
  useTranslation();

  const brandName =
    (config.siteName && config.siteName.trim()) ||
    (config.header?.logo && config.header.logo.trim()) ||
    'EvalShare';
  const brandTagline = (config.header?.tagline && config.header.tagline.trim()) || 'AI 简历评估诊断平台';
  const brandInitial = brandName.charAt(0).toUpperCase();

  // 当前语言 - 根据 URL 路径判断
  const isEnglish = location.pathname.startsWith('/en');

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  // 关闭移动端菜单当路由改变
  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  const isActive = (path: string) => {
    if (path === '/') {
      return location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const prefetchRoute = (_href: string) => {
    // 预留接口：后续如需路由预加载，可在此实现
  };

  const ctaStyle = config.header?.ctaStyle || 'solid';

  const ctaClassName =
    ctaStyle === 'outline'
      ? 'border border-brand-orange text-brand-orange bg-transparent hover:bg-brand-orange/5'
      : ctaStyle === 'ghost'
      ? 'text-brand-orange bg-transparent hover:bg-brand-orange/10'
      : 'bg-brand-orange hover:bg-brand-orange/90 text-white';

  // 移动端菜单焦点陷阱
  const { containerRef: mobileContainerRef, handleKeyDown: handleMobileKeyDown } = useFocusTrap(isMobileMenuOpen);

  return (
    <>
      {/* Skip Link for Accessibility */}
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:top-4 focus:left-4 focus:z-[60] 
                   focus:px-4 focus:py-2 focus:bg-primary focus:text-primary-foreground
                   focus:rounded-md focus:outline-none focus:ring-2 focus:ring-offset-2"
      >
        跳到主内容
      </a>

      <nav
        role="navigation"
        aria-label="主导航"
        className={cn(
          'fixed top-0 left-0 right-0 z-50 transition-all duration-500 ease-expo-out',
          isScrolled
            ? 'glass shadow-card py-3'
            : 'bg-transparent py-5'
        )}
      >
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex items-center justify-between">
            {/* Logo */}
            <Link
              to="/"
              className="flex items-center gap-2 group transition-transform duration-300 ease-elastic hover:scale-105"
              aria-label={`${brandName} - 返回首页`}
            >
              <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center shadow-glow">
                <span className="text-lg font-extrabold text-white">
                  {brandInitial}
                </span>
              </div>
              <div className="hidden sm:flex flex-col leading-tight">
                <span className="text-xl font-bold text-foreground">
                  {brandName}
                </span>
                <span className="text-[11px] text-brand-gray-2 mt-0.5">
                  {brandTagline}
                </span>
              </div>
            </Link>

            {/* Desktop Navigation */}
            <div className="hidden lg:flex items-center gap-0.5">
              {/* Product Dropdown */}
              <DropdownMenu
                title="产品"
                items={productItems}
                isOpen={activeDropdown === 'product'}
                onToggle={() => setActiveDropdown(activeDropdown === 'product' ? null : 'product')}
                onClose={() => setActiveDropdown(null)}
              />
              
              {/* Resource Dropdown */}
              <DropdownMenu
                title="资源"
                items={resourceItems}
                isOpen={activeDropdown === 'resource'}
                onToggle={() => setActiveDropdown(activeDropdown === 'resource' ? null : 'resource')}
                onClose={() => setActiveDropdown(null)}
              />

              {/* Tools Dropdown - 动态配置 */}
              {config.header?.tools?.enabled && (
                <ToolsDropdown
                  config={config.header.tools}
                  isEnglish={isEnglish}
                  isOpen={activeDropdown === 'tools'}
                  onToggle={() => setActiveDropdown(activeDropdown === 'tools' ? null : 'tools')}
                  onClose={() => setActiveDropdown(null)}
                />
              )}

              {/* Pricing Link */}
              <Link
                to="/pricing"
                onMouseEnter={() => prefetchRoute('/pricing')}
                onFocus={() => prefetchRoute('/pricing')}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
                  isActive('/pricing')
                    ? 'text-brand-orange'
                    : 'text-brand-gray-1 hover:text-brand-orange'
                )}
              >
                定价
                <span
                  className={cn(
                    'absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-orange transition-all duration-300 ease-expo-out',
                    isActive('/pricing') ? 'w-4' : 'w-0'
                  )}
                />
              </Link>

              {/* Templates Link */}
              <Link
                to="/templates"
                onMouseEnter={() => prefetchRoute('/templates')}
                onFocus={() => prefetchRoute('/templates')}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
                  isActive('/templates')
                    ? 'text-brand-orange'
                    : 'text-brand-gray-1 hover:text-brand-orange'
                )}
              >
                模板库
                <span
                  className={cn(
                    'absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-orange transition-all duration-300 ease-expo-out',
                    isActive('/templates') ? 'w-4' : 'w-0'
                  )}
                />
              </Link>
            </div>

            {/* Right Actions */}
            <div className="hidden lg:flex items-center gap-3">
              {/* 仅在首页显示语言切换，其他页面不显示 */}
              {location.pathname === '/' && <LanguageSwitcher />}

              {/* User Actions */}
              {isLoggedIn ? (
                <>
                  {/* 用户权益显示 */}
                  <UserEntitlementsDisplay className="hidden xl:flex" />
                  
                  {canAccessAdmin && (
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-brand-gray-1 hover:text-brand-orange transition-colors"
                    >
                      后台管理
                    </Link>
                  )}
                  <Link
                    to="/profile"
                    className={cn(
                      ctaClassName,
                      'px-4 py-2 rounded-lg font-medium shadow-glow transition-all'
                    )}
                  >
                    个人中心
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/login"
                    className="text-sm font-medium text-brand-gray-1 hover:text-brand-orange transition-colors"
                  >
                    登录
                  </Link>
                  <Link
                    to="/ats-checker"
                    onMouseEnter={() => prefetchRoute('/ats-checker')}
                    onFocus={() => prefetchRoute('/ats-checker')}
                    className={cn(
                      ctaClassName,
                      'px-6 py-2 rounded-lg font-medium shadow-glow transition-all'
                    )}
                  >
                    免费诊断简历
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors touch-target"
              aria-label={isMobileMenuOpen ? '关闭菜单' : '打开菜单'}
              aria-expanded={isMobileMenuOpen}
              aria-controls="mobile-menu"
            >
              {isMobileMenuOpen ? (
                <X className="w-6 h-6 text-foreground" />
              ) : (
                <Menu className="w-6 h-6 text-foreground" />
              )}
            </button>
          </div>

          {/* Mobile Menu */}
          <div
            id="mobile-menu"
            ref={mobileContainerRef}
            onKeyDown={isMobileMenuOpen ? handleMobileKeyDown : undefined}
            className={cn(
              'lg:hidden overflow-hidden transition-all duration-500 ease-expo-out',
              isMobileMenuOpen ? 'max-h-[80vh] opacity-100 mt-4' : 'max-h-0 opacity-0'
            )}
          >
            <div className="bg-card rounded-2xl shadow-card border border-border p-4 space-y-2 overflow-y-auto max-h-[70vh]">
              {/* Mobile Product Section */}
              <div className="pb-2 border-b border-border">
                <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  产品
                </div>
                {productItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                        isActive(item.href)
                          ? 'bg-brand-orange/10 text-brand-orange'
                          : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <div>
                        <div>{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Resource Section */}
              <div className="pb-2 border-b border-border">
                <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                  资源
                </div>
                {resourceItems.map((item) => {
                  const Icon = item.icon;
                  return (
                    <Link
                      key={item.href}
                      to={item.href}
                      onClick={() => setIsMobileMenuOpen(false)}
                      className={cn(
                        'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                        isActive(item.href)
                          ? 'bg-brand-orange/10 text-brand-orange'
                          : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                      )}
                    >
                      <Icon className="w-5 h-5" />
                      <div>
                        <div>{item.name}</div>
                        <div className="text-xs text-muted-foreground">{item.description}</div>
                      </div>
                    </Link>
                  );
                })}
              </div>

              {/* Mobile Tools Section - 动态配置 */}
              {config.header?.tools?.enabled && (
                <div className="pb-2 border-b border-border">
                  <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {isEnglish ? config.header.tools.titleEn : config.header.tools.title}
                  </div>
                  {config.header.tools.items
                    .filter(item => item.enabled !== false)
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((item) => {
                      const IconComponent = toolIconMap[item.icon || ''] || Wrench;
                      const name = isEnglish ? (item.nameEn || item.name) : item.name;
                      const description = isEnglish ? (item.descriptionEn || item.description) : item.description;
                      return (
                        <Link
                          key={item.id || item.href}
                          to={item.href}
                          onClick={() => setIsMobileMenuOpen(false)}
                          className={cn(
                            'flex items-center gap-3 px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                            isActive(item.href)
                              ? 'bg-brand-orange/10 text-brand-orange'
                              : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                          )}
                        >
                          <IconComponent className="w-5 h-5" />
                          <div>
                            <div>{name}</div>
                            {description && (
                              <div className="text-xs text-muted-foreground">{description}</div>
                            )}
                          </div>
                        </Link>
                      );
                    })}
                </div>
              )}

              {/* Other Links */}
              <div className="pb-2 border-b border-border space-y-1">
                <Link
                  to="/pricing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                    isActive('/pricing')
                      ? 'bg-brand-orange/10 text-brand-orange'
                      : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                  )}
                >
                  定价
                </Link>
                <Link
                  to="/templates"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                    isActive('/templates')
                      ? 'bg-brand-orange/10 text-brand-orange'
                      : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                  )}
                >
                  模板库
                </Link>
              </div>
              
              {/* Mobile Language Switch - 只在首页显示 */}
              {showLanguageSwitcher && (
                <div className="pt-2">
                  <LanguageSwitcher className="w-full justify-center" />
                </div>
              )}
              
              {/* Mobile Auth Actions */}
              <div className="pt-2 space-y-2">
                {isLoggedIn ? (
                  <>
                    {canAccessAdmin && (
                      <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full justify-center border-border">
                          后台管理
                        </Button>
                      </Link>
                    )}
                    <Link to="/profile" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-center border-border">
                        个人中心
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Button
                    className="w-full justify-center bg-brand-orange hover:bg-brand-orange/90 text-white touch-target"
                    onClick={() => {
                      navigate('/login', { state: { from: '/ats-checker' } });
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    免费诊断简历
                  </Button>
                )}
              </div>
            </div>
          </div>
        </div>
      </nav>
    </>
  );
}
