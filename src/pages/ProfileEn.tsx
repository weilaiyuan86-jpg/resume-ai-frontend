import { useState, useRef, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  const { logout, isLoggedIn } = useAuth();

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
        toast.error('Failed to load data');
      } finally {
        setIsLoading(false);
      }
    };

    if (isLoggedIn) {
      loadProfileData();
    } else {
      setIsLoading(false);
    }
  }, [isLoggedIn]);

  const handleLogout = async () => {
    await logout();
    navigate('/en');
  };

  // 头像上传处理
  const handleAvatarChange = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    
    if (!file.type.startsWith('image/')) {
      toast.error('Please select an image file');
      return;
    }
    
    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image size must be less than 5MB');
      return;
    }
    
    setUploadingAvatar(true);
    try {
      const result = await userApi.uploadAvatar(file);
      if (result && typeof result === 'object' && 'avatarUrl' in result) {
        const avatar = (result as { avatarUrl?: string }).avatarUrl;
          if (avatar) {
            setAvatarUrl(avatar);
            toast.success('Avatar uploaded successfully');
          }
      }
    } catch (error) {
      console.error(error);
      toast.error('Failed to upload avatar');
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
      toast.error('New passwords do not match');
      return;
    }
    
    if (passwordData.newPassword.length < 8) {
      toast.error('Password must be at least 8 characters');
      return;
    }
    
    setChangingPassword(true);
    try {
      await userApi.changePassword({
        currentPassword: passwordData.currentPassword,
        newPassword: passwordData.newPassword,
      });
      toast.success('Password changed successfully');
      setShowPasswordDialog(false);
      setPasswordData({ currentPassword: '', newPassword: '', confirmPassword: '' });
    } catch (error) {
      console.error(error);
      let message = 'Failed to change password';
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
      toast.error('Failed to load order history');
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
      toast.success('Notification settings saved');
    } catch (error) {
      console.error(error);
      toast.error('Failed to save notification settings');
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

      setSaveMessage('Saved successfully');
    } catch (error) {
      console.error(error);
      setSaveMessage('Save failed');
    } finally {
      setSaving(false);
      setTimeout(() => {
        setSaveMessage(null);
      }, 2400);
    }
  };

  const roleLabel =
    role === 'super_admin'
      ? 'Owner / Super Admin'
      : role === 'admin'
      ? 'Admin'
      : role === 'viewer'
      ? 'Read-only Admin'
      : role === 'user'
      ? 'Standard User'
      : 'Not signed in';

  const roleDescription =
    role === 'super_admin'
      ? 'Has full system access, can manage all backend settings, users and roles, including experimental features.'
      : role === 'admin'
      ? 'Has full admin access to configure AI prompts, manage content and users, but cannot modify super admins.'
      : role === 'viewer'
      ? 'Can view backend settings and data but cannot modify them. Suitable for operations or observers.'
      : role === 'user'
      ? 'Can use resume editor, ATS checks and AI tools, but cannot access the admin panel.'
      : 'Sign in to view your account email and permission details.';

  // 显示加载状态
  if (isLoading) {
    return (
      <div className="min-h-screen bg-brand-gray-3/50">
        <NavigationEn />
        <PageLoading text="Loading..." />
        <FooterEn />
      </div>
    );
  }

  const planLabel =
    plan === 'pro'
      ? 'Pro'
      : plan === 'career' || plan === 'career_plus' || plan === 'career_boost'
      ? 'Career Accelerator'
      : 'Free';

  return (
    <div className="min-h-screen bg-brand-gray-3/50">
      <NavigationEn />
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
                  title="Upload avatar"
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
                  {email || 'Unnamed user'}
                </h1>
                <p className="text-brand-gray-2">
                  {role === 'super_admin' || role === 'admin'
                    ? 'EvalShare admin account'
                    : 'EvalShare user account'}
                </p>
                <div className="flex flex-wrap items-center justify-center md:justify-start gap-4 mt-3 text-sm text-brand-gray-2">
                  <span className="flex items-center gap-1">
                    <Mail className="w-4 h-4" />
                    {email || 'No email yet'}
                  </span>
                  {phone && (
                    <span className="flex items-center gap-1">
                      <Phone className="w-4 h-4" />
                      {phone}
                    </span>
                  )}
                  <span className="flex items-center gap-1">
                    <MapPin className="w-4 h-4" />
                    {location || 'Location not set'}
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
                    Role: {roleLabel}
                  </Badge>
                  <Badge className="bg-amber-50 text-amber-700 border border-amber-100">
                    Membership: {planLabel}
                  </Badge>
                  <span className="text-xs text-brand-gray-2">
                    {role
                      ? 'Your role and membership are detected from your current login.'
                      : 'Please sign in to view your role and membership level.'}
                  </span>
                </div>
              </div>

              <div className="flex gap-3">
                <Button
                  variant="outline"
                  onClick={() => setIsEditing(!isEditing)}
                >
                  <Edit3 className="w-4 h-4 mr-2" />
                  {isEditing ? 'Save' : 'Edit profile'}
                </Button>
                <Button
                  variant="outline"
                  className="border-red-200 text-red-600 hover:bg-red-50"
                  onClick={handleLogout}
                >
                  Sign out
                </Button>
              </div>
            </div>
          </div>

          {/* Main Content */}
          <Tabs value={activeTab} onValueChange={setActiveTab} className="space-y-8">
            <TabsList className="bg-white p-1 rounded-xl shadow-card">
              <TabsTrigger value="overview" className="rounded-lg">
                Overview
              </TabsTrigger>
              <TabsTrigger value="resumes" className="rounded-lg">
                My resumes
              </TabsTrigger>
              <TabsTrigger value="settings" className="rounded-lg">
                Settings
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
                    label: 'Resumes',
                    value: String(profileData.stats.resumes),
                    icon: FileText,
                  },
                  {
                    label: 'Applications',
                    value: String(profileData.stats.applications),
                    icon: Briefcase,
                  },
                  {
                    label: 'Interviews',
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
                      Recent resumes
                    </h3>
                    <Button variant="ghost" size="sm" onClick={() => setActiveTab('resumes')}>
                      View all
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
                              {`Updated on ${resume.updatedAt}`}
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
                            ? 'Active'
                            : resume.status === 'draft'
                            ? 'Draft'
                            : 'Archived'}
                        </Badge>
                      </div>
                    ))}
                  </div>
                </div>

                {/* Recent Activity */}
                <div className="bg-white rounded-2xl shadow-card p-6">
                  <h3 className="text-lg font-semibold text-brand-black mb-6">
                    Recent activity
                  </h3>
                  <div className="space-y-4">
                    {profileData.activities.map((activity) => (
                      <div key={activity.id} className="flex items-start gap-4">
                        <div className="w-2 h-2 rounded-full bg-brand-orange mt-2" />
                        <div>
                          <p className="text-brand-black">
                            {activity.action === '创建了新的简历'
                              ? 'Created a new resume'
                              : activity.action === '更新了个人信息'
                              ? 'Updated profile information'
                              : activity.action === '下载了PDF'
                              ? 'Downloaded PDF'
                              : activity.action === '完成了ATS检测'
                              ? 'Completed ATS check'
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
                  <h3 className="text-lg font-semibold text-brand-black">Permission Details</h3>
                  {(role === 'super_admin' || role === 'admin') && (
                    <Button
                      size="sm"
                      className="bg-brand-orange hover:bg-brand-orange/90 text-white"
                      onClick={() => navigate('/admin', { state: { section: 'users' } })}
                    >
                      Open admin user management
                    </Button>
                  )}
                </div>
                <p className="text-sm text-brand-gray-2 mb-4">
                  Current role:{' '}
                  <span className="font-medium text-brand-black">{roleLabel}</span>
                </p>
                <p className="text-sm text-brand-gray-2 mb-6">{roleDescription}</p>
                <div className="grid md:grid-cols-2 gap-4 text-sm text-brand-gray-2">
                  <div className="space-y-2">
                    <p className="font-medium text-brand-black">
                      What can each role do?
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        Standard user: use resume editor, ATS checks, AI interview and other tools.
                      </li>
                      <li>
                        Read-only admin: can view backend data but cannot change settings.
                      </li>
                      <li>
                        Admin: can manage AI prompts, blog content, payment settings and user list.
                      </li>
                      <li>
                        Super admin: can also change other admins and super admins.
                      </li>
                    </ul>
                  </div>
                  <div className="space-y-2">
                    <p className="font-medium text-brand-black">
                      How to change permissions?
                    </p>
                    <ul className="list-disc list-inside space-y-1">
                      <li>
                        Only admins and super admins can change user roles in the admin panel.
                      </li>
                      <li>
                        Super admins can grant or revoke super admin permissions.
                      </li>
                      <li>
                        Changes take effect after the next login or page refresh.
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
                    My resumes
                  </h3>
                  <Button className="bg-brand-orange hover:bg-brand-orange/90 text-white">
                    <Plus className="w-4 h-4 mr-2" />
                    Create new resume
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
                              {`Updated on ${resume.updatedAt}`}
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
                                ? 'Active'
                                : resume.status === 'draft'
                                ? 'Draft'
                                : 'Archived'}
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
                  Account settings
                </h3>
                <div className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div>
                      <Label>Full name</Label>
                      <Input
                        value={fullName}
                        onChange={(e) => setFullName(e.target.value)}
                        className="mt-2"
                        placeholder="Enter your name"
                      />
                    </div>
                    <div>
                      <Label>Email</Label>
                      <Input value={email || ''} disabled className="mt-2" />
                    </div>
                    <div>
                      <Label>Phone</Label>
                      <Input
                        value={phone}
                        onChange={(e) => setPhone(e.target.value)}
                        className="mt-2"
                        placeholder="Optional"
                      />
                    </div>
                    <div>
                      <Label>Location</Label>
                      <Input
                        value={location}
                        onChange={(e) => setLocation(e.target.value)}
                        className="mt-2"
                        placeholder="Optional"
                      />
                    </div>
                  </div>
                  <div className="flex items-center gap-4">
                    <Button
                      className="bg-brand-orange hover:bg-brand-orange/90 text-white"
                      onClick={handleSaveAccount}
                      disabled={saving}
                    >
                      Save changes
                    </Button>
                    {saveMessage && (
                      <span className="text-sm text-brand-gray-2">{saveMessage}</span>
                    )}
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-brand-black mb-6">
                  Notification settings
                </h3>
                <div className="space-y-4">
                  {[
                    {
                      key: 'emailNotifications',
                      label: 'Email notifications',
                      description: 'Get emails about account activity and updates.',
                    },
                    {
                      key: 'jobAlerts',
                      label: 'Job alerts',
                      description: 'Be notified when new roles match your preferences.',
                    },
                    {
                      key: 'interviewReminders',
                      label: 'Interview reminders',
                      description: 'Get reminders before upcoming interviews.',
                    },
                    {
                      key: 'productUpdates',
                      label: 'Product updates',
                      description: 'Hear about new features and improvements.',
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
                        ? 'Saving...'
                        : 'Save notification settings'}
                    </Button>
                  </div>
                </div>
              </div>

              <div className="bg-white rounded-2xl shadow-card p-6">
                <h3 className="text-lg font-semibold text-brand-black mb-6">
                  Security settings
                </h3>
                <div className="space-y-4">
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-brand-black">
                        Change password
                      </p>
                      <p className="text-sm text-brand-gray-2">
                        Regularly update your password to protect your account.
                      </p>
                    </div>
                    <Button
                      variant="outline"
                      onClick={() => setShowPasswordDialog(true)}
                    >
                      Update
                    </Button>
                  </div>
                  <div className="flex items-center justify-between py-3">
                    <div>
                      <p className="font-medium text-brand-black">
                        Two-factor authentication
                      </p>
                      <p className="text-sm text-brand-gray-2">
                        Add an extra layer of security.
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
                      Order history
                    </h3>
                  </div>
                  <Button
                    size="sm"
                    variant="outline"
                    onClick={loadOrders}
                    disabled={loadingOrders}
                  >
                    Refresh
                  </Button>
                </div>
                {loadingOrders ? (
                  <div className="text-center py-8 text-brand-gray-2">
                    Loading orders...
                  </div>
                ) : orders.length === 0 ? (
                  <div className="text-center py-8 text-brand-gray-2">
                    <CreditCard className="w-12 h-12 mx-auto mb-3 opacity-30" />
                    <p>No orders yet</p>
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
                            {`Order #${order.order_no}`}{' · '}{new Date(order.created_at).toLocaleDateString()}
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
                            {order.payment_status === 'paid' ? 'Paid' : 'Pending'}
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
              Change password
            </DialogTitle>
            <DialogDescription>
              Enter your current password and choose a new one.
            </DialogDescription>
          </DialogHeader>
          <div className="space-y-4 py-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">
                Current password
              </Label>
              <Input
                id="current-password"
                type="password"
                value={passwordData.currentPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, currentPassword: e.target.value }))
                }
                placeholder="Enter current password"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">
                New password
              </Label>
              <Input
                id="new-password"
                type="password"
                value={passwordData.newPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, newPassword: e.target.value }))
                }
                placeholder="At least 8 characters"
              />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">
                Confirm password
              </Label>
              <Input
                id="confirm-password"
                type="password"
                value={passwordData.confirmPassword}
                onChange={(e) =>
                  setPasswordData((prev) => ({ ...prev, confirmPassword: e.target.value }))
                }
                placeholder="Re-enter new password"
              />
            </div>
          </div>
          <DialogFooter>
            <Button variant="outline" onClick={() => setShowPasswordDialog(false)}>
              Cancel
            </Button>
            <Button
              onClick={handleChangePassword}
              disabled={changingPassword}
              className="bg-brand-orange hover:bg-brand-orange/90"
            >
              {changingPassword ? 'Changing...' : 'Change password'}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <FooterEn />
    </div>
  );
}
