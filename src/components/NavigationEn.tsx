/**
 * English Navigation Component
 * Optimized UX: Dropdown menus, accessibility, mobile-friendly
 * All text in English, region selector only (no language switch)
 */

import { useState, useEffect, useRef, useCallback } from 'react';
import { Link, useLocation, useNavigate } from 'react-router-dom';
import { Menu, X, ChevronDown, FileSearch, FileEdit, Mail, MessageSquare, DollarSign, HelpCircle, BookOpen, Briefcase, Wrench, Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useAuth } from '@/contexts/auth-core';
import { UserEntitlementsDisplay } from '@/components/UserEntitlementsDisplay';
import { RegionSelector } from '@/components/RegionSelector';
import { cn } from '@/lib/utils';
import { useFocusTrap } from '@/components/AccessibleComponents';

// Product menu items - English
const productItems = [
  { 
    name: 'ATS Check', 
    href: '/en/ats-checker', 
    icon: FileSearch,
    description: 'Check resume match score',
  },
  { 
    name: 'Resume Editor', 
    href: '/en/resume-editor', 
    icon: FileEdit,
    description: 'AI-powered resume editor',
  },
  { 
    name: 'Cover Letter', 
    href: '/en/cover-letter', 
    icon: Mail,
    description: 'AI-generated cover letters',
  },
  { 
    name: 'AI Interview', 
    href: '/en/ai-interview', 
    icon: MessageSquare,
    description: 'Practice mock interviews',
  },
];

// Resource menu items - English
const resourceItems = [
  { 
    name: 'Salary Guide', 
    href: '/en/salary-guide', 
    icon: DollarSign,
    description: 'Salary references by role',
  },
  { 
    name: 'Interview Q&A', 
    href: '/en/interview-prep', 
    icon: HelpCircle,
    description: 'Common interview questions',
  },
  { 
    name: 'Job Roadmap', 
    href: '/en/job-goal-planner', 
    icon: Briefcase,
    description: 'Plan your career path',
  },
  { 
    name: 'Blog', 
    href: '/en/blog', 
    icon: BookOpen,
    description: 'Job search tips & guides',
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

// Tools icon mapping
const toolIconMap: Record<string, typeof Wrench> = {
  Wrench,
  Mail,
  Globe,
  BookOpen,
  FileEdit,
  FileSearch,
  MessageSquare,
  DollarSign,
  HelpCircle,
};

// Tools dropdown component
interface ToolsDropdownProps {
  config: {
    titleEn: string;
    items: Array<{
      id?: string;
      nameEn?: string;
      href: string;
      icon?: string;
      descriptionEn?: string;
      enabled?: boolean;
      order?: number;
    }>;
  };
  isOpen: boolean;
  onToggle: () => void;
  onClose: () => void;
}

function ToolsDropdown({ config, isOpen, onToggle, onClose }: ToolsDropdownProps) {
  const { containerRef, handleKeyDown } = useFocusTrap(isOpen);
  const buttonRef = useRef<HTMLButtonElement>(null);
  
  const toolItems = config.items
    .filter(item => item.enabled !== false)
    .sort((a, b) => (a.order || 0) - (b.order || 0));

  const handleItemKeyDown = useCallback(
    (e: React.KeyboardEvent, index: number) => {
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
    },
    [toolItems.length, onClose, containerRef]
  );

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
        {config.titleEn}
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
              const name = item.nameEn || item.nameEn;
              const description = item.descriptionEn;
              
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

export default function NavigationEn() {
  const [isScrolled, setIsScrolled] = useState(false);
  const [isMobileMenuOpen, setIsMobileMenuOpen] = useState(false);
  const [activeDropdown, setActiveDropdown] = useState<'product' | 'resource' | 'tools' | null>(null);
  const { isLoggedIn, canAccessAdmin } = useAuth();
  const location = useLocation();
  const navigate = useNavigate();
  const { config } = useSiteConfig();

  const brandName = config.siteName || 'EvalShare';
  const brandTagline = 'AI Resume Platform';

  useEffect(() => {
    const handleScroll = () => {
      setIsScrolled(window.scrollY > 50);
    };
    window.addEventListener('scroll', handleScroll, { passive: true });
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

  useEffect(() => {
    setIsMobileMenuOpen(false);
    setActiveDropdown(null);
  }, [location.pathname]);

  const isActive = (path: string) => {
    if (path === '/en') {
      return location.pathname === '/en' || location.pathname === '/';
    }
    return location.pathname.startsWith(path);
  };

  const prefetchRoute = (href: string) => {
    const pages: Record<string, () => Promise<unknown>> = {
      '/en/ats-checker': () => import('@/pages/ATSCheckerEn'),
      '/en/resume-editor': () => import('@/pages/ResumeEditorEn'),
      '/en/job-tracker': () => import('@/pages/JobTrackerEn'),
      '/en/job-goal-planner': () => import('@/pages/JobGoalPlannerEn'),
      '/en/templates': () => import('@/pages/TemplatesEn'),
      '/en/blog': () => import('@/pages/BlogEn'),
      '/en/pricing': () => import('@/pages/PricingEn'),
      '/en/ai-interview': () => import('@/pages/AIInterviewEn'),
    };
    
    const loader = pages[href];
    if (loader) {
      loader().catch(() => {});
    }
  };

  const ctaStyle = config.header?.ctaStyle || 'solid';
  const ctaClassName =
    ctaStyle === 'outline'
      ? 'border border-brand-orange text-brand-orange bg-transparent hover:bg-brand-orange/5'
      : ctaStyle === 'ghost'
      ? 'text-brand-orange bg-transparent hover:bg-brand-orange/10'
      : 'bg-brand-orange hover:bg-brand-orange/90 text-white';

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
        Skip to main content
      </a>

      <nav
        role="navigation"
        aria-label="Main navigation"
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
              to="/en"
              className="flex items-center gap-2 group transition-transform duration-300 ease-elastic hover:scale-105"
              aria-label={`${brandName} - Back to home`}
            >
              <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center shadow-glow">
                <span className="text-lg font-extrabold text-white">
                  {brandName.charAt(0).toUpperCase()}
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
                title="Products"
                items={productItems}
                isOpen={activeDropdown === 'product'}
                onToggle={() => setActiveDropdown(activeDropdown === 'product' ? null : 'product')}
                onClose={() => setActiveDropdown(null)}
              />
              
              {/* Resource Dropdown */}
              <DropdownMenu
                title="Resources"
                items={resourceItems}
                isOpen={activeDropdown === 'resource'}
                onToggle={() => setActiveDropdown(activeDropdown === 'resource' ? null : 'resource')}
                onClose={() => setActiveDropdown(null)}
              />

              {/* Tools Dropdown */}
              {config.header?.tools?.enabled && (
                <ToolsDropdown
                  config={config.header.tools}
                  isOpen={activeDropdown === 'tools'}
                  onToggle={() => setActiveDropdown(activeDropdown === 'tools' ? null : 'tools')}
                  onClose={() => setActiveDropdown(null)}
                />
              )}

              {/* Pricing Link */}
              <Link
                to="/en/pricing"
                onMouseEnter={() => prefetchRoute('/en/pricing')}
                onFocus={() => prefetchRoute('/en/pricing')}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
                  isActive('/en/pricing')
                    ? 'text-brand-orange'
                    : 'text-brand-gray-1 hover:text-brand-orange'
                )}
              >
                Pricing
                <span
                  className={cn(
                    'absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-orange transition-all duration-300 ease-expo-out',
                    isActive('/en/pricing') ? 'w-4' : 'w-0'
                  )}
                />
              </Link>

              {/* Templates Link */}
              <Link
                to="/en/templates"
                onMouseEnter={() => prefetchRoute('/en/templates')}
                onFocus={() => prefetchRoute('/en/templates')}
                className={cn(
                  'relative px-4 py-2 text-sm font-medium transition-all duration-300 rounded-lg',
                  isActive('/en/templates')
                    ? 'text-brand-orange'
                    : 'text-brand-gray-1 hover:text-brand-orange'
                )}
              >
                Templates
                <span
                  className={cn(
                    'absolute bottom-1 left-1/2 -translate-x-1/2 h-0.5 bg-brand-orange transition-all duration-300 ease-expo-out',
                    isActive('/en/templates') ? 'w-4' : 'w-0'
                  )}
                />
              </Link>
            </div>

            {/* Right Actions - Only show language switcher on homepage */}
            <div className="hidden lg:flex items-center gap-3">
              {/* Only show language switcher on homepage */}
              {location.pathname === '/en' && (
                <RegionSelector isEnglish={true} variant="language-only" />
              )}

              {/* User Actions */}
              {isLoggedIn ? (
                <>
                  <UserEntitlementsDisplay className="hidden xl:flex" />
                  
                  {canAccessAdmin && (
                    <Link
                      to="/admin"
                      className="text-sm font-medium text-brand-gray-1 hover:text-brand-orange transition-colors"
                    >
                      Admin
                    </Link>
                  )}
                  <Link
                    to="/en/profile"
                    className={cn(
                      ctaClassName,
                      'px-4 py-2 rounded-lg font-medium shadow-glow transition-all'
                    )}
                  >
                    Profile
                  </Link>
                </>
              ) : (
                <>
                  <Link
                    to="/en/login"
                    className="text-sm font-medium text-brand-gray-1 hover:text-brand-orange transition-colors"
                  >
                    Sign In
                  </Link>
                  <Link
                    to="/en/ats-checker"
                    onMouseEnter={() => prefetchRoute('/en/ats-checker')}
                    onFocus={() => prefetchRoute('/en/ats-checker')}
                    className={cn(
                      ctaClassName,
                      'px-6 py-2 rounded-lg font-medium shadow-glow transition-all'
                    )}
                  >
                    Free Resume Check
                  </Link>
                </>
              )}
            </div>

            {/* Mobile Menu Button */}
            <button
              onClick={() => setIsMobileMenuOpen(!isMobileMenuOpen)}
              className="lg:hidden p-2 rounded-lg hover:bg-muted transition-colors touch-target"
              aria-label={isMobileMenuOpen ? 'Close menu' : 'Open menu'}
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
                  Products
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
                  Resources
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

              {/* Mobile Tools Section */}
              {config.header?.tools?.enabled && (
                <div className="pb-2 border-b border-border">
                  <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    {config.header.tools.titleEn}
                  </div>
                  {config.header.tools.items
                    .filter(item => item.enabled !== false)
                    .sort((a, b) => (a.order || 0) - (b.order || 0))
                    .map((item) => {
                      const IconComponent = toolIconMap[item.icon || ''] || Wrench;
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
                            <div>{item.nameEn}</div>
                            {item.descriptionEn && (
                              <div className="text-xs text-muted-foreground">{item.descriptionEn}</div>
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
                  to="/en/pricing"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                    isActive('/en/pricing')
                      ? 'bg-brand-orange/10 text-brand-orange'
                      : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                  )}
                >
                  Pricing
                </Link>
                <Link
                  to="/en/templates"
                  onClick={() => setIsMobileMenuOpen(false)}
                  className={cn(
                    'block px-4 py-3 rounded-xl text-sm font-medium transition-all duration-300',
                    isActive('/en/templates')
                      ? 'bg-brand-orange/10 text-brand-orange'
                      : 'text-brand-gray-1 hover:bg-brand-gray-3 hover:text-brand-orange'
                  )}
                >
                  Templates
                </Link>
              </div>
              
              {/* Mobile Region Selector - Only on homepage */}
              {location.pathname === '/en' && (
                <div className="pt-2">
                  <div className="px-4 py-2 text-xs font-semibold text-muted-foreground uppercase tracking-wider">
                    Language
                  </div>
                  <div className="px-4 py-2">
                    <RegionSelector isEnglish={true} variant="language-only" />
                  </div>
                </div>
              )}
              
              {/* Mobile Auth Actions */}
              <div className="pt-2 space-y-2">
                {isLoggedIn ? (
                  <>
                    {canAccessAdmin && (
                      <Link to="/admin" onClick={() => setIsMobileMenuOpen(false)}>
                        <Button variant="outline" className="w-full justify-center border-border">
                          Admin
                        </Button>
                      </Link>
                    )}
                    <Link to="/en/profile" onClick={() => setIsMobileMenuOpen(false)}>
                      <Button variant="outline" className="w-full justify-center border-border">
                        Profile
                      </Button>
                    </Link>
                  </>
                ) : (
                  <Button
                    className="w-full justify-center bg-brand-orange hover:bg-brand-orange/90 text-white touch-target"
                    onClick={() => {
                      navigate('/en/login', { state: { from: '/en/ats-checker' } });
                      setIsMobileMenuOpen(false);
                    }}
                  >
                    Free Resume Check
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
