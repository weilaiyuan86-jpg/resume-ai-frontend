/**
 * 优化的导航组件
 * Optimized Navigation Component
 * 
 * 改进导航结构，提高用户体验
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Menu, X, ChevronDown, Home, FileText, DollarSign, BookOpen, LogIn, UserPlus } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { UserEntitlementsDisplay } from '@/components/UserEntitlementsDisplay';

interface NavItem {
  label: string;
  href: string;
  icon?: React.ElementType;
  children?: { label: string; href: string; description?: string }[];
}

const navItems: NavItem[] = [
  {
    label: '首页',
    href: '/',
    icon: Home,
  },
  {
    label: '产品',
    href: '#',
    icon: FileText,
    children: [
      { label: 'ATS 检测', href: '/ats-checker', description: '简历 ATS 兼容性检测' },
      { label: '简历编辑', href: '/resume-editor', description: 'AI 智能简历优化' },
      { label: '求职信', href: '/cover-letter', description: 'AI 求职信生成' },
      { label: 'AI 面试', href: '/ai-interview', description: 'AI 模拟面试练习' },
    ],
  },
  {
    label: '资源',
    href: '#',
    icon: BookOpen,
    children: [
      { label: '薪资指南', href: '/salary-guide', description: '科技行业薪资数据' },
      { label: '面试题库', href: '/interview-prep', description: '10 万 + 真实面试题' },
      { label: '博客', href: '/blog', description: '求职技巧与经验' },
    ],
  },
  {
    label: '定价',
    href: '/pricing',
    icon: DollarSign,
  },
];

export function OptimizedNavbar() {
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false);

  const isLoggedIn = false; // 从 auth context 获取

  return (
    <nav className="sticky top-0 z-50 bg-white/95 backdrop-blur border-b">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-16">
          {/* Logo */}
          <Link to="/" className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center">
              <span className="text-lg font-bold text-white">E</span>
            </div>
            <span className="text-xl font-bold">EvalShare</span>
          </Link>

          {/* Desktop Navigation */}
          <div className="hidden md:flex items-center gap-1">
            {navItems.map((item) => (
              <div key={item.label}>
                {item.children ? (
                  <DropdownMenu>
                    <DropdownMenuTrigger asChild>
                      <Button
                        variant="ghost"
                        className="gap-2"
                      >
                        {item.icon && <item.icon className="w-4 h-4" />}
                        {item.label}
                        <ChevronDown className="w-4 h-4" />
                      </Button>
                    </DropdownMenuTrigger>
                    <DropdownMenuContent className="w-64">
                      {item.children.map((child) => (
                        <DropdownMenuItem key={child.label} asChild>
                          <Link
                            to={child.href}
                            className="flex flex-col gap-1 cursor-pointer"
                          >
                            <span className="font-medium">{child.label}</span>
                            {child.description && (
                              <span className="text-xs text-muted-foreground">
                                {child.description}
                              </span>
                            )}
                          </Link>
                        </DropdownMenuItem>
                      ))}
                    </DropdownMenuContent>
                  </DropdownMenu>
                ) : (
                  <Button
                    variant="ghost"
                    className="gap-2"
                    asChild
                  >
                    <Link to={item.href}>
                      {item.icon && <item.icon className="w-4 h-4" />}
                      {item.label}
                    </Link>
                  </Button>
                )}
              </div>
            ))}
          </div>

          {/* Right Side */}
          <div className="hidden md:flex items-center gap-4">
            {/* 用户权益显示 */}
            {isLoggedIn && <UserEntitlementsDisplay />}

            {/* Auth Buttons */}
            {isLoggedIn ? (
              <Button variant="outline" asChild>
                <Link to="/dashboard">
                  <UserPlus className="w-4 h-4 mr-2" />
                  控制台
                </Link>
              </Button>
            ) : (
              <>
                <Button variant="ghost" asChild>
                  <Link to="/login">
                    <LogIn className="w-4 h-4 mr-2" />
                    登录
                  </Link>
                </Button>
                <Button className="bg-brand-orange hover:bg-brand-orange/90" asChild>
                  <Link to="/register">
                    <UserPlus className="w-4 h-4 mr-2" />
                    免费注册
                  </Link>
                </Button>
              </>
            )}
          </div>

          {/* Mobile Menu Button */}
          <Button
            variant="ghost"
            size="icon"
            className="md:hidden"
            onClick={() => setMobileMenuOpen(!mobileMenuOpen)}
          >
            {mobileMenuOpen ? (
              <X className="w-6 h-6" />
            ) : (
              <Menu className="w-6 h-6" />
            )}
          </Button>
        </div>
      </div>

      {/* Mobile Menu */}
      {mobileMenuOpen && (
        <div className="md:hidden border-t bg-white">
          <div className="px-4 py-4 space-y-4">
            {navItems.map((item) => (
              <div key={item.label}>
                {item.children ? (
                  <div className="space-y-2">
                    <div className="font-medium flex items-center gap-2">
                      {item.icon && <item.icon className="w-4 h-4" />}
                      {item.label}
                    </div>
                    <div className="pl-6 space-y-2">
                      {item.children.map((child) => (
                        <Link
                          key={child.label}
                          to={child.href}
                          className="block py-2 text-sm text-muted-foreground hover:text-foreground"
                          onClick={() => setMobileMenuOpen(false)}
                        >
                          {child.label}
                        </Link>
                      ))}
                    </div>
                  </div>
                ) : (
                  <Link
                    to={item.href}
                    className="block py-2 font-medium"
                    onClick={() => setMobileMenuOpen(false)}
                  >
                    {item.label}
                  </Link>
                )}
              </div>
            ))}

            {/* Mobile Auth */}
            <div className="pt-4 border-t space-y-2">
              {isLoggedIn ? (
                <Button variant="outline" className="w-full" asChild>
                  <Link to="/dashboard">控制台</Link>
                </Button>
              ) : (
                <>
                  <Button variant="ghost" className="w-full" asChild>
                    <Link to="/login">登录</Link>
                  </Button>
                  <Button className="w-full bg-brand-orange" asChild>
                    <Link to="/register">免费注册</Link>
                  </Button>
                </>
              )}
            </div>
          </div>
        </div>
      )}
    </nav>
  );
}

/**
 * 面包屑导航组件
 */
interface BreadcrumbItem {
  label: string;
  href?: string;
}

interface BreadcrumbProps {
  items: BreadcrumbItem[];
}

export function Breadcrumb({ items }: BreadcrumbProps) {
  return (
    <nav className="flex items-center gap-2 text-sm text-muted-foreground py-4">
      {items.map((item, index) => (
        <div key={index} className="flex items-center gap-2">
          {index > 0 && <span className="text-gray-400">/</span>}
          {item.href ? (
            <Link
              to={item.href}
              className="hover:text-foreground transition-colors"
            >
              {item.label}
            </Link>
          ) : (
            <span className="text-foreground font-medium">{item.label}</span>
          )}
        </div>
      ))}
    </nav>
  );
}

export default { OptimizedNavbar, Breadcrumb };
