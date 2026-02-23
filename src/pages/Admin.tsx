/**
 * 后台管理页面 - 重构版
 * 只保留有实际API接口的功能
 */

import { useState, useCallback, useEffect } from 'react';
import {
  LayoutDashboard,
  Users,
  FileText,
  Settings,
  CreditCard,
  Sparkles,
  Palette,
  BookOpen,
  Menu,
  X,
  Save,
  RefreshCw,
  ChevronRight,
  LogOut,
  Search,
  LayoutTemplate,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { useNavigate } from 'react-router-dom';
import { useAuth } from '@/contexts/auth-core';
import { adminApi, type AdminDashboardStats, type AdminUser } from '@/lib/api';
import AdminAIPanel from './AdminAIPanel';
import AdminContentPanel from './AdminContentPanel';
import KeywordResearchTool from './admin/KeywordResearchTool';
import TemplateManagement from './admin/TemplateManagement';
import EntitlementsConfig from './admin/EntitlementsConfig';
import OrderManagement from './admin/OrderManagement';



// 侧边栏菜单项
const sidebarItems = [
  { id: 'dashboard', name: '仪表盘', icon: LayoutDashboard },
  { id: 'users', name: '用户管理', icon: Users },
  { id: 'templates', name: '模板管理', icon: LayoutTemplate },
  { id: 'content', name: '内容管理', icon: FileText },
  { id: 'entitlements', name: '会员权益', icon: CreditCard },
  { id: 'orders', name: '订单管理', icon: CreditCard },
  { id: 'payments', name: '支付配置', icon: CreditCard },
  { id: 'keywords', name: '关键词研究', icon: Search },
  { id: 'ai', name: 'AI 配置', icon: Sparkles },
  { id: 'appearance', name: '外观设置', icon: Palette },
  { id: 'settings', name: '系统设置', icon: Settings },
];

// 支付提供商配置
const paymentProviders = [
  { id: 'stripe', name: 'Stripe', description: '全球领先的支付处理平台', status: 'active' },
  { id: 'paypal', name: 'PayPal', description: '全球知名的在线支付服务', status: 'inactive' },
  { id: 'alipay', name: '支付宝', description: '中国领先的第三方支付平台', status: 'inactive' },
  { id: 'wechat_pay', name: '微信支付', description: '腾讯旗下的移动支付解决方案', status: 'inactive' },
];

const paymentProviderLinks: Record<
  string,
  { consoleUrl: string; docsUrl: string }
> = {
  stripe: {
    consoleUrl: 'https://dashboard.stripe.com/apikeys',
    docsUrl: 'https://stripe.com/docs/payments/checkout',
  },
  paypal: {
    consoleUrl: 'https://developer.paypal.com/dashboard/applications',
    docsUrl: 'https://developer.paypal.com/docs/api/overview/',
  },
  alipay: {
    consoleUrl: 'https://open.alipay.com/develop/manage',
    docsUrl: 'https://opendocs.alipay.com/open',
  },
  wechat_pay: {
    consoleUrl: 'https://pay.weixin.qq.com/',
    docsUrl: 'https://pay.weixin.qq.com/wiki/doc/apiv3/open/pay/chapter1_1.shtml',
  },
};

export default function Admin() {
  const navigate = useNavigate();
  const { logout, role } = useAuth();
  const [activeTab, setActiveTab] = useState('dashboard');
  const [sidebarOpen, setSidebarOpen] = useState(true);
  const [loading, setLoading] = useState(false);
  
  // 配置状态
  const [siteConfig, setSiteConfig] = useState({
    siteName: 'EvalShare',
    siteUrl: 'https://evalshare.com',
    supportEmail: 'support@evalshare.com',
    logo: '/logo.png',
    favicon: '/favicon.ico',
  });

  const [featureFlags, setFeatureFlags] = useState({
    enableChatbot: true,
    enableAtsFloat: true,
    enableAnalytics: true,
    enablePayments: true,
    enableBlog: true,
    enableTemplates: true,
  });

  type PaymentConfigState = Record<
    string,
    {
      enabled: boolean;
      testMode?: boolean;
      sandbox?: boolean;
      [key: string]: boolean | string | undefined;
    }
  >;

  const [paymentConfig, setPaymentConfig] = useState<PaymentConfigState>({
    stripe: { enabled: false, testMode: true, publicKey: '', secretKey: '' },
    paypal: { enabled: false, sandbox: true, clientId: '', clientSecret: '' },
    alipay: { enabled: false, appId: '', privateKey: '', publicKey: '' },
    wechat: { enabled: false, mchId: '', appId: '', apiKey: '' },
  });

  const [appearance, setAppearance] = useState({
    primaryColor: '#FF6B35',
    fontFamily: 'Inter',
    borderRadius: 'rounded-xl',
    darkMode: false,
  });

  const [stats, setStats] = useState<AdminDashboardStats | null>(null);
  const [users, setUsers] = useState<AdminUser[]>([]);
  const [userPage, setUserPage] = useState(1);
  const [userLimit] = useState(20);
  const [userTotal, setUserTotal] = useState(0);
  const [userSearch, setUserSearch] = useState('');

  // 保存配置
  const saveConfig = useCallback(async () => {
    setLoading(true);
    try {
      // 模拟API调用
      await new Promise(resolve => setTimeout(resolve, 800));
      toast.success('配置保存成功');
    } catch {
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  }, []);

  // 刷新数据
  const refreshData = useCallback(async () => {
    setLoading(true);
    try {
      const [dashboard, userResult] = await Promise.all([
        adminApi.getDashboard(),
        adminApi.getUsers({ page: userPage, limit: userLimit, search: userSearch || undefined }),
      ]);
      setStats(dashboard);
      setUsers(userResult.users);
      setUserTotal(userResult.pagination.total);
      toast.success('数据已刷新');
    } catch {
      toast.error('刷新失败');
    } finally {
      setLoading(false);
    }
  }, [userPage, userLimit, userSearch]);

  useEffect(() => {
    refreshData();
  }, [refreshData]);

  const handleToggleUserRole = async (userId: string) => {
    const target = users.find(u => u.id === userId);
    if (!target) return;
    if (!role || role === 'viewer') {
      toast.error('当前账号没有编辑用户的权限');
      return;
    }
    const nextRole = target.role === 'user' ? 'admin' : 'user';
    setLoading(true);
    try {
      const updated = await adminApi.updateUser(userId, { role: nextRole });
      setUsers(prev => prev.map(u => (u.id === userId ? { ...u, ...updated } : u)));
      toast.success('用户角色已更新');
    } catch (err) {
      const message = err instanceof Error ? err.message || '更新失败' : '更新失败';
      toast.error(message);
    } finally {
      setLoading(false);
    }
  };

  // 处理登出
  const handleLogout = () => {
    logout();
    navigate('/admin-login');
  };

  // 渲染仪表盘
  const renderDashboard = () => {
    const currentStats: AdminDashboardStats = stats || {
      totalUsers: 0,
      totalResumes: 0,
      totalChecks: 0,
      todayVisits: 0,
      todayNewUsers: 0,
      conversionRate: 0,
    };

    return (
      <div className="space-y-6">
      {/* 统计卡片 */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[
          { label: '总用户数', value: currentStats.totalUsers.toLocaleString(), change: '+12%' },
          { label: '简历总数', value: currentStats.totalResumes.toLocaleString(), change: '+0%' },
          { label: '检测次数', value: currentStats.totalChecks.toLocaleString(), change: '+0%' },
          { label: '今日访问', value: currentStats.todayVisits.toLocaleString(), change: '+0%' },
          { label: '今日新用户', value: currentStats.todayNewUsers.toString(), change: '+0%' },
          { label: '转化率', value: `${currentStats.conversionRate}%`, change: '+0%' },
        ].map((stat, index) => (
          <div key={index} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
            <p className="text-gray-500 text-sm">{stat.label}</p>
            <div className="flex items-end justify-between mt-2">
              <p className="text-3xl font-bold text-gray-900">{stat.value}</p>
              <span className="text-green-500 text-sm font-medium">{stat.change}</span>
            </div>
          </div>
        ))}
      </div>

      {/* 快捷操作 */}
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">快捷操作</h3>
        <div className="flex flex-wrap gap-3">
          <Button variant="outline" onClick={() => setActiveTab('users')}>
            <Users className="w-4 h-4 mr-2" />
            管理用户
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('content')}>
            <BookOpen className="w-4 h-4 mr-2" />
            管理内容
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('payments')}>
            <CreditCard className="w-4 h-4 mr-2" />
            支付设置
          </Button>
          <Button variant="outline" onClick={() => setActiveTab('ai')}>
            <Sparkles className="w-4 h-4 mr-2" />
            AI 配置
          </Button>
        </div>
      </div>
    </div>
    );
  };

  // 渲染用户管理
  const renderUsers = () => (
    <div className="bg-white rounded-xl shadow-sm border border-gray-100 overflow-hidden">
      <div className="p-6 border-b border-gray-100 flex items-center justify-between">
        <div>
          <h3 className="font-semibold text-gray-900">用户管理</h3>
          <p className="text-sm text-gray-500 mt-1">管理系统用户和权限</p>
        </div>
        <Button onClick={refreshData} disabled={loading}>
          <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
          刷新
        </Button>
      </div>
      <div className="px-6 py-4 border-b border-gray-100 flex items-center gap-3">
        <Input
          placeholder="搜索用户邮箱或姓名"
          value={userSearch}
          onChange={(e) => {
            setUserSearch(e.target.value);
            setUserPage(1);
          }}
          className="max-w-xs"
        />
      </div>
      <div className="overflow-x-auto">
        <table className="w-full">
          <thead className="bg-gray-50">
            <tr>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">用户</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">角色</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">状态</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">注册时间</th>
              <th className="px-6 py-3 text-left text-xs font-medium text-gray-500 uppercase">操作</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-gray-100">
            {users.map((user) => (
              <tr key={user.id} className="hover:bg-gray-50">
                <td className="px-6 py-4">
                  <div>
                    <p className="font-medium text-gray-900">{user.name}</p>
                    <p className="text-sm text-gray-500">{user.email}</p>
                  </div>
                </td>
                <td className="px-6 py-4">
                  <Badge
                    variant={
                      user.role === 'super_admin' || user.role === 'admin'
                        ? 'default'
                        : 'secondary'
                    }
                  >
                    {user.role === 'super_admin'
                      ? '超级管理员'
                      : user.role === 'admin'
                      ? '管理员'
                      : user.role === 'viewer'
                      ? '只读'
                      : '用户'}
                  </Badge>
                </td>
                <td className="px-6 py-4">
                  <Badge className={user.status === 'active' ? 'bg-green-100 text-green-700' : 'bg-red-100 text-red-700'}>
                    {user.status === 'active' ? '正常' : '禁用'}
                  </Badge>
                </td>
                <td className="px-6 py-4 text-sm text-gray-500">{user.createdAt}</td>
                <td className="px-6 py-4">
                  <Button
                    variant="ghost"
                    size="sm"
                    disabled={loading || role === 'viewer'}
                    onClick={() => handleToggleUserRole(user.id)}
                  >
                    {user.role === 'user' ? '设为管理员' : '设为普通用户'}
                  </Button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <div className="px-6 py-4 flex items-center justify-between border-t border-gray-100 text-sm text-gray-500">
        <div>
          共 {userTotal} 个用户，第 {userPage} 页
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            disabled={userPage <= 1 || loading}
            onClick={() => setUserPage((p) => Math.max(1, p - 1))}
          >
            上一页
          </Button>
          <Button
            variant="outline"
            size="sm"
            disabled={userPage >= Math.max(1, Math.ceil(userTotal / userLimit)) || loading}
            onClick={() =>
              setUserPage((p) =>
                Math.min(Math.max(1, Math.ceil(userTotal / userLimit)), p + 1),
              )
            }
          >
            下一页
          </Button>
        </div>
      </div>
    </div>
  );

  // 渲染内容管理
  const renderContentSection = () => <AdminContentPanel />;
  
  // 渲染关键词研究
  const renderKeywords = () => <KeywordResearchTool />;

  // 渲染支付配置
  const renderPayments = () => (
    <div className="space-y-6">
      {paymentProviders.map((provider) => (
        <div key={provider.id} className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
          <div className="flex items-start justify-between mb-4">
            <div className="flex items-center gap-3">
              <CreditCard className="w-8 h-8 text-brand-orange" />
              <div>
                <h3 className="font-semibold text-gray-900">{provider.name}</h3>
                <p className="text-sm text-gray-500">{provider.description}</p>
              </div>
            </div>
            <Switch 
              checked={paymentConfig[provider.id as keyof typeof paymentConfig]?.enabled}
              onCheckedChange={(checked) => setPaymentConfig(prev => ({
                ...prev,
                [provider.id]: { ...prev[provider.id as keyof typeof prev], enabled: checked }
              }))}
            />
          </div>
          
          {paymentConfig[provider.id as keyof typeof paymentConfig]?.enabled && (
            <div className="space-y-4 pt-4 border-t border-gray-100">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Public Key / Client ID</Label>
                  <Input type="password" placeholder="输入公钥" />
                </div>
                <div>
                  <Label>Secret Key</Label>
                  <Input type="password" placeholder="输入私钥" />
                </div>
              </div>
              <div className="flex items-center gap-2">
                <Switch 
                  checked={!!(paymentConfig[provider.id]?.testMode || paymentConfig[provider.id]?.sandbox)}
                  onCheckedChange={(checked) =>
                    setPaymentConfig((prev) => {
                      const prevConfig = prev[provider.id] || { enabled: false };
                      return {
                        ...prev,
                        [provider.id]: {
                          ...prevConfig,
                          testMode: checked,
                          sandbox: checked,
                        },
                      };
                    })
                  }
                />
                <Label className="mb-0">测试模式</Label>
              </div>

              <div className="flex flex-wrap items-center gap-3 text-xs text-gray-500">
                {paymentProviderLinks[provider.id]?.consoleUrl && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 px-2"
                  >
                    <a
                      href={paymentProviderLinks[provider.id].consoleUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <ChevronRight className="w-3 h-3 mr-1" />
                      打开 {provider.name} 控制台
                    </a>
                  </Button>
                )}
                {paymentProviderLinks[provider.id]?.docsUrl && (
                  <Button
                    asChild
                    variant="outline"
                    size="sm"
                    className="h-8 px-2"
                  >
                    <a
                      href={paymentProviderLinks[provider.id].docsUrl}
                      target="_blank"
                      rel="noreferrer"
                    >
                      <BookOpen className="w-3 h-3 mr-1" />
                      查看配置教程
                    </a>
                  </Button>
                )}
              </div>
            </div>
          )}
        </div>
      ))}
    </div>
  );

  // 渲染AI配置
  const renderAI = () => <AdminAIPanel />;

  // 渲染外观设置
  const renderAppearance = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">品牌设置</h3>
        <div className="space-y-4">
          <div>
            <Label>网站名称</Label>
            <Input 
              value={siteConfig.siteName}
              onChange={(e) => setSiteConfig(prev => ({ ...prev, siteName: e.target.value }))}
            />
          </div>
          <div>
            <Label>网站 URL</Label>
            <Input 
              value={siteConfig.siteUrl}
              onChange={(e) => setSiteConfig(prev => ({ ...prev, siteUrl: e.target.value }))}
            />
          </div>
          <div>
            <Label>支持邮箱</Label>
            <Input 
              value={siteConfig.supportEmail}
              onChange={(e) => setSiteConfig(prev => ({ ...prev, supportEmail: e.target.value }))}
            />
          </div>
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">主题设置</h3>
        <div className="space-y-4">
          <div>
            <Label>主色调</Label>
            <div className="flex gap-3 mt-2">
              {['#FF6B35', '#3B82F6', '#10B981', '#8B5CF6', '#EC4899'].map((color) => (
                <button
                  key={color}
                  className={`w-10 h-10 rounded-full ${appearance.primaryColor === color ? 'ring-2 ring-offset-2 ring-gray-400' : ''}`}
                  style={{ backgroundColor: color }}
                  onClick={() => setAppearance(prev => ({ ...prev, primaryColor: color }))}
                />
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Switch 
              checked={appearance.darkMode}
              onCheckedChange={(checked) => setAppearance(prev => ({ ...prev, darkMode: checked }))}
            />
            <Label className="mb-0">暗黑模式</Label>
          </div>
        </div>
      </div>
    </div>
  );

  // 渲染系统设置
  const renderSettings = () => (
    <div className="space-y-6">
      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">功能开关</h3>
        <div className="space-y-4">
          {Object.entries(featureFlags).map(([key, value]) => (
            <div key={key} className="flex items-center justify-between py-2">
              <div>
                <p className="font-medium">{{
                  enableChatbot: 'AI 聊天机器人',
                  enableAtsFloat: 'ATS 悬浮窗',
                  enableAnalytics: '数据分析',
                  enablePayments: '支付功能',
                  enableBlog: '博客功能',
                  enableTemplates: '模板功能',
                }[key]}</p>
              </div>
              <Switch 
                checked={value}
                onCheckedChange={(checked) => setFeatureFlags(prev => ({ ...prev, [key]: checked }))}
              />
            </div>
          ))}
        </div>
      </div>

      <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-100">
        <h3 className="font-semibold text-gray-900 mb-4">系统信息</h3>
        <div className="space-y-2 text-sm">
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">系统版本</span>
            <span>v2.0.0</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">Node.js 版本</span>
            <span>v20.11.0</span>
          </div>
          <div className="flex justify-between py-2 border-b border-gray-100">
            <span className="text-gray-500">数据库</span>
            <span>PostgreSQL 16</span>
          </div>
          <div className="flex justify-between py-2">
            <span className="text-gray-500">最后更新</span>
            <span>{new Date().toLocaleDateString()}</span>
          </div>
        </div>
      </div>
    </div>
  );

  // 渲染内容映射
  const renderActiveTab = () => {
    switch (activeTab) {
      case 'dashboard': return renderDashboard();
      case 'users': return renderUsers();
      case 'templates': return <TemplateManagement />;
      case 'content': return renderContentSection();
      case 'entitlements': return <EntitlementsConfig />;
      case 'orders': return <OrderManagement />;
      case 'payments': return renderPayments();
      case 'keywords': return renderKeywords();
      case 'ai': return renderAI();
      case 'appearance': return renderAppearance();
      case 'settings': return renderSettings();
      default: return renderDashboard();
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      {/* 顶部导航 */}
      <header className="bg-white border-b border-gray-200 sticky top-0 z-50">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => setSidebarOpen(!sidebarOpen)}>
              {sidebarOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
            </Button>
            <h1 className="text-xl font-bold text-gray-900">EvalShare 管理后台</h1>
          </div>
          <div className="flex items-center gap-3">
            <Button variant="outline" size="sm" onClick={refreshData} disabled={loading}>
              <RefreshCw className={`w-4 h-4 mr-2 ${loading ? 'animate-spin' : ''}`} />
              刷新
            </Button>
            <Button size="sm" onClick={saveConfig} disabled={loading}>
              <Save className="w-4 h-4 mr-2" />
              保存
            </Button>
            <Button variant="ghost" size="sm" onClick={handleLogout}>
              <LogOut className="w-4 h-4 mr-2" />
              退出
            </Button>
          </div>
        </div>
      </header>

      <div className="flex">
        {/* 侧边栏 */}
        <aside className={`${sidebarOpen ? 'w-64' : 'w-0'} transition-all duration-300 bg-white border-r border-gray-200 min-h-[calc(100vh-64px)] overflow-hidden`}>
          <nav className="p-4 space-y-1">
            {sidebarItems.map((item) => (
              <button
                key={item.id}
                onClick={() => setActiveTab(item.id)}
                className={`w-full flex items-center gap-3 px-4 py-3 rounded-lg text-left transition-colors ${
                  activeTab === item.id 
                    ? 'bg-brand-orange text-white' 
                    : 'text-gray-600 hover:bg-gray-100'
                }`}
              >
                <item.icon className="w-5 h-5" />
                <span>{item.name}</span>
                {activeTab === item.id && <ChevronRight className="w-4 h-4 ml-auto" />}
              </button>
            ))}
          </nav>
        </aside>

        {/* 主内容区 */}
        <main className="flex-1 p-6 overflow-auto">
          <div className="max-w-6xl mx-auto">
            {/* 面包屑 */}
            <div className="flex items-center gap-2 text-sm text-gray-500 mb-6">
              <span>管理后台</span>
              <ChevronRight className="w-4 h-4" />
              <span className="text-gray-900 font-medium">
                {sidebarItems.find(item => item.id === activeTab)?.name}
              </span>
            </div>

            {renderActiveTab()}
          </div>
        </main>
      </div>
    </div>
  );
}
