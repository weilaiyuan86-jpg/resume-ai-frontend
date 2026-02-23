/**
 * 后台管理页面 - 重构版（含路由懒加载）
 * Admin Dashboard - Refactored with Lazy Loading
 */

import { useState, Suspense, lazy } from 'react';
import type { ReactNode } from 'react';
import { useNavigate } from 'react-router-dom';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  CreditCard,
  Sparkles,
  Palette,
  Search,
  Menu,
  X,
  Save,
  RefreshCw,
  ChevronRight,
  LogOut,
  Bell,
  Home,
  BookOpen,
  ShoppingCart,
  Key,
  BarChart3,
  ShieldCheck,
  Tag,
  GitCommit,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Separator } from '@/components/ui/separator';
import { Skeleton } from '@/components/ui/skeleton';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { useAuth } from '@/contexts/auth-core';
import { usePermission, Permission } from '@/hooks/usePermission';
import { useDashboardStore } from '@/stores/admin/dashboard';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { ScrollArea } from '@/components/ui/scroll-area';

// 立即加载的组件
import AdminContentPanel from './AdminContentPanel';
import AIAdmin from './AIAdmin';

// 懒加载的页面组件
const DashboardPage = lazy(() => import('./admin/dashboard'));
const DashboardEnhanced = lazy(() => import('./admin/DashboardEnhanced'));
const UsersPage = lazy(() => import('./admin/users'));
const KeywordResearchTool = lazy(() => import('./admin/KeywordResearchTool'));
const KeywordSettings = lazy(() => import('./admin/KeywordSettings'));
const AIGenerateContentPage = lazy(() => import('./admin/AIGenerateContentPage'));
const ContentQualityManagement = lazy(() => import('./admin/ContentQualityManagement'));
const SubscriptionsPage = lazy(() => import('./admin/SubscriptionsPage'));
const CouponsPage = lazy(() => import('./admin/CouponsPage'));
const PaymentSettingsPage = lazy(() => import('./admin/settings/PaymentSettings'));
const OrderManagementPage = lazy(() => import('./admin/OrderManagement'));
const EntitlementsConfigPage = lazy(() => import('./admin/EntitlementsConfig'));
const AnalyticsDashboardPage = lazy(() => import('./admin/AnalyticsDashboard'));
const AppearanceSettingsPage = lazy(() => import('./admin/settings/AppearanceSettings'));
const SystemSettingsPage = lazy(() => import('./admin/settings/SystemSettings'));
const OAuthSettingsPage = lazy(() => import('./admin/settings/OAuthSettings'));
const SecurityOverviewPage = lazy(() => import('./admin/SecurityOverview'));
const AdminChangelogManagement = lazy(() => import('./admin/AdminChangelogManagement'));

// 加载占位符
function PageSkeleton() {
  return (
    <div className="space-y-4">
      <Skeleton className="h-8 w-48" />
      <div className="grid grid-cols-3 gap-4">
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
        <Skeleton className="h-32" />
      </div>
      <Skeleton className="h-64" />
    </div>
  );
}

// 侧边栏菜单配置
interface MenuItem {
  id: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  permission?: Permission;
  badge?: number;
}

const menuItems: MenuItem[] = [
  { id: 'dashboard', name: '仪表盘', icon: LayoutDashboard },
  { id: 'users', name: '用户管理', icon: Users, permission: Permission.USERS_VIEW },
  { id: 'content', name: '内容管理', icon: FileText, permission: Permission.CONTENT_VIEW },
  { id: 'content-quality', name: '内容质量', icon: BookOpen, permission: Permission.CONTENT_VIEW },
  { id: 'ai-content', name: 'AI 生成内容', icon: Sparkles, permission: Permission.CONTENT_VIEW },
  { id: 'keywords', name: '关键词研究', icon: Search, permission: Permission.KEYWORDS_VIEW },
  { id: 'keywords-settings', name: '关键词配置', icon: Settings, permission: Permission.KEYWORDS_VIEW },
  { id: 'analytics', name: '数据分析', icon: BarChart3, permission: Permission.PAYMENT_VIEW },
  { id: 'orders', name: '订单管理', icon: ShoppingCart, permission: Permission.PAYMENT_VIEW },
  { id: 'entitlements', name: '会员权益', icon: CreditCard, permission: Permission.PAYMENT_VIEW },
  { id: 'subscriptions', name: '订阅管理', icon: CreditCard, permission: Permission.PAYMENT_VIEW },
  { id: 'coupons', name: '优惠券', icon: Tag, permission: Permission.PAYMENT_VIEW },
  { id: 'payments', name: '支付配置', icon: CreditCard, permission: Permission.PAYMENT_VIEW },
  { id: 'security', name: '安全监控', icon: ShieldCheck, permission: Permission.SETTINGS_VIEW },
  { id: 'oauth', name: '第三方登录', icon: Key, permission: Permission.SETTINGS_VIEW },
  { id: 'ai', name: 'AI 配置', icon: Sparkles, permission: Permission.AI_CONFIG_VIEW },
  { id: 'appearance', name: '外观设置', icon: Palette, permission: Permission.SETTINGS_VIEW },
  { id: 'settings', name: '系统设置', icon: Settings, permission: Permission.SETTINGS_VIEW },
  { id: 'changelog', name: '更新日志', icon: GitCommit, permission: Permission.SETTINGS_VIEW },
  { id: 'guide', name: '使用教程', icon: BookOpen },
];

// 渲染各页面内容
function renderPage(pageId: string, onNavigate: (tab: string) => void): ReactNode {
  switch (pageId) {
    case 'dashboard':
      return <DashboardEnhanced />;
    case 'users':
      return <UsersPage />;
    case 'content':
      return <AdminContentPanel />;
    case 'content-quality':
      return <ContentQualityManagement />;
    case 'ai-content':
      return <AIGenerateContentPage />;
    case 'keywords':
      return <KeywordResearchTool />;
    case 'keywords-settings':
      return <KeywordSettings />;
    case 'orders':
      return <OrderManagementPage />;
    case 'analytics':
      return <AnalyticsDashboardPage />;
    case 'entitlements':
      return <EntitlementsConfigPage />;
    case 'subscriptions':
      return <SubscriptionsPage />;
    case 'coupons':
      return <CouponsPage />;
    case 'payments':
      return <PaymentSettingsPage />;
    case 'security':
      return <SecurityOverviewPage />;
    case 'oauth':
      return <OAuthSettingsPage />;
    case 'ai':
      return <AIAdmin />;
    case 'appearance':
      return <AppearanceSettingsPage />;
    case 'settings':
      return <SystemSettingsPage />;
    case 'changelog':
      return <AdminChangelogManagement />;
    case 'guide':
      return <AdminGuidePage onNavigate={onNavigate} />;
    default:
      return <DashboardPage onNavigate={onNavigate} />;
  }
}

interface AdminGuidePageProps {
  onNavigate: (tab: string) => void;
}

function AdminGuidePage({ onNavigate }: AdminGuidePageProps) {
  return (
    <div className="space-y-8">
      <div className="space-y-3">
        <h2 className="text-2xl font-bold">后台使用教程</h2>
        <p className="text-sm text-muted-foreground">
          面向运营和非技术同事的后台操作说明，帮助快速完成基础配置并安全上线。
        </p>
      </div>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">一、后台入口与角色</h3>
        <div className="space-y-1 text-sm text-muted-foreground">
          <p>1. 后台地址：浏览器访问 /admin，通过邮箱密码登录。</p>
          <p>2. 拥有后台权限的角色包括：super_admin、admin、viewer。</p>
          <p>3. 不同角色拥有不同权限，建议只给核心成员分配管理员角色。</p>
        </div>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">二、网站基础信息配置</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate('settings')}
          >
            前往系统设置
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          用于配置网站名称、URL、支持邮箱、Logo、ICP备案等，对外展示信息会直接影响到前台页面。
        </p>
        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
          <li>在左侧菜单点击「系统设置」。</li>
          <li>在页面上方 Tab 中选择「网站信息」。</li>
          <li>填写网站名称、网站 URL、支持邮箱。</li>
          <li>根据需要填写 Logo URL、Favicon URL、ICP 备案号和版权信息。</li>
          <li>点击右上角「保存设置」，刷新前台页面查看效果。</li>
        </ol>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">三、外观与主题配置</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate('appearance')}
          >
            前往外观设置
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          用于调整品牌主色、字体、圆角风格以及动效，让前台视觉与品牌风格一致。
        </p>
        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
          <li>点击左侧菜单「外观设置」。</li>
          <li>选择合适的主色调和字体。</li>
          <li>根据喜好调整圆角大小、是否启用动画。</li>
          <li>点击页面右上角「保存配置」，前台刷新后生效。</li>
        </ol>
      </section>

      <section className="space-y-3">
        <div className="flex items-center justify-between gap-2">
          <h3 className="text-lg font-semibold">四、支付配置与收费功能开关</h3>
          <Button
            size="sm"
            variant="outline"
            onClick={() => onNavigate('payments')}
          >
            前往支付配置
          </Button>
        </div>
        <p className="text-sm text-muted-foreground">
          在这里接入 Stripe、PayPal、支付宝、微信支付等渠道，并控制是否对用户开放支付。
        </p>
        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
          <li>点击左侧菜单「支付配置」。</li>
          <li>选择需要启用的支付渠道，开启「启用」开关。</li>
          <li>在对应区域填写支付服务商提供的密钥和参数。</li>
          <li>可先开启测试模式进行自测，确认无误后再切换为生产模式。</li>
          <li>保存配置后，前台价格页会根据支付开关自动展示或隐藏支付入口。</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">五、AI 配置与功能开关</h3>
        <p className="text-sm text-muted-foreground">
          用于配置简历评估、ATS 检测、求职信生成等 AI 能力的接口 Key，并控制是否对外开放。
        </p>
        <ol className="list-decimal list-inside space-y-1 text-sm text-muted-foreground">
          <li>点击左侧菜单「AI 配置」。</li>
          <li>填写模型服务提供的 API Key 等必要参数。</li>
          <li>在系统设置中配置功能开关，例如是否开启 Chatbot、网站分析等。</li>
          <li>建议先用内部账号自测体验，再逐步对正式用户开放。</li>
        </ol>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">六、上线前 10 分钟 Checklist</h3>
        <p className="text-sm text-muted-foreground">
          在对外推广或引流前，建议用 10 分钟完成下面这轮快速自查，避免明显的「体验型事故」。
        </p>
        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
          <li>用普通用户账号走一遍：注册 → 登录 → 完成一次核心功能（如 ATS 检测 / 简历评估）。</li>
          <li>在前台打开价格页，确认支付入口展示正常，货币与价格文案正确。</li>
          <li>完成一次从下单到支付成功的完整支付流程（使用测试环境或小额订单）。</li>
          <li>在「系统设置 → 网站信息」确认网站名称 / URL / 支持邮箱 / ICP / 版权信息已按正式品牌填写。</li>
          <li>在「外观设置」确认主题颜色、字体符合品牌要求，Logo、Favicon 在前台展示正常。</li>
          <li>用手机设备访问首页和核心页面，确认布局在移动端没有明显错位。</li>
          <li>在「AI 配置」中确认所需的 API Key 已配置且可正常调用，不会提示额度或鉴权错误。</li>
          <li>检查至少一个普通用户和一个管理员账号，验证后台权限控制是否符合预期（普通用户无法访问 /admin）。</li>
        </ul>
      </section>

      <section className="space-y-3">
        <h3 className="text-lg font-semibold">七、常见问题与排查思路</h3>
        <ul className="list-disc list-inside space-y-1 text-sm text-muted-foreground">
          <li>
            修改配置后前台无变化：确认是否点击了保存按钮，并刷新前台页面或清空浏览器缓存。
          </li>
          <li>
            支付入口不显示：检查是否至少有一个支付渠道已启用且配置完整。
          </li>
          <li>
            用户无法访问后台：确认该账号角色是否为 super_admin、admin 或 viewer。
          </li>
        </ul>
      </section>
    </div>
  );
}

export default function AdminNew() {
  const navigate = useNavigate();
  const { logout, user } = useAuth();
  const { hasPermission } = usePermission();
  
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);

  const { stats: dashboardStats, fetchStats: fetchDashboardStats } = useDashboardStore();
  const notifications = dashboardStats?.recentActivity || [];
  const unreadCount = notifications.length;

  // 过滤有权限的菜单
  const filteredMenuItems = menuItems.filter(
    item => !item.permission || hasPermission(item.permission)
  );

  // 处理导航
  const handleNavigate = (tab: string) => {
    setActiveTab(tab);
  };

  const handleRefresh = async () => {
    setIsRefreshing(true);
    try {
      window.dispatchEvent(new CustomEvent('admin:refresh', { detail: { tab: activeTab } }));
      await fetchDashboardStats();
      const { error } = useDashboardStore.getState();
      if (error) {
        toast.error(error);
      } else {
        toast.success('数据已刷新');
      }
    } finally {
      setIsRefreshing(false);
    }
  };

  // 保存配置
  const handleSave = () => {
    // 触发全局保存事件
    window.dispatchEvent(new CustomEvent('admin:save', { detail: { tab: activeTab } }));
  };

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  return (
    <div className="min-h-screen bg-gray-50/50">
      {/* 顶部导航 */}
      <header className="bg-white border-b sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Button 
              variant="ghost" 
              size="icon" 
              onClick={() => setSidebarOpen(!sidebarOpen)}
              className="lg:hidden"
            >
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <div className="flex items-center gap-3">
              <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
                <span className="text-white font-bold text-sm">E</span>
              </div>
              <h1 className="text-lg font-bold hidden sm:block">EvalShare 管理后台</h1>
            </div>
          </div>

          <div className="flex items-center gap-2">
            {/* 通知中心 */}
            <DropdownMenu>
              <DropdownMenuTrigger asChild>
                <Button
                  variant="ghost"
                  size="icon"
                  className="relative"
                >
                  <Bell className="w-5 h-5" />
                  {unreadCount > 0 && (
                    <span className="absolute -top-1 -right-1 min-w-4 h-4 bg-red-500 text-white text-[10px] rounded-full flex items-center justify-center px-0.5">
                      {unreadCount > 9 ? '9+' : unreadCount}
                    </span>
                  )}
                </Button>
              </DropdownMenuTrigger>
              <DropdownMenuContent align="end" className="w-80">
                <DropdownMenuLabel className="flex items-center justify-between">
                  <span>系统通知</span>
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => {
                      toast.success('已标记为已读');
                    }}
                  >
                    全部已读
                  </Button>
                </DropdownMenuLabel>
                <DropdownMenuSeparator />
                <ScrollArea className="h-80">
                  <div className="space-y-3 p-2">
                    {notifications.length === 0 ? (
                      <p className="py-6 text-center text-xs text-muted-foreground">
                        暂无新的系统通知
                      </p>
                    ) : (
                      notifications.map((item, index) => (
                        <div key={index} className="flex gap-3 rounded-md p-2 hover:bg-muted/60">
                          <div className="mt-1">
                            <span className="flex h-6 w-6 items-center justify-center rounded-full bg-blue-500/10 text-blue-500">
                              <Bell className="h-3 w-3" />
                            </span>
                          </div>
                          <div className="space-y-1">
                            <div className="flex items-center justify-between gap-2">
                              <p className="text-sm font-medium">{item.action}</p>
                              <span className="text-[10px] text-muted-foreground">
                                {item.time}
                              </span>
                            </div>
                            <p className="text-xs text-muted-foreground">{item.user}</p>
                          </div>
                        </div>
                      ))
                    )}
                  </div>
                </ScrollArea>
              </DropdownMenuContent>
            </DropdownMenu>

            <Button
              variant="outline"
              size="sm"
              onClick={handleRefresh}
              disabled={isRefreshing}
              className="hidden sm:flex"
            >
              <RefreshCw className={cn('w-4 h-4 mr-2', isRefreshing ? 'animate-spin' : '')} />
              刷新
            </Button>
            
            <Button size="sm" onClick={handleSave} className="hidden sm:flex">
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
            
            <Separator orientation="vertical" className="h-6 hidden sm:block" />
            
            <Button
              variant="outline"
              size="sm"
              onClick={() => navigate('/')}
              className="hidden md:flex"
            >
              <Home className="w-4 h-4 mr-2" />
              前台首页
            </Button>
            
            <div className="flex items-center gap-2">
              <div className="text-right hidden md:block">
                <p className="text-sm font-medium">{user?.name || '管理员'}</p>
                <p className="text-xs text-muted-foreground">{user?.role === 'super_admin' ? '超级管理员' : '管理员'}</p>
              </div>
              <Button variant="ghost" size="icon" onClick={handleLogout}>
                <LogOut className="w-5 h-5" />
              </Button>
            </div>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* 侧边栏 */}
        <aside 
          className={cn(
            "fixed lg:static inset-y-0 left-0 z-40 w-64 bg-white border-r transition-transform duration-300",
            sidebarOpen ? "translate-x-0" : "-translate-x-full lg:translate-x-0 lg:w-0 lg:overflow-hidden"
          )}
          style={{ top: '57px' }}
        >
          <nav className="p-3 space-y-1 h-[calc(100vh-57px)] overflow-y-auto">
            {filteredMenuItems.map((item) => (
              <button
                key={item.id}
                onClick={() => {
                  handleNavigate(item.id);
                  if (window.innerWidth < 1024) setSidebarOpen(false);
                }}
                className={cn(
                  "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-left transition-colors text-sm",
                  activeTab === item.id 
                    ? 'bg-primary text-primary-foreground font-medium' 
                    : 'text-gray-600 hover:bg-gray-100'
                )}
              >
                <item.icon className="w-4 h-4" />
                <span>{item.name}</span>
                {item.badge && (
                  <Badge variant="secondary" className="ml-auto text-xs">
                    {item.badge}
                  </Badge>
                )}
                {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            ))}

            <Separator className="my-4" />
            
            {/* 快捷链接 */}
            <div className="px-3 py-2">
              <p className="text-xs font-medium text-muted-foreground mb-2">快捷链接</p>
              <button
                onClick={() => window.open('/', '_blank')}
                className="w-full flex items-center gap-3 px-3 py-2 rounded-lg text-left text-sm text-gray-600 hover:bg-gray-100"
              >
                <span className="w-4 h-4 flex items-center justify-center">→</span>
                <span>访问前台</span>
              </button>
            </div>
          </nav>
        </aside>

        {/* 遮罩层 - 移动端 */}
        {sidebarOpen && (
          <div 
            className="fixed inset-0 bg-black/50 z-30 lg:hidden"
            style={{ top: '57px' }}
            onClick={() => setSidebarOpen(false)}
          />
        )}

        {/* 主内容区 */}
        <main className="flex-1 min-w-0">
          <div className="p-4 lg:p-6">
            {/* 面包屑 */}
            <div className="flex items-center gap-2 text-sm text-muted-foreground mb-4">
              <span>管理后台</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-foreground font-medium">
                {filteredMenuItems.find(item => item.id === activeTab)?.name}
              </span>
            </div>

            {/* 页面内容 - 带懒加载 */}
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <Suspense fallback={<PageSkeleton />}>
                {renderPage(activeTab, handleNavigate)}
              </Suspense>
            </div>
          </div>
        </main>
      </div>
    </div>
  );
}
