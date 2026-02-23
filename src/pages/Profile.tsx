import { useState, useRef, useEffect } from 'react';
import { useLocation, useNavigate } from 'react-router-dom';
import {
  Mail,
  Phone,
  MapPin,
  Briefcase,
  FileText,
  Edit3,
  Camera,
  CheckCircle,
  Plus,
  Trash2,
  Download,
  CreditCard,
  Key,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';

import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import gsap from 'gsap';
import { useAuth } from '@/contexts/auth-core';
import { resumeApi, userApi, activityApi } from '@/lib/api';
import { toast } from 'sonner';
import { PageLoading } from '@/components/ui/loading';
import { EntitlementCard } from '@/components/profile/EntitlementCard';
 
type UserRole = 'super_admin' | 'admin' | 'viewer' | 'user';

interface Resume {
  id: string;
  name: string;
  updatedAt: string;
  status: 'active' | 'draft' | 'archived';
}

interface Activity {
  id: string;
  action: string;
  target: string;
  date: string;
}

interface Stats {
  resumes: number;
  applications: number;
  interviews: number;
  offers: number;
}

interface OrderItem {
  id: string;
  plan_name?: string;
  planCode?: string;
  order_no: string;
  created_at: string;
  amount: number;
  currency: string;
  payment_status: 'paid' | 'pending' | string;
}

export default function Profile() {
  const [isEditing, setIsEditing] = useState(false);
  const [activeTab, setActiveTab] = useState('overview');
  const profileRef = useRef<HTMLDivElement>(null);
  const [profileData, setProfileData] = useState<{
    resumes: Resume[];
    activities: Activity[];
    stats: Stats;
  }>({
    resumes: [],
    activities: [],
    stats: {
      resumes: 0,
      applications: 0,
      interviews: 0,
      offers: 0,
    },
  });
  const [isLoading, setIsLoading] = useState(true);
  const [email, setEmail] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { email?: string } | null;
      return typeof parsed?.email === 'string' ? parsed.email : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  });
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [location, setLocation] = useState('');
  const [saving, setSaving] = useState(false);
  const [saveMessage, setSaveMessage] = useState<string | null>(null);
  const [plan, setPlan] = useState<string | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { plan?: string; role?: string } | null;
      const rawRole = parsed?.role;
      if (rawRole === 'admin' || rawRole === 'super_admin') {
        return 'career';
      }
      return typeof parsed?.plan === 'string' ? parsed.plan : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  });
  const [role] = useState<UserRole | null>(() => {
    if (typeof window === 'undefined') return null;
    const raw = localStorage.getItem('user');
    if (!raw) return null;
    try {
      const parsed = JSON.parse(raw) as { role?: string } | null;
      const rawRole = parsed?.role;
      return rawRole === 'super_admin' ||
        rawRole === 'admin' ||
        rawRole === 'viewer' ||
        rawRole === 'user'
        ? rawRole
        : null;
    } catch (error) {
      console.error(error);
      return null;
    }
  });
  
  // 新增：头像上传
  const [avatarUrl, setAvatarUrl] = useState<string | null>(null);
  const [uploadingAvatar, setUploadingAvatar] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);
  
  // 新增：密码修改
  const [showPasswordDialog, setShowPasswordDialog] = useState(false);
  const [passwordData, setPasswordData] = useState({
    currentPassword: '',
    newPassword: '',
    confirmPassword: '',
  });
  const [changingPassword, setChangingPassword] = useState(false);
  
  // 新增：订单历史
  const [orders, setOrders] = useState<OrderItem[]>([]);
  const [loadingOrders, setLoadingOrders] = useState(false);
  
  // 新增：通知设置
  const [notifications, setNotifications] = useState({
    emailNotifications: true,
    jobAlerts: true,
    interviewReminders: true,
    productUpdates: false,
  });
  const [savingNotifications, setSavingNotifications] = useState(false);
  
  const navigate = useNavigate();
  const routerLocation = useLocation();
  const { logout, isLoggedIn } = useAuth();
  const isEnglish = routerLocation.pathname.startsWith('/en');

  // 加载真实数据
  useEffect(() => {
    const loadProfileData = async () => {
      try {
        setIsLoading(true);
        const [resumes, activities, stats] = await Promise.all([
          resumeApi.getList(),
          activityApi.getRecent(),
          userApi.getStats(),
        ]);
        setProfileData({
          resumes: (resumes && Array.isArray(resumes) ? resumes : []) || [],
          activities: (activities && Array.isArray(activities) ? activities : []) || [],
          stats: stats || { resumes: 0, applications: 0, interviews: 0, offers: 0 },
        });
      } catch {
        toast.error(isEnglish ? 'Failed to load data' : '加载数据失败');
      } finally {
        setIsLoading(false);
      }
    };

    if (isLoggedIn) {
      loadProfileData();
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn, isEnglish]);

  const handleLogout = async () => {
    await logout();
    const fallback = isEnglish ? '/en' : '/';
    navigate(fallback);
  };

  // 头像上传处理
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error(isEnglish ? 'Please select an image file' : '请选择图片文件');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error(isEnglish ? 'Image size must be less than 5MB' : '图片大小不能超过 5MB');
      return;
    }
    
    setUploadingAvatar(true);
    try {
      const result = await userApi.uploadAvatar(file);
      if (result && typeof result === 'object' && 'avatarUrl' in result) {
        const avatar = (result as { avatarUrl?: string }).avatarUrl;
        if (avatar) {
          setAvatarUrl(avatar);
          toast.success(isEnglish ? 'Avatar uploaded successfully' : '头像上传成功');
        }
      }
    } catch (error) {
      console.error(error);
      toast.error(isEnglish ? 'Failed to upload avatar' : '上传头像失败');
    } finally {
      setUploadingAvatar(false);
      if (fileInputRef.current) {
        fileInputRef.current.value = '';
      }
    }
  };

  // 密码修改处理
  const handleChangePassword = async () => {
    if (passwordData.newPassword !== passwordData.confirmPassword) {
      toast.error(isEnglish ? 'New passwords do not match' : '新密码不一致');
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      toast.error(isEnglish ? 'Password must be at least 8 characters' : '密码至少需要 8 位字符');
      return;
    }
    
    setChangingPassword(true);
    try {
      await userApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success(isEnglish ? 'Password changed successfully' : '密码修改成功');
      setShowPasswordDialog(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error(error);
      let message = isEnglish ? 'Failed to change password' : '修改密码失败';
      if (error && typeof error === 'object' && 'response' in error) {
        const maybeError = error as {
          response?: { data?: { error?: { message?: string } } };
        };
        const apiMessage = maybeError.response?.data?.error?.message;
        if (apiMessage && typeof apiMessage === 'string') {
          message = apiMessage;
        }
      }
      toast.error(message);
    } finally {
      setChangingPassword(false);
    }
  };

  // 加载订单历史
  const loadOrders = async () => {
    setLoadingOrders(true);
    try {
      const result = await userApi.getOrders({ page: 1, limit: 10 });
      const items = Array.isArray(result.items)
        ? (result.items as OrderItem[])
        : [];
      setOrders(items);
    } catch (error) {
      console.error(error);
      if (isEnglish) {
        toast.error('Failed to load order history');
      } else {
        toast.error('加载订单历史失败');
      }
    } finally {
      setLoadingOrders(false);
    }
  };

  // 保存通知设置
  const handleSaveNotifications = async () => {
    setSavingNotifications(true);
    try {
      // TODO: 当后端支持时，调用 API 保存
      // await userApi.updateNotifications(notifications);
      toast.success(isEnglish ? 'Notification settings saved' : '通知设置已保存');
    } catch (error) {
      console.error(error);
      toast.error(isEnglish ? 'Failed to save notification settings' : '保存通知设置失败');
    } finally {
      setSavingNotifications(false);
    }
  };

  useEffect(() => {
    const ctx = gsap.context(() => {
      gsap.fromTo(
        profileRef.current,
        { y: 30, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' }
      );
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const profile = await userApi.getProfile();
        if (profile.email && typeof profile.email === 'string') {
          setEmail(profile.email);
          try {
            const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
            if (raw) {
              const parsed = JSON.parse(raw) as {
                email?: string;
                role?: string;
                plan?: string;
              } | null;
              if (typeof window !== 'undefined') {
                localStorage.setItem(
                  'user',
                  JSON.stringify({
                    ...parsed,
                    email: profile.email,
                    plan: profile.plan,
                  }),
                );
              }
            }
          } catch (error) {
            console.error(error);
          }
        }
        if (typeof profile.fullName === 'string') {
          setFullName(profile.fullName);
        }
        if (typeof profile.phone === 'string') {
          setPhone(profile.phone);
        }
        if (typeof profile.location === 'string') {
          setLocation(profile.location);
        }
        if (typeof profile.plan === 'string') {
          setPlan(profile.plan);
        }
      } catch (error) {
        console.error(error);
      }

      try {
        if (typeof window === 'undefined') return;
        const extraRaw = localStorage.getItem('profile_extra');
        if (extraRaw) {
          const extra = JSON.parse(extraRaw) as { phone?: string; location?: string } | null;
          if (extra?.phone) setPhone(extra.phone);
          if (extra?.location) setLocation(extra.location);
        }
      } catch (error) {
        console.error(error);
      }
    };

    if (isLoggedIn) {
      void loadProfile();
    }
  }, [isLoggedIn]);

  const initials =
    fullName && fullName.trim().length > 0
      ? fullName
          .trim()
          .split(/\s+/)
          .map((part) => part[0])
          .join('')
          .toUpperCase()
          .slice(0, 2)
      : email && email.trim().length > 0
      ? email[0]?.toUpperCase() || 'U'
      : 'U';

  const handleSaveAccount = async () => {
    setSaving(true);
    setSaveMessage(null);
    try {
      const profile = await userApi.updateProfile({
        fullName: fullName.trim() || undefined,
        phone,
        location,
      });

      if (profile.email && typeof profile.email === 'string') {
        setEmail(profile.email);
        try {
          const raw = typeof window !== 'undefined' ? localStorage.getItem('user') : null;
          if (raw) {
            const parsed = JSON.parse(raw) as {
              email?: string;
              role?: string;
              plan?: string;
            } | null;
            if (typeof window !== 'undefined') {
              localStorage.setItem(
                'user',
                JSON.stringify({
                  ...parsed,
                  email: profile.email,
                  plan: profile.plan,
                }),
              );
            }
          }
        } catch (error) {
          console.error(error);
        }
      }

      if (typeof profile.fullName === 'string') {
        setFullName(profile.fullName);
      }
      if (typeof profile.plan === 'string') {
        setPlan(profile.plan);
      }

      try {
        if (typeof window !== 'undefined') {
          localStorage.setItem(
            'profile_extra',
            JSON.stringify({
              phone,
              location,
            }),
          );
        }
      } catch (error) {
        console.error(error);
      }

      setSaveMessage(isEnglish ? 'Saved successfully' : '保存成功');
    } catch (error) {
      console.error(error);
      setSaveMessage(isEnglish ? 'Save failed' : '保存失败');
    } finally {
      setSaving(false);
      setTimeout(() => {
        setSaveMessage(null);
      }, 2400);
    }
  };

  const roleLabel =
    role === 'super_admin'
      ? isEnglish
        ? 'Owner / Super Admin'
        : '站长 / 超级管理员'
      : role === 'admin'
      ? isEnglish
        ? 'Admin'
        : '后台管理员'
      : role === 'viewer'
      ? isEnglish
        ? 'Read-only Admin'
        : '只读管理员'
      : role === 'user'
      ? isEnglish
        ? 'Standard User'
        : '普通用户'
      : isEnglish
      ? 'Not signed in'
      : '未登录';

  const roleDescription =
    role === 'super_admin'
      ? isEnglish
        ? 'Has full system access, can manage all backend settings, users and roles, including experimental features.'
        : '拥有系统内最高权限，可以管理所有后台配置、用户和角色，并访问所有实验性功能。'
      : role === 'admin'
      ? isEnglish
        ? 'Has full admin access to configure AI prompts, manage content and users, but cannot modify super admins.'
        : '拥有完整的后台管理权限，可以配置 AI 提示词、管理内容、管理用户，但无法修改超级管理员本身。'
      : role === 'viewer'
      ? isEnglish
        ? 'Can view backend settings and data but cannot modify them. Suitable for operations or observers.'
        : '可以访问后台查看配置和数据，但无法修改配置、删除数据或调整用户角色。适合运营或观察者使用。'
      : role === 'user'
      ? isEnglish
        ? 'Can use resume editor, ATS checks and AI tools, but cannot access the admin panel.'
        : '可以正常使用简历编辑、ATS 检测、AI 工具等前台功能，但无法访问后台管理。'
      : isEnglish
      ? 'Sign in to view your account email and permission details.'
      : '登录后可以查看自己的账户邮箱和权限信息。';

  // 显示加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-gray-3/50">
        {isEnglish ? <NavigationEn /> : <Navbar />}
        <PageLoading text={isEnglish ? 'Loading...' : '加载中...'} />
        {isEnglish ? <FooterEn /> : <Footer />}
      </div>
    );
  }

  const planLabel =
    plan === 'pro'
      ? isEnglish
        ? 'Pro'
        : '专业版 Pro'
      : plan === 'career' || plan === 'career_plus' || plan === 'career_boost'
      ? isEnglish
        ? 'Career Accelerator'
        : '求职加速版'
      : isEnglish
      ? 'Free'
      : '免费版';

  return (
    <div className="min-h-screen bg-brand-gray-3/50">
      {isEnglish ? <NavigationEn /> : <Navbar />}
      <main className="pt-24 pb-16">
        <div ref={profileRef} className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Profile Header */}
          <div className="bg-white rounded-2xl shadow-card p-8 mb-8">
            <div className="flex flex-col md:flex-row items-center gap-6">
              {/* Avatar */}
              <div className="relative">
                {avatarUrl ? (
                  <img
                    src={avatarUrl}
                    alt="Avatar"
                    className="w-24 h-24 rounded-full object-cover border-4 border-white shadow-lg"
                  />
                ) : (
                  <div className="w-24 h-24 rounded-full bg-gradient-to-br from-brand-orange to-orange-500 flex items-center justify-center text-white text-3xl font-bold">
                    {initials}
                  </div>
                )}
                <input
                  ref={fileInputRef}
                  type="file"
                  accept="image/*"
                  onChange={handleAvatarChange}
                  className="hidden"
                />
                <button
                  onClick={() => fileInputRef.current?.click()}
                  disabled={uploadingAvatar}
                  className="absolute bottom-0 right-0 w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center shadow-lg hover:bg-brand-orange/90 transition-colors disabled:opacity-50"
                  title={isEnglish ? 'Upload avatar' : '上传头像'}
                >
                  {uploadingAvatar ? (
                    <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin" />
                  ) : (
                    <Camera className="w-4 h-4" />
                  )}
                </button>
              </div>

              {/* Info */}
              <div className="flex-1 text-center md:text-left">
                <h1 className="text-2xl font-bold text-brand-black">
                  {email || (isEnglish ? 'Unnamed user' : '未命名用户')}
                </h1>
                <p className="text-brand-gray-2">
                  {role === 'super_admin' || role === 'admin'
                    ? isEnglish
                      ? 'EvalShare admin account'
                      : 'EvalShare 后台管理账号'
                    : isEnglish
                    ? 'EvalShare user account'
                    : 'EvalShare 普通用户'}
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3 text-sm text-brand-gray-2">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {email || (isEnglish ? 'No email yet' : '未登录邮箱')}
                  </span>
                  {phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {location || (isEnglish ? 'Location not set' : '尚未设置地点')}
                  </span>
                </div>

                <div className="mt-4 flex flex-wrap items-center gap-3 justify-center md:justify-start">
                  <Badge
                    className={
                      role === 'super_admin'
                        ? 'bg-purple-100 text-purple-700'
                        : role === 'admin'
                        ? 'bg-green-100 text-green-700'
                        : role === 'viewer'
                        ? 'bg-blue-100 text-blue-700'
                        : role === 'user'
                        ? 'bg-gray-100 text-gray-700'
                        : 'bg-slate-100 text-slate-600'
                    }
                  >
                    {isEnglish ? 'Role: ' : '权限：'}
                    {roleLabel}
                  </Badge>
                  <Badge className="bg-amber-50 text-amber-700 border border-amber-100">
                    {isEnglish ? 'Membership: ' : '会员：'}
                    {planLabel}
                  </Badge>
                  <span className="text-xs text-brand-gray-2">
                    {role
                      ? isEnglish
                        ? 'Your role and membership are detected from your current login.'
                        : '根据当前登录身份自动识别权限和会员等级'
                      : isEnglish
                      ? 'Please sign in to view your role and membership level.'
                      : '请先登录以查看权限和会员等级'}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  {isEditing ? (isEnglish ? 'Save' : '保存') : isEnglish ? 'Edit profile' : '编辑资料'}
                </Button>
                <Button
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  {isEnglish ? 'Sign out' : '退出登录'}
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
              <TabsList className="bg-white p-1 rounded-xl shadow-card">
              <TabsTrigger value="overview" className="rounded-lg">
                {isEnglish ? 'Overview' : '概览'}
              </TabsTrigger>
              <TabsTrigger value="resumes" className="rounded-lg">
                {isEnglish ? 'My resumes' : '我的简历'}
              </TabsTrigger>
              <TabsTrigger value="settings" className="rounded-lg">
                {isEnglish ? 'Settings' : '设置'}
              </TabsTrigger>
            </TabsList>

            {/* Overview Tab */}
            <TabsContent value="overview" className="space-y-8">
              {/* 会员权益卡片 */}
              <EntitlementCard />
              
              {/* Stats */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
                {[
                  {
                    label: isEnglish ? 'Resumes' : '简历数量',
                    value: String(profileData.stats.resumes),
                    icon: FileText,
                  },
                  {
                    label: isEnglish ? 'Applications' : '投递申请',
                    value: String(profileData.stats.applications),
                    icon: Briefcase,
                  },
                  {
                    label: isEnglish ? 'Interviews' : '面试邀请',
                    value: String(profileData.stats.interviews),
                    icon: CheckCircle,
                  },
                  {
                    label: 'Offer',
                    value: String(profileData.stats.offers),
                    icon: CheckCircle,
                  },
                ].map((stat, index) => (
                  <div key={index} className="bg-white rounded-xl p-6 shadow-card">
                    <div className="flex items-center justify-between">
                      <div>
                        <p className="text-sm text-brand-gray-2">{stat.label}</p>
                        <p className="text-2xl font-bold text-brand-black">{stat.value}</p>
                      </div>
                      <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                        <stat.icon className="w-6 h-6 text-brand-orange" />
                      </div>
                    </div>
                  </div>
                ))}
              </div>

              <div className="grid lg:grid-cols-2 gap-8">
                {/* Recent Resumes */}
                <div className="bg-white rounded-2xl shadow-card p-6">
                  <div className="flex items-center justify-between mb-6">
                    <h3 className="text-lg font-semibold text-brand-black">
                      {isEnglish ? 'Recent resumes' : '最近简历'}
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('resumes')}>
                      {isEnglish ? 'View all' : '查看全部'}
                    </Button>
                  </div>
                  <div className="space-y-4">
                    {profileData.resumes.slice(0, 3).map((resume) => (
                      <div
                        key={resume.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-brand-gray-3/50 hover:bg-brand-gray-3 transition-colors"
                      >
                        <div className="flex items-center gap-3">
                          <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center">
                            <FileText className="w-5 h-5 text-brand-orange" />
                          </div>
                          <div>
                            <p className="font-medium text-brand-black">{resume.name}</p>
                          <p className="text-sm text-brand-gray-2">
                            {isEnglish ? `Updated on ${resume.updatedAt}` : `更新于 ${resume.updatedAt}`}
                          </p>
                          </div>
                        </div>
                        <Badge
                          className={
                            resume.status === 'active'
                              ? 'bg-green-100 text-green-700'
                              : resume.status === 'draft'
                              ? 'bg-yellow-100 text-yellow-700'
                              : 'bg-gray-100 text-gray-700'
                          }
                        >
                          {resume.status === 'active'
                            ? isEnglish
                              ? 'Active'
                              : '活跃'
                            : resume.status === 'draft'
                            ? isEnglish
                              ? 'Draft'
                              : '草稿'
                            : isEnglish
                            ? 'Archived'
                            : '归档'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-card p-6">
                  <h3 className="text-lg font-semibold text-brand-black mb-6">
                    {isEnglish ? 'Recent activity' : '最近活动'}
                  </h3>
                  <div className="space-y-4">
                    {profileData.activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4">
                        <div className="w-2 h-2 rounded-full bg-brand-orange mt-2" />
                        <div>
                        <p className="text-brand-black">
                          {isEnglish
                            ? activity.action === '创建了新的简历'
                              ? 'Created a new resume'
                              : activity.action === '更新了个人信息'
                              ? 'Updated profile information'
                              : activity.action === '下载了PDF'
                              ? 'Downloaded PDF'
                              : activity.action === '完成了ATS检测'
                              ? 'Completed ATS check'
                              : activity.action
                            : activity.action}
                          {activity.target && (
                            <span className="text-brand-orange"> {activity.target}</span>
                          )}
                        </p>
                          <p className="text-sm text-brand-gray-2">{activity.date}</p>
                        </div>
                      </div>
                    ))}
                  </div>
                </div>
              </div>

              {/* Permission Details */}
              <div className="bg-white rounded-2xl shadow-card p-6">
                <div className="flex items-center justify-between mb-4">
                  <h3 className="text-lg font-semibold text-brand-black">{isEnglish ? 'Permission Details' : '权限说明'}</h3>
                  {(role === 'super_admin' || role === 'admin') && (
                    <Button
                      size="sm"
                      className="bg-brand-orange hover:bg-brand-orange/90 text-white"
                      onClick={() => navigate('/admin', { state: { section: 'users' } })}
                    >
                      {isEnglish ? 'Open admin user management' : '后台用户管理'}
                    </Button>
                  )}
                </div>
                <p className="text-sm text-brand-gray-2 mb-4">
                  {isEnglish ? 'Current role: ' : '当前身份：'}
                  <span className="font-medium text-brand-black">{roleLabel}</span>
                </p>
                <p className="text-sm text-brand-gray-2 mb-6">{roleDescription}</p>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-brand-gray-2">
                  <div className="space-y-2">
                    <p className="font-medium text-brand-black">
                      {isEnglish ? 'What can each role do?' : '不同角色可以做什么？'}
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        {isEnglish
                          ? 'Standard user: use resume editor, ATS checks, AI interview and other tools.'
                          : '普通用户：使用简历编辑、ATS 检测、AI 面试、职位描述、冷邮件等工具。'}
                      </li>
                      <li>
                        {isEnglish
                          ? 'Read-only admin: can view backend data but cannot change settings.'
                          : '只读管理员：可以进入后台查看配置和数据，但不能修改。'}
                      </li>
                      <li>
                        {isEnglish
                          ? 'Admin: can manage AI prompts, blog content, payment settings and user list.'
                          : '管理员：可以管理 AI 提示词、博客内容、支付配置和用户列表。'}
                      </li>
                      <li>
                        {isEnglish
                          ? 'Super admin: can also change other admins and super admins.'
                          : '超级管理员：在管理员基础上，还可以调整其他管理员和超级管理员的角色。'}
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-brand-black">
                      {isEnglish ? 'How to change permissions?' : '如何变更权限？'}
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        {isEnglish
                          ? 'Only admins and super admins can change user roles in the admin panel.'
                          : '只有管理员或超级管理员可以在「后台 → 用户管理」中调整用户角色。'}
                      </li>
                      <li>
                        {isEnglish
                          ? 'Super admins can grant or revoke super admin permissions.'
                          : '超级管理员可以授予或取消其他用户的超级管理员权限。'}
                      </li>
                      <li>
                        {isEnglish
                          ? 'Changes take effect after the next login or page refresh.'
                          : '权限变更后，下次登录或刷新页面即可生效。'}
                      </li>
                    </ul>
                  </div>
                </div>
              </div>
            </TabsContent>

            {/* Resumes Tab */}
            <TabsContent value="resumes">
              <div className="bg-white rounded-2xl shadow-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <h3 className="text-lg font-semibold text-brand-black">
                    {isEnglish ? 'My resumes' : '我的简历'}
                  </h3>
                  <Button className="bg-brand-orange hover:bg-brand-orange/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    {isEnglish ? 'Create new resume' : '新建简历'}
                  </Button>
                </div>
                <div className="space-y-4">
                  {profileData.resumes.map((resume) => (
                    <div
                      key={resume.id}
                      className="flex items-center justify-between p-6 rounded-xl border border-brand-gray-3 hover:border-brand-orange/50 transition-colors"
                    >
                      <div className="flex items-center gap-4">
                        <div className="w-14 h-14 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                          <FileText className="w-7 h-7 text-brand-orange" />
                        </div>
                        <div>
                          <p className="font-semibold text-brand-black text-lg">{resume.name}</p>
                          <div className="flex items-center gap-4 mt-1 text-sm text-brand-gray-2">
                            <span>
                              {isEnglish ? `Updated on ${resume.updatedAt}` : `更新于 ${resume.updatedAt}`}
                            </span>
                            <Badge
                              className={
                                resume.status === 'active'
                                  ? 'bg-green-100 text-green-700'
                                  : resume.status === 'draft'
                                  ? 'bg-yellow-100 text-yellow-700'
                                  : 'bg-gray-100 text-gray-700'
                              }
                            >
                              {resume.status === 'active'
                                ? isEnglish
                                  ? 'Active'
                                  : '活跃'
                                : resume.status === 'draft'
                                ? isEnglish
                                  ? 'Draft'
                                  : '草稿'
                                : isEnglish
                                ? 'Archived'
                                : '归档'}
                            </Badge>
                          </div>
                        </div>
                      </div>
                      <div className="flex items-center gap-2">
                        <Button variant="ghost" size="sm">
                          <Edit3 className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm">
                          <Download className="w-4 h-4" />
                        </Button>
                        <Button variant="ghost" size="sm" className="text-red-500 hover:text-red-600">
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>

            {/* Settings Tab */}
            <TabsContent value="settings" className="space-y-8">
              <div className="bg-white rounded-2xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-brand-black mb-6">
                  {isEnglish ? 'Account settings' : '账户设置'}
                </h3>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label>{isEnglish ? 'Full name' : '全名'}</Label>
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-2"
                        placeholder={isEnglish ? 'Enter your name' : '请输入您的姓名'}
                      />
                    </div>
                    <div>
                      <Label>{isEnglish ? 'Email' : '邮箱'}</Label>
                      <Input value={email || ''} disabled className="mt-2" />
                    </div>
                    <div>
                      <Label>{isEnglish ? 'Phone' : '电话'}</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-2"
                        placeholder={isEnglish ? 'Optional' : '可选填写'}
                      />
                    </div>
                    <div>
                      <Label>{isEnglish ? 'Location' : '地点'}</Label>
                      <Input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="mt-2"
                        placeholder={isEnglish ? 'Optional' : '可选填写'}
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      className="bg-brand-orange hover:bg-brand-orange/90 text-white"
                      onClick={handleSaveAccount}
                      disabled={saving}
                    >
                      {isEnglish ? 'Save changes' : '保存更改'}
                    </Button>
                    {saveMessage && (
                      <span className="text-sm text-brand-gray-2">{saveMessage}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-brand-black mb-6">
                  {isEnglish ? 'Notification settings' : '通知设置'}
                </h3>
                <div className="space-y-4">
                  {[
                    {
                      key: 'emailNotifications',
                      label: isEnglish ? 'Email notifications' : '邮件通知',
                      description: isEnglish
                        ? 'Get emails about account activity and updates.'
                        : '接收关于账户活动和更新的邮件',
                    },
                    {
                      key: 'jobAlerts',
                      label: isEnglish ? 'Job alerts' : '求职提醒',
                      description: isEnglish
                        ? 'Be notified when new roles match your preferences.'
                        : '当有新职位匹配时接收通知',
                    },
                    {
                      key: 'interviewReminders',
                      label: isEnglish ? 'Interview reminders' : '面试提醒',
                      description: isEnglish
                        ? 'Get reminders before upcoming interviews.'
                        : '面试前接收提醒通知',
                    },
                    {
                      key: 'productUpdates',
                      label: isEnglish ? 'Product updates' : '产品更新',
                      description: isEnglish
                        ? 'Hear about new features and improvements.'
                        : '了解新功能和改进',
                    },
                  ].map((item) => (
                    <div key={item.key} className="flex items-center justify-between py-3">
                      <div>
                        <p className="font-medium text-brand-black">{item.label}</p>
                        <p className="text-sm text-brand-gray-2">{item.description}</p>
                      </div>
                      <Switch
                        checked={notifications[item.key as keyof typeof notifications]}
                        onCheckedChange={(checked) =>
                          setNotifications((prev) => ({ ...prev, [item.key]: checked }))
                        }
                      />
                    </div>
                  ))}
                  <div className="flex justify-end pt-4">
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={handleSaveNotifications}
                      disabled={savingNotifications}
                    >
                      {savingNotifications
                        ? isEnglish
                          ? 'Saving...'
                          : '保存中...'
                        : isEnglish
                        ? 'Save notification settings'
                        : '保存通知设置'}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-brand-black mb-6">
                  {isEnglish ? 'Security settings' : '安全设置'}
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-brand-black">
                        {isEnglish ? 'Change password' : '修改密码'}
                      </p>
                      <p className="text-sm text-brand-gray-2">
                        {isEnglish
                          ? 'Regularly update your password to protect your account.'
                          : '建议定期修改密码以提升账号安全性'}
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setShowPasswordDialog(true)}
                    >
                      {isEnglish ? 'Update' : '修改'}
                    </Button>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-brand-black">
                        {isEnglish ? 'Two-factor authentication' : '双因素认证'}
                      </p>
                      <p className="text-sm text-brand-gray-2">
                        {isEnglish ? 'Add an extra layer of security.' : '增强账户安全性'}
                      </p>
                    </div>
                    <Switch />
                  </div>
                </div>
              </div>

              {/* 订单历史 */}
              <div className="bg-white rounded-2xl shadow-card p-6">
                <div className="flex items-center justify-between mb-6">
                  <div className="flex items-center gap-3">
                    <CreditCard className="w-5 h-5 text-brand-orange" />
                    <h3 className="text-lg font-semibold text-brand-black">
                      {isEnglish ? 'Order history' : '订单历史'}
                    </h3>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={loadOrders}
                    disabled={loadingOrders}
                  >
                    {isEnglish ? 'Refresh' : '刷新'}
                  </Button>
                </div>
                {loadingOrders ? (
                  <div className="text-center py-8 text-brand-gray-2">
                    {isEnglish ? 'Loading orders...' : '加载中...'}
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8 text-brand-gray-2">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>{isEnglish ? 'No orders yet' : '暂无订单记录'}</p>
                  </div>
                ) : (
                  <div className="space-y-3">
                    {orders.map((order) => (
                      <div
                        key={order.id}
                        className="flex items-center justify-between p-4 rounded-xl bg-brand-gray-3/50"
                      >
                        <div>
                          <p className="font-medium text-brand-black">
                            {order.plan_name || order.planCode}
                          </p>
                          <p className="text-sm text-brand-gray-2">
                            {isEnglish ? `Order #${order.order_no}` : `订单号：${order.order_no}`}
                            {' · '}
                            {new Date(order.created_at).toLocaleDateString()}
                          </p>
                        </div>
                        <div className="text-right">
                          <p className="font-semibold text-brand-orange">
                            {order.currency === 'CNY' ? '¥' : '$'}
                            {(order.amount / 100).toFixed(2)}
                          </p>
                          <Badge
                            className={
                              order.payment_status === 'paid'
                                ? 'bg-green-100 text-green-700'
                                : 'bg-yellow-100 text-yellow-700'
                            }
                          >
                            {order.payment_status === 'paid'
                              ? isEnglish ? 'Paid' : '已支付'
                              : isEnglish ? 'Pending' : '待支付'}
                          </Badge>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </div>
            </TabsContent>
          </Tabs>
        </div>
      </main>

      {/* 密码修改对话框 */}
      <Dialog open={showPasswordDialog} onOpenChange={setShowPasswordDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <DialogTitle className="flex items-center gap-2">
              <Key className="w-5 h-5" />
              {isEnglish ? 'Change password' : '修改密码'}
            </DialogTitle>
            <DialogDescription>
              {isEnglish
                ? 'Enter your current password and choose a new one.'
                : '请输入当前密码并设置新密码'}
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">
                {isEnglish ? 'Current password' : '当前密码'}
              </Label>
              <Input
                id="current-password"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder={isEnglish ? 'Enter current password' : '输入当前密码'}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">
                {isEnglish ? 'New password' : '新密码'}
              </Label>
              <Input
                id="new-password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                placeholder={isEnglish ? 'At least 8 characters' : '至少 8 位字符'}
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                {isEnglish ? 'Confirm password' : '确认密码'}
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder={isEnglish ? 'Re-enter new password' : '再次输入新密码'}
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>
              {isEnglish ? 'Cancel' : '取消'}
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={changingPassword}
              className="bg-brand-orange hover:bg-brand-orange/90"
            >
              {changingPassword
                ? (isEnglish ? 'Changing...' : '修改中...')
                : (isEnglish ? 'Change password' : '修改密码')}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
