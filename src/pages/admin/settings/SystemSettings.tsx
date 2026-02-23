/**
 * 系统设置页面
 * System Settings Page
 */

import { useState, useEffect, useCallback } from 'react';
import {
  Settings,
  Save,
  Mail,
  Shield,
  FileText,
  Globe,
  Server,
  Database,
  HelpCircle,
  ExternalLink,
  CheckCircle,
  Loader2,
  MessageSquare,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import { Slider } from '@/components/ui/slider';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import type { SystemMeta } from '@/lib/api';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { systemSettingsSchema, siteConfigSchema } from '@/schemas/admin';
import type { SystemSettings, SiteConfig } from '@/schemas/admin';
import type {
  HeaderConfig,
  FooterConfig,
  NavItem,
  FooterColumn,
  FooterLink,
} from '@/contexts/site-config-base';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';
import { SEOSettings } from './SEOSettings';
import { ScrollArea } from '@/components/ui/scroll-area';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { GripVertical } from 'lucide-react';

const staticMenuPages: {
  id: string;
  name: string;
  href: string;
  footerColumnTitle?: string;
}[] = [
  {
    id: 'ai-interview',
    name: 'AI 模拟面试',
    href: '/ai-interview',
    footerColumnTitle: '资源',
  },
  {
    id: 'cover-letter',
    name: 'AI 求职信生成',
    href: '/cover-letter',
    footerColumnTitle: '资源',
  },
  {
    id: 'job-description',
    name: 'AI 职位描述解析',
    href: '/job-description',
    footerColumnTitle: '资源',
  },
  {
    id: 'cold-email',
    name: 'AI 冷邮件外联',
    href: '/cold-email',
    footerColumnTitle: '资源',
  },
  {
    id: 'pricing',
    name: '定价与套餐',
    href: '/pricing',
    footerColumnTitle: '资源',
  },
  {
    id: 'interview-prep',
    name: '面试题库',
    href: '/interview-prep',
    footerColumnTitle: '资源',
  },
  {
    id: 'salary-guide',
    name: '薪资指南',
    href: '/salary-guide',
    footerColumnTitle: '资源',
  },
  {
    id: 'visa-info',
    name: '签证资讯',
    href: '/visa-info',
    footerColumnTitle: '资源',
  },
  { id: 'help', name: '帮助中心', href: '/help', footerColumnTitle: '支持' },
  { id: 'contact', name: '联系我们', href: '/contact', footerColumnTitle: '支持' },
  {
    id: 'gift-card',
    name: '礼品卡支付说明',
    href: '/gift-card-payment',
    footerColumnTitle: '支持',
  },
  {
    id: 'partners',
    name: '合作伙伴',
    href: '/partners',
    footerColumnTitle: '公司',
  },
  {
    id: 'careers',
    name: '加入我们',
    href: '/careers',
    footerColumnTitle: '公司',
  },
  {
    id: 'refund-policy',
    name: '退款与取消政策',
    href: '/refund-policy',
    footerColumnTitle: '法律与合规',
  },
  {
    id: 'privacy',
    name: '隐私政策',
    href: '/privacy',
    footerColumnTitle: '法律与合规',
  },
  {
    id: 'terms',
    name: '服务条款',
    href: '/terms',
    footerColumnTitle: '法律与合规',
  },
  {
    id: 'cookies',
    name: 'Cookie 政策',
    href: '/cookies',
    footerColumnTitle: '法律与合规',
  },
];

const staticMenuPagesEn: {
  id: string;
  name: string;
  href: string;
  footerColumnTitle?: string;
}[] = [
  {
    id: 'ai-interview-en',
    name: 'AI Mock Interview',
    href: '/en/ai-interview',
    footerColumnTitle: 'Resources',
  },
  {
    id: 'pricing-en',
    name: 'Pricing',
    href: '/en/pricing',
    footerColumnTitle: 'Resources',
  },
  {
    id: 'interview-prep-en',
    name: 'Interview Question Bank',
    href: '/en/interview-prep',
    footerColumnTitle: 'Resources',
  },
  {
    id: 'salary-guide-en',
    name: 'Salary Guide',
    href: '/en/salary-guide',
    footerColumnTitle: 'Resources',
  },
  {
    id: 'visa-info-en',
    name: 'Visa Information',
    href: '/en/visa-info',
    footerColumnTitle: 'Resources',
  },
  {
    id: 'help-en',
    name: 'Help Center',
    href: '/en/help',
    footerColumnTitle: 'Support',
  },
  {
    id: 'contact-en',
    name: 'Contact Us',
    href: '/en/contact',
    footerColumnTitle: 'Support',
  },
  {
    id: 'gift-card-en',
    name: 'Gift Card Payment',
    href: '/en/gift-card-payment',
    footerColumnTitle: 'Support',
  },
  {
    id: 'partners-en',
    name: 'Partners',
    href: '/en/partners',
    footerColumnTitle: 'Company',
  },
  {
    id: 'careers-en',
    name: 'Careers',
    href: '/en/careers',
    footerColumnTitle: 'Company',
  },
  {
    id: 'refund-policy-en',
    name: 'Refund & Cancellation Policy',
    href: '/en/refund-policy',
    footerColumnTitle: 'Legal',
  },
  {
    id: 'privacy-en',
    name: 'Privacy Policy',
    href: '/en/privacy',
    footerColumnTitle: 'Legal',
  },
  {
    id: 'terms-en',
    name: 'Terms of Service',
    href: '/en/terms',
    footerColumnTitle: 'Legal',
  },
  {
    id: 'cookies-en',
    name: 'Cookie Policy',
    href: '/en/cookies',
    footerColumnTitle: 'Legal',
  },
];

const defaultSiteConfig: SiteConfig = {
  siteName: 'EvalShare',
  siteUrl: 'https://evalshare.com',
  supportEmail: 'support@evalshare.com',
  supportPhone: '+1 (555) 123-4567',
  supportAddress: 'San Francisco, CA',
  supportPhoneEn: '+1 (555) 123-4567',
  supportAddressEn: 'San Francisco, CA',
  logo: '',
  favicon: '',
  icp: '',
  copyright: '',
};

const defaultSystemSettings: SystemSettings = {
  smtpHost: '',
  smtpPort: 587,
  smtpUser: '',
  smtpPass: '',
  smtpSecure: true,
  maxFileSize: 10,
  allowedFileTypes: ['.jpg', '.jpeg', '.png', '.pdf', '.doc', '.docx'],
  enableRegistration: true,
  requireEmailVerification: false,
  maxLoginAttempts: 5,
  sessionTimeout: 60,
  siteTitle: '',
  siteDescription: '',
  siteTitleEn: '',
  siteDescriptionEn: '',
  enableSitemap: true,
  enableRobots: true,
  enableChatbot: false,
  enableAnalytics: false,
};

export default function SystemSettingsPage() {
  const [activeTab, setActiveTab] = useState('site');
  const [saving, setSaving] = useState(false);
  const [sendingEmail, setSendingEmail] = useState(false);
  const {
    config: runtimeSiteConfig,
    setConfig: setRuntimeSiteConfig,
    setFeatures,
    reloadConfig,
  } = useSiteConfig();
  const [headerConfig, setHeaderConfig] = useState<HeaderConfig | null>(null);
  const [footerConfig, setFooterConfig] = useState<FooterConfig | null>(null);
  const [headerConfigEn, setHeaderConfigEn] = useState<HeaderConfig | null>(null);
  const [footerConfigEn, setFooterConfigEn] = useState<FooterConfig | null>(null);
  const [dragHeaderIndex, setDragHeaderIndex] = useState<number | null>(null);
  const [dragFooterLink, setDragFooterLink] = useState<{
    columnIndex: number;
    linkIndex: number;
  } | null>(null);
  const [headerPreset, setHeaderPreset] = useState<'classic' | 'centered' | 'split'>('classic');
  const [newHeaderName, setNewHeaderName] = useState('');
  const [newHeaderHref, setNewHeaderHref] = useState('');
  const [newFooterName, setNewFooterName] = useState('');
  const [newFooterHref, setNewFooterHref] = useState('');
  const [newFooterColumnKey, setNewFooterColumnKey] = useState('');
  const [navLanguage, setNavLanguage] = useState<'zh' | 'en'>('zh');
  const [systemMeta, setSystemMeta] = useState<SystemMeta | null>(null);
  const [loadingSystemMeta, setLoadingSystemMeta] = useState(false);
  const [savingSystemMeta, setSavingSystemMeta] = useState(false);
  const [versionNote, setVersionNote] = useState('');

  const handleSendTestEmail = async () => {
    setSendingEmail(true);
    try {
      const email = siteForm.getValues('supportEmail');
      toast.success(`已触发本地测试逻辑，请稍后在 ${email} 收件箱确认（实际发信需后端接口支持）`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '请检查 SMTP 配置';
      console.error(error);
      toast.error(`发送失败：${message}`);
    } finally {
      setSendingEmail(false);
    }
  };

  // 网站配置表单
  const siteForm = useForm<SiteConfig>({
    resolver: zodResolver(siteConfigSchema),
    defaultValues: defaultSiteConfig,
  });

  // 系统设置表单
  const systemForm = useForm<SystemSettings>({
    resolver: zodResolver(systemSettingsSchema),
    defaultValues: defaultSystemSettings,
  });

  const getNextVersion = (prev?: string | null) => {
    if (!prev) return 'v2.0.0';
    const match = String(prev).match(/v?(\d+)\.(\d+)\.(\d+)/);
    if (!match) {
      return prev.startsWith('v') ? prev : `v${prev}`;
    }
    const major = parseInt(match[1], 10);
    const minor = parseInt(match[2], 10);
    const patch = parseInt(match[3], 10);
    if (Number.isNaN(major) || Number.isNaN(minor) || Number.isNaN(patch)) {
      return 'v2.0.0';
    }
    return `v${major}.${minor}.${patch + 1}`;
  };
  const loadConfigs = useCallback(async () => {
    try {
      setLoadingSystemMeta(true);
      const [siteData, systemData, metaData] = await Promise.all([
        adminApi.getSiteConfig(),
        adminApi.getFeatureFlags(),
        adminApi.getSystemMeta(),
      ]);

      const typedSiteData = siteData as Partial<SiteConfig>;
      (Object.keys(typedSiteData) as (keyof SiteConfig)[]).forEach((key) => {
        const value = typedSiteData[key];
        if (typeof value !== 'undefined') {
          siteForm.setValue(key, value);
        }
      });

      const siteWithLayout = siteData as SiteConfig & {
        header?: HeaderConfig;
        footer?: FooterConfig;
        headerEn?: HeaderConfig;
        footerEn?: FooterConfig;
      };
      const headerFromAdmin = siteWithLayout.header;
      const footerFromAdmin = siteWithLayout.footer;
      const headerEnFromAdmin = siteWithLayout.headerEn;
      const footerEnFromAdmin = siteWithLayout.footerEn;
      const effectiveHeaderConfig = headerFromAdmin || runtimeSiteConfig.header;
      const effectiveFooterConfig = footerFromAdmin || runtimeSiteConfig.footer;
      const effectiveHeaderConfigEn =
        headerEnFromAdmin || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
      const effectiveFooterConfigEn =
        footerEnFromAdmin || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
      setHeaderConfig(effectiveHeaderConfig);
      setFooterConfig(effectiveFooterConfig);
      setHeaderConfigEn(effectiveHeaderConfigEn);
      setFooterConfigEn(effectiveFooterConfigEn);
      if (effectiveHeaderConfig.layoutStyle === 'centered') {
        setHeaderPreset('centered');
      } else if (effectiveHeaderConfig.layoutStyle === 'split') {
        setHeaderPreset('split');
      } else {
        setHeaderPreset('classic');
      }

      const typedSystemData = systemData as Partial<SystemSettings>;
      (Object.keys(typedSystemData) as (keyof SystemSettings)[]).forEach(key => {
        const value = typedSystemData[key];
        if (typeof value !== 'undefined') {
          systemForm.setValue(key, value as SystemSettings[typeof key]);
        }
      });
      setSystemMeta(metaData as SystemMeta);
    } catch (error) {
      console.error(error);
      toast.error('加载配置失败');
    } finally {
      setLoadingSystemMeta(false);
    }
  }, [runtimeSiteConfig, siteForm, systemForm]);

  useEffect(() => {
    loadConfigs();
  }, [loadConfigs]);

  const handleSaveSystemMeta = async () => {
    if (!systemMeta) return;
    setSavingSystemMeta(true);
    try {
      const now = new Date();
      const nowIso = now.toISOString();
      const note = versionNote.trim();
      const nextVersion = getNextVersion(systemMeta.version);
      const nextChangelog = [
        {
          id: `${now.getTime()}`,
          version: nextVersion,
          date: nowIso,
          summary: note || '配置更新',
        },
        ...(systemMeta.changelog || []),
      ];

      const payload: SystemMeta = {
        ...systemMeta,
        version: nextVersion,
        lastUpdated: nowIso,
        changelog: nextChangelog,
      };

      const saved = await adminApi.updateSystemMeta(payload);
      setSystemMeta(saved);
      setVersionNote('');
      toast.success('系统架构与版本信息已保存');
    } catch (error) {
      console.error(error);
      toast.error('保存系统架构与版本信息失败');
    } finally {
      setSavingSystemMeta(false);
    }
  };

  const getNavKey = (item: NavItem) => item.id || item.href || item.name;
  const getColumnKey = (col: FooterColumn) => col.id || col.title;
  const getLinkKey = (link: FooterLink) => link.id || link.href || link.name;

  const effectiveHeaderZh: HeaderConfig = headerConfig || runtimeSiteConfig.header;
  const effectiveFooterZh: FooterConfig = footerConfig || runtimeSiteConfig.footer;
  const effectiveHeaderEn: HeaderConfig =
    headerConfigEn || runtimeSiteConfig.headerEn || effectiveHeaderZh;
  const effectiveFooterEn: FooterConfig =
    footerConfigEn || runtimeSiteConfig.footerEn || effectiveFooterZh;

  const effectiveHeader: HeaderConfig = navLanguage === 'zh' ? effectiveHeaderZh : effectiveHeaderEn;
  const effectiveFooter: FooterConfig = navLanguage === 'zh' ? effectiveFooterZh : effectiveFooterEn;

  const headerNavItems = [...effectiveHeader.navItems].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : 0;
    const bo = typeof b.order === 'number' ? b.order : 0;
    return ao - bo;
  });

  const footerColumnsSorted = [...effectiveFooter.columns].sort((a, b) => {
    const ao = typeof a.order === 'number' ? a.order : 0;
    const bo = typeof b.order === 'number' ? b.order : 0;
    return ao - bo;
  });

  const handleStaticPageHeaderToggle = (
    pageId: string,
    href: string,
    name: string,
    enabled: boolean,
  ) => {
    if (navLanguage === 'en') {
      setHeaderConfigEn(prev => {
        const base = prev || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
        const items = [...base.navItems];
        const index = items.findIndex(item => item.href === href || item.id === pageId);
        if (enabled) {
          if (index === -1) {
            items.push({
              id: pageId,
              name,
              href,
              enabled: true,
              order: items.length,
            });
          } else {
            items[index] = { ...items[index], enabled: true };
          }
        } else {
          if (index === -1) {
            return base;
          }
          items[index] = { ...items[index], enabled: false };
        }
        const withOrder = items.map((item, i) => ({
          ...item,
          order: typeof item.order === 'number' ? item.order : i,
        }));
        return { ...base, navItems: withOrder };
      });
      return;
    }
    setHeaderConfig(prev => {
      const base = prev || runtimeSiteConfig.header;
      const items = [...base.navItems];
      const index = items.findIndex(item => item.href === href || item.id === pageId);
      if (enabled) {
        if (index === -1) {
          items.push({
            id: pageId,
            name,
            href,
            enabled: true,
            order: items.length,
          });
        } else {
          items[index] = { ...items[index], enabled: true };
        }
      } else {
        if (index === -1) {
          return base;
        }
        items[index] = { ...items[index], enabled: false };
      }
      const withOrder = items.map((item, i) => ({
        ...item,
        order: typeof item.order === 'number' ? item.order : i,
      }));
      return { ...base, navItems: withOrder };
    });
  };

  const handleStaticPageFooterToggle = (
    pageId: string,
    href: string,
    name: string,
    footerColumnTitle: string | undefined,
    enabled: boolean,
  ) => {
    if (navLanguage === 'en') {
      setFooterConfigEn(prev => {
        const base = prev || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
        const columns = [...base.columns];
        let colIndex = columns.findIndex(col => col.title === footerColumnTitle);
        if (colIndex === -1) {
          colIndex = 0;
        }
        const col = columns[colIndex];
        const links = [...col.links];
        const index = links.findIndex(link => link.href === href || link.id === pageId);
        if (enabled) {
          if (index === -1) {
            links.push({
              id: pageId,
              name,
              href,
              enabled: true,
              order: links.length,
            });
          } else {
            links[index] = { ...links[index], enabled: true };
          }
        } else {
          if (index === -1) {
            return base;
          }
          links[index] = { ...links[index], enabled: false };
        }
        const withOrder = links.map((link, i) => ({
          ...link,
          order: typeof link.order === 'number' ? link.order : i,
        }));
        const updatedColumns = [...columns];
        updatedColumns[colIndex] = {
          ...col,
          links: withOrder,
        };
        return { ...base, columns: updatedColumns };
      });
      return;
    }
    setFooterConfig(prev => {
      const base = prev || runtimeSiteConfig.footer;
      const columns = [...base.columns];
      let colIndex = columns.findIndex(col => col.title === footerColumnTitle);
      if (colIndex === -1) {
        colIndex = 0;
      }
      const col = columns[colIndex];
      const links = [...col.links];
      const index = links.findIndex(link => link.href === href || link.id === pageId);
      if (enabled) {
        if (index === -1) {
          links.push({
            id: pageId,
            name,
            href,
            enabled: true,
            order: links.length,
          });
        } else {
          links[index] = { ...links[index], enabled: true };
        }
      } else {
        if (index === -1) {
          return base;
        }
        links[index] = { ...links[index], enabled: false };
      }
      const withOrder = links.map((link, i) => ({
        ...link,
        order: typeof link.order === 'number' ? link.order : i,
      }));
      const updatedColumns = [...columns];
      updatedColumns[colIndex] = {
        ...col,
        links: withOrder,
      };
      return { ...base, columns: updatedColumns };
    });
  };

  const handleToggleNavItem = (key: string, enabled: boolean) => {
    if (navLanguage === 'en') {
      setHeaderConfigEn(prev => {
        const base = prev || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
        const items = [...base.navItems];
        const index = items.findIndex(item => getNavKey(item) === key);
        if (index === -1) {
          return base;
        }
        items[index] = { ...items[index], enabled };
        const withOrder = items.map((item, i) => ({
          ...item,
          order: typeof item.order === 'number' ? item.order : i,
        }));
        return { ...base, navItems: withOrder };
      });
      return;
    }
    setHeaderConfig(prev => {
      const base = prev || runtimeSiteConfig.header;
      const items = [...base.navItems];
      const index = items.findIndex(item => getNavKey(item) === key);
      if (index === -1) {
        return base;
      }
      items[index] = { ...items[index], enabled };
      const withOrder = items.map((item, i) => ({
        ...item,
        order: typeof item.order === 'number' ? item.order : i,
      }));
      return { ...base, navItems: withOrder };
    });
  };

  const handleAddHeaderNavItem = () => {
    const name = newHeaderName.trim();
    const href = newHeaderHref.trim();
    if (!name || !href) {
      return;
    }
    if (navLanguage === 'en') {
      setHeaderConfigEn(prev => {
        const base = prev || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
        const items = [...base.navItems];
        const existingIndex = items.findIndex(item => item.href === href);
        if (existingIndex !== -1) {
          items[existingIndex] = {
            ...items[existingIndex],
            name,
            href,
            enabled: true,
          };
        } else {
          items.push({
            id: `custom-${Date.now()}`,
            name,
            href,
            enabled: true,
            order: items.length,
          });
        }
        const withOrder = items.map((item, index) => ({
          ...item,
          order: typeof item.order === 'number' ? item.order : index,
        }));
        return {
          ...base,
          navItems: withOrder,
        };
      });
      setNewHeaderName('');
      setNewHeaderHref('');
      return;
    }
    setHeaderConfig(prev => {
      const base = prev || runtimeSiteConfig.header;
      const items = [...base.navItems];
      const existingIndex = items.findIndex(item => item.href === href);
      if (existingIndex !== -1) {
        items[existingIndex] = {
          ...items[existingIndex],
          name,
          href,
          enabled: true,
        };
      } else {
        items.push({
          id: `custom-${Date.now()}`,
          name,
          href,
          enabled: true,
          order: items.length,
        });
      }
      const withOrder = items.map((item, index) => ({
        ...item,
        order: typeof item.order === 'number' ? item.order : index,
      }));
      return {
        ...base,
        navItems: withOrder,
      };
    });
    setNewHeaderName('');
    setNewHeaderHref('');
  };

  const handleAddFooterLink = () => {
    const name = newFooterName.trim();
    const href = newFooterHref.trim();
    if (!name || !href) {
      return;
    }
    if (navLanguage === 'en') {
      setFooterConfigEn(prev => {
        const base = prev || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
        const columns = [...base.columns];
        if (!columns.length) {
          return base;
        }
        const sorted = [...columns].sort((a, b) => {
          const ao = typeof a.order === 'number' ? a.order : 0;
          const bo = typeof b.order === 'number' ? b.order : 0;
          return ao - bo;
        });
        let targetKey = newFooterColumnKey;
        if (!targetKey) {
          targetKey = getColumnKey(sorted[0]);
        }
        const colIndex = columns.findIndex(col => getColumnKey(col) === targetKey);
        if (colIndex === -1) {
          return base;
        }
        const col = columns[colIndex];
        const links = [...col.links];
        const existingIndex = links.findIndex(link => link.href === href);
        if (existingIndex !== -1) {
          links[existingIndex] = {
            ...links[existingIndex],
            name,
            href,
            enabled: true,
          };
        } else {
          links.push({
            id: `custom-${Date.now()}`,
            name,
            href,
            enabled: true,
            order: links.length,
          });
        }
        const withOrder = links.map((link, index) => ({
          ...link,
          order: typeof link.order === 'number' ? link.order : index,
        }));
        const updatedColumns = [...columns];
        updatedColumns[colIndex] = {
          ...col,
          links: withOrder,
        };
        const normalizedColumns = updatedColumns.map((column, index) => ({
          ...column,
          order: typeof column.order === 'number' ? column.order : index,
        }));
        return {
          ...base,
          columns: normalizedColumns,
        };
      });
      setNewFooterName('');
      setNewFooterHref('');
      return;
    }
    setFooterConfig(prev => {
      const base = prev || runtimeSiteConfig.footer;
      const columns = [...base.columns];
      if (!columns.length) {
        return base;
      }
      const sorted = [...columns].sort((a, b) => {
        const ao = typeof a.order === 'number' ? a.order : 0;
        const bo = typeof b.order === 'number' ? b.order : 0;
        return ao - bo;
      });
      let targetKey = newFooterColumnKey;
      if (!targetKey) {
        targetKey = getColumnKey(sorted[0]);
      }
      const colIndex = columns.findIndex(col => getColumnKey(col) === targetKey);
      if (colIndex === -1) {
        return base;
      }
      const col = columns[colIndex];
      const links = [...col.links];
      const existingIndex = links.findIndex(link => link.href === href);
      if (existingIndex !== -1) {
        links[existingIndex] = {
          ...links[existingIndex],
          name,
          href,
          enabled: true,
        };
      } else {
        links.push({
          id: `custom-${Date.now()}`,
          name,
          href,
          enabled: true,
          order: links.length,
        });
      }
      const withOrder = links.map((link, index) => ({
        ...link,
        order: typeof link.order === 'number' ? link.order : index,
      }));
      const updatedColumns = [...columns];
      updatedColumns[colIndex] = {
        ...col,
        links: withOrder,
      };
      const normalizedColumns = updatedColumns.map((column, index) => ({
        ...column,
        order: typeof column.order === 'number' ? column.order : index,
      }));
      return {
        ...base,
        columns: normalizedColumns,
      };
    });
    setNewFooterName('');
    setNewFooterHref('');
  };

  const handleHeaderDrop = (targetIndex: number) => {
    if (dragHeaderIndex === null || dragHeaderIndex === targetIndex) return;
    if (navLanguage === 'en') {
      setHeaderConfigEn(prev => {
        const base = prev || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
        const sorted = [...base.navItems].sort((a, b) => {
          const ao = typeof a.order === 'number' ? a.order : 0;
          const bo = typeof b.order === 'number' ? b.order : 0;
          return ao - bo;
        });
        const movedList = [...sorted];
        const [moved] = movedList.splice(dragHeaderIndex, 1);
        movedList.splice(targetIndex, 0, moved);
        const withOrder = movedList.map((item, index) => ({
          ...item,
          order: index,
        }));
        return { ...base, navItems: withOrder };
      });
    } else {
      setHeaderConfig(prev => {
        const base = prev || runtimeSiteConfig.header;
        const sorted = [...base.navItems].sort((a, b) => {
          const ao = typeof a.order === 'number' ? a.order : 0;
          const bo = typeof b.order === 'number' ? b.order : 0;
          return ao - bo;
        });
        const movedList = [...sorted];
        const [moved] = movedList.splice(dragHeaderIndex, 1);
        movedList.splice(targetIndex, 0, moved);
        const withOrder = movedList.map((item, index) => ({
          ...item,
          order: index,
        }));
        return { ...base, navItems: withOrder };
      });
    }
    setDragHeaderIndex(null);
  };

  const handleToggleFooterColumn = (sortedIndex: number, enabled: boolean) => {
    if (navLanguage === 'en') {
      setFooterConfigEn(prev => {
        const base = prev || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
        const columns = [...base.columns];
        const sorted = [...columns].sort((a, b) => {
          const ao = typeof a.order === 'number' ? a.order : 0;
          const bo = typeof b.order === 'number' ? b.order : 0;
          return ao - bo;
        });
        const col = sorted[sortedIndex];
        if (!col) {
          return base;
        }
        const key = getColumnKey(col);
        const originalIndex = columns.findIndex(c => getColumnKey(c) === key);
        if (originalIndex === -1) {
          return base;
        }
        const updatedColumns = [...columns];
        updatedColumns[originalIndex] = {
          ...updatedColumns[originalIndex],
          enabled,
        };
        const withOrder = updatedColumns.map((column, index) => ({
          ...column,
          order: typeof column.order === 'number' ? column.order : index,
        }));
        return { ...base, columns: withOrder };
      });
      return;
    }
    setFooterConfig(prev => {
      const base = prev || runtimeSiteConfig.footer;
      const columns = [...base.columns];
      const sorted = [...columns].sort((a, b) => {
        const ao = typeof a.order === 'number' ? a.order : 0;
        const bo = typeof b.order === 'number' ? b.order : 0;
        return ao - bo;
      });
      const col = sorted[sortedIndex];
      if (!col) {
        return base;
      }
      const key = getColumnKey(col);
      const originalIndex = columns.findIndex(c => getColumnKey(c) === key);
      if (originalIndex === -1) {
        return base;
      }
      const updatedColumns = [...columns];
      updatedColumns[originalIndex] = {
        ...updatedColumns[originalIndex],
        enabled,
      };
      const withOrder = updatedColumns.map((column, index) => ({
        ...column,
        order: typeof column.order === 'number' ? column.order : index,
      }));
      return { ...base, columns: withOrder };
    });
  };

  const handleFooterLinkDrop = (columnIndex: number, targetIndex: number) => {
    if (!dragFooterLink) return;
    if (dragFooterLink.columnIndex !== columnIndex || dragFooterLink.linkIndex === targetIndex) {
      setDragFooterLink(null);
      return;
    }

    const updateFooter = (isEn: boolean) => {
      if (isEn) {
        setFooterConfigEn(prev => {
          const base = prev || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
          const columnsSorted = [...base.columns].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const col = columnsSorted[columnIndex];
          if (!col) {
            return base;
          }
          const linksSorted = [...col.links].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const movedLinks = [...linksSorted];
          const [moved] = movedLinks.splice(dragFooterLink.linkIndex, 1);
          movedLinks.splice(targetIndex, 0, moved);
          const normalizedLinks = movedLinks.map((link, index) => ({
            ...link,
            order: index,
          }));

          const allColumns = [...base.columns];
          const key = getColumnKey(col);
          const originalIndex = allColumns.findIndex(c => getColumnKey(c) === key);
          if (originalIndex === -1) {
            return base;
          }
          const updatedColumns = [...allColumns];
          updatedColumns[originalIndex] = {
            ...updatedColumns[originalIndex],
            links: normalizedLinks,
          };
          return { ...base, columns: updatedColumns };
        });
      } else {
        setFooterConfig(prev => {
          const base = prev || runtimeSiteConfig.footer;
          const columnsSorted = [...base.columns].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const col = columnsSorted[columnIndex];
          if (!col) {
            return base;
          }
          const linksSorted = [...col.links].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const movedLinks = [...linksSorted];
          const [moved] = movedLinks.splice(dragFooterLink.linkIndex, 1);
          movedLinks.splice(targetIndex, 0, moved);
          const normalizedLinks = movedLinks.map((link, index) => ({
            ...link,
            order: index,
          }));

          const allColumns = [...base.columns];
          const key = getColumnKey(col);
          const originalIndex = allColumns.findIndex(c => getColumnKey(c) === key);
          if (originalIndex === -1) {
            return base;
          }
          const updatedColumns = [...allColumns];
          updatedColumns[originalIndex] = {
            ...updatedColumns[originalIndex],
            links: normalizedLinks,
          };
          return { ...base, columns: updatedColumns };
        });
      }
    };

    updateFooter(navLanguage === 'en');
    setDragFooterLink(null);
  };

  const handleToggleFooterLink = (
    columnIndex: number,
    linkIndex: number,
    enabled: boolean,
  ) => {
    const toggleFooter = (isEn: boolean) => {
      if (isEn) {
        setFooterConfigEn(prev => {
          const base = prev || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer;
          const columnsSorted = [...base.columns].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const col = columnsSorted[columnIndex];
          if (!col) {
            return base;
          }
          const linksSorted = [...col.links].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const link = linksSorted[linkIndex];
          if (!link) {
            return base;
          }
          const linkKey = getLinkKey(link);

          const allColumns = [...base.columns];
          const columnKey = getColumnKey(col);
          const originalColIndex = allColumns.findIndex(c => getColumnKey(c) === columnKey);
          if (originalColIndex === -1) {
            return base;
          }
          const originalLinks = [...allColumns[originalColIndex].links];
          const originalLinkIndex = originalLinks.findIndex(l => getLinkKey(l) === linkKey);
          if (originalLinkIndex === -1) {
            return base;
          }

          const updatedLinks = [...originalLinks];
          updatedLinks[originalLinkIndex] = {
            ...updatedLinks[originalLinkIndex],
            enabled,
          };

          const normalizedLinks = updatedLinks.map((l, index) => ({
            ...l,
            order: typeof l.order === 'number' ? l.order : index,
          }));

          const updatedColumns = [...allColumns];
          updatedColumns[originalColIndex] = {
            ...updatedColumns[originalColIndex],
            links: normalizedLinks,
          };

          return { ...base, columns: updatedColumns };
        });
      } else {
        setFooterConfig(prev => {
          const base = prev || runtimeSiteConfig.footer;
          const columnsSorted = [...base.columns].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const col = columnsSorted[columnIndex];
          if (!col) {
            return base;
          }
          const linksSorted = [...col.links].sort((a, b) => {
            const ao = typeof a.order === 'number' ? a.order : 0;
            const bo = typeof b.order === 'number' ? b.order : 0;
            return ao - bo;
          });
          const link = linksSorted[linkIndex];
          if (!link) {
            return base;
          }
          const linkKey = getLinkKey(link);

          const allColumns = [...base.columns];
          const columnKey = getColumnKey(col);
          const originalColIndex = allColumns.findIndex(c => getColumnKey(c) === columnKey);
          if (originalColIndex === -1) {
            return base;
          }
          const originalLinks = [...allColumns[originalColIndex].links];
          const originalLinkIndex = originalLinks.findIndex(l => getLinkKey(l) === linkKey);
          if (originalLinkIndex === -1) {
            return base;
          }

          const updatedLinks = [...originalLinks];
          updatedLinks[originalLinkIndex] = {
            ...updatedLinks[originalLinkIndex],
            enabled,
          };

          const normalizedLinks = updatedLinks.map((l, index) => ({
            ...l,
            order: typeof l.order === 'number' ? l.order : index,
          }));

          const updatedColumns = [...allColumns];
          updatedColumns[originalColIndex] = {
            ...updatedColumns[originalColIndex],
            links: normalizedLinks,
          };

          return { ...base, columns: updatedColumns };
        });
      }
    };

    toggleFooter(navLanguage === 'en');
  };

  const applyHeaderPreset = (preset: 'classic' | 'centered' | 'split') => {
    if (navLanguage === 'en') {
      setHeaderConfigEn(prev => {
        const base = prev || runtimeSiteConfig.headerEn || runtimeSiteConfig.header;
        if (preset === 'classic') {
          return {
            ...base,
            layoutStyle: 'horizontal',
            ctaStyle: 'solid',
            showLoginButton: true,
          };
        }
        if (preset === 'centered') {
          return {
            ...base,
            layoutStyle: 'centered',
            ctaStyle: 'outline',
            showLoginButton: true,
          };
        }
        return {
          ...base,
          layoutStyle: 'split',
          ctaStyle: 'ghost',
          showLoginButton: false,
        };
      });
    } else {
      setHeaderConfig(prev => {
        const base = prev || runtimeSiteConfig.header;
        if (preset === 'classic') {
          return {
            ...base,
            layoutStyle: 'horizontal',
            ctaStyle: 'solid',
            showLoginButton: true,
          };
        }
        if (preset === 'centered') {
          return {
            ...base,
            layoutStyle: 'centered',
            ctaStyle: 'outline',
            showLoginButton: true,
          };
        }
        return {
          ...base,
          layoutStyle: 'split',
          ctaStyle: 'ghost',
          showLoginButton: false,
        };
      });
    }
    setHeaderPreset(preset);
  };

  // 保存网站配置
  const onSaveSite = useCallback(
    async (data: SiteConfig) => {
      setSaving(true);
      try {
        const payload = {
          ...data,
          header: headerConfig || runtimeSiteConfig.header,
          footer: footerConfig || runtimeSiteConfig.footer,
          headerEn: headerConfigEn || runtimeSiteConfig.headerEn || runtimeSiteConfig.header,
          footerEn: footerConfigEn || runtimeSiteConfig.footerEn || runtimeSiteConfig.footer,
        };
        await adminApi.updateSiteConfig(payload);
        setRuntimeSiteConfig({
          ...runtimeSiteConfig,
          ...payload,
        });
        await reloadConfig();
        toast.success('网站配置已保存');
      } catch (error) {
        console.error(error);
        toast.error('保存失败');
      } finally {
        setSaving(false);
      }
    },
    [
      headerConfig,
      headerConfigEn,
      footerConfig,
      footerConfigEn,
      reloadConfig,
      runtimeSiteConfig,
      setRuntimeSiteConfig,
    ],
  );

  // 保存系统设置
  const onSaveSystem = useCallback(
    async (data: SystemSettings) => {
      setSaving(true);
      try {
        await adminApi.updateFeatureFlags(data);
        if (runtimeSiteConfig.features) {
          setFeatures({
            ...runtimeSiteConfig.features,
            enableChatbot: data.enableChatbot,
            enableAnalytics: data.enableAnalytics,
          });
        }
        toast.success('系统设置已保存');
      } catch (error) {
        console.error(error);
        toast.error('保存失败');
      } finally {
        setSaving(false);
      }
    },
    [runtimeSiteConfig, setFeatures],
  );

  useEffect(() => {
    const handleAdminSave = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'settings') return;
      if (activeTab === 'site') {
        siteForm.handleSubmit(onSaveSite)();
      } else {
        systemForm.handleSubmit(onSaveSystem)();
      }
    };

    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'settings') return;
      loadConfigs();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);
    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [activeTab, siteForm, systemForm, onSaveSite, onSaveSystem, loadConfigs]);

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="h-6 w-6" />
            系统设置
          </h2>
          <p className="text-muted-foreground mt-1">
            配置网站基本信息、邮件服务、安全设置等
          </p>
        </div>
        <Button 
          onClick={() => {
            if (activeTab === 'site') {
              siteForm.handleSubmit(onSaveSite)();
            } else {
              systemForm.handleSubmit(onSaveSystem)();
            }
          }}
          disabled={saving}
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? '保存中...' : '保存设置'}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-5">
          <TabsTrigger value="site">
            <Globe className="h-4 w-4 mr-2" />
            网站信息
          </TabsTrigger>
          <TabsTrigger value="features">
            <Settings className="h-4 w-4 mr-2" />
            功能开关
          </TabsTrigger>
          <TabsTrigger value="email">
            <Mail className="h-4 w-4 mr-2" />
            邮件服务
          </TabsTrigger>
          <TabsTrigger value="security">
            <Shield className="h-4 w-4 mr-2" />
            安全设置
          </TabsTrigger>
          <TabsTrigger value="advanced">
            <Server className="h-4 w-4 mr-2" />
            高级设置
          </TabsTrigger>
        </TabsList>

        {/* 网站信息 + 页眉页脚配置 */}
        <TabsContent value="site">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Globe className="h-5 w-5" />
                网站基本信息
              </CardTitle>
              <CardDescription>
                配置网站的名称、URL、Logo 等基本信息
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="site-name">网站名称 *</Label>
                  <Controller
                    name="siteName"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} placeholder="EvalShare" />
                    )}
                  />
                  {siteForm.formState.errors.siteName && (
                    <p className="text-sm text-red-500">
                      {siteForm.formState.errors.siteName.message}
                    </p>
                  )}
                </div>
                <div className="space-y-2">
                  <Label htmlFor="site-url">网站 URL *</Label>
                  <Controller
                    name="siteUrl"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} placeholder="https://example.com" />
                    )}
                  />
                  {siteForm.formState.errors.siteUrl && (
                    <p className="text-sm text-red-500">
                      {siteForm.formState.errors.siteUrl.message}
                    </p>
                  )}
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="support-email">支持邮箱 *</Label>
                <Controller
                  name="supportEmail"
                  control={siteForm.control}
                  render={({ field }) => (
                    <Input {...field} placeholder="support@example.com" />
                  )}
                />
                {siteForm.formState.errors.supportEmail && (
                  <p className="text-sm text-red-500">
                    {siteForm.formState.errors.supportEmail.message}
                  </p>
                )}
                <p className="text-sm text-muted-foreground">
                  用于接收用户反馈和系统通知
                </p>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="support-phone">支持电话</Label>
                  <Controller
                    name="supportPhone"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="+1 (555) 123-4567" />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    展示在联系我们等页面的联系电话
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-address">联系地址</Label>
                  <Controller
                    name="supportAddress"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="San Francisco, CA" />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    展示在联系我们等页面的联系地址
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="support-phone-en">英文支持电话</Label>
                  <Controller
                    name="supportPhoneEn"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="+1 (555) 123-4567" />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    用于英文站点展示的联系电话（留空则使用中文配置）
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="support-address-en">英文联系地址</Label>
                  <Controller
                    name="supportAddressEn"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="San Francisco, CA" />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    用于英文站点展示的联系地址（留空则使用中文配置）
                  </p>
                </div>
              </div>

              <Separator />

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="logo">Logo URL</Label>
                  <Controller
                    name="logo"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="https://..." />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    建议尺寸 200x60px
                  </p>
                </div>
                <div className="space-y-2">
                  <Label htmlFor="favicon">Favicon URL</Label>
                  <Controller
                    name="favicon"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="https://..." />
                    )}
                  />
                  <p className="text-sm text-muted-foreground">
                    建议尺寸 32x32px 或 64x64px
                  </p>
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="icp">ICP 备案号</Label>
                  <Controller
                    name="icp"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="京ICP备XXXXXXXX号" />
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="copyright">版权信息</Label>
                  <Controller
                    name="copyright"
                    control={siteForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="© 2024 Company Name" />
                    )}
                  />
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div>
                  <h3 className="text-base font-semibold">页眉风格预设</h3>
                  <p className="text-sm text-muted-foreground">
                    一键切换不同的导航布局和按钮样式
                  </p>
                </div>
                <div className="grid grid-cols-3 gap-3">
                  <button
                    type="button"
                    onClick={() => applyHeaderPreset('classic')}
                    className={`flex flex-col items-start gap-1 rounded-lg border px-3 py-2 text-left transition-colors ${
                      headerPreset === 'classic'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <span className="text-xs font-medium">经典布局</span>
                    <span className="text-[11px] text-muted-foreground">
                      Logo 在左侧，导航和按钮在右侧，实心主按钮
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyHeaderPreset('centered')}
                    className={`flex flex-col items-start gap-1 rounded-lg border px-3 py-2 text-left transition-colors ${
                      headerPreset === 'centered'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <span className="text-xs font-medium">居中导航</span>
                    <span className="text-[11px] text-muted-foreground">
                      导航在中间居中展示，按钮为描边样式
                    </span>
                  </button>
                  <button
                    type="button"
                    onClick={() => applyHeaderPreset('split')}
                    className={`flex flex-col items-start gap-1 rounded-lg border px-3 py-2 text-left transition-colors ${
                      headerPreset === 'split'
                        ? 'border-primary bg-primary/5'
                        : 'border-border hover:border-primary/50'
                    }`}
                  >
                    <span className="text-xs font-medium">极简布局</span>
                    <span className="text-[11px] text-muted-foreground">
                      隐藏登录入口，仅保留轻量 CTA 按钮
                    </span>
                  </button>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="flex items-center justify-between mb-2">
                <div className="space-y-1">
                  <p className="text-sm font-medium">导航语言</p>
                  <p className="text-xs text-muted-foreground">
                    这里控制下方「页眉导航 / 页脚链接」编辑的是中文站点还是英文 /en 站点
                  </p>
                </div>
                <div className="flex gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={navLanguage === 'zh' ? 'default' : 'outline'}
                    onClick={() => setNavLanguage('zh')}
                  >
                    中文导航
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant={navLanguage === 'en' ? 'default' : 'outline'}
                    onClick={() => setNavLanguage('en')}
                  >
                    英文导航
                    <span className="ml-2 text-[11px] text-muted-foreground">
                      对应 /en 开头页面
                    </span>
                  </Button>
                </div>
              </div>

              <Separator className="my-4" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold">
                      {navLanguage === 'zh' ? '页眉导航（中文）' : '页眉导航（英文 Header）'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      通过拖拽调整菜单顺序，勾选控制是否在导航中显示；
                      当选择英文导航时，这里会影响英文页面顶部菜单（Home / ATS Check 等）
                    </p>
                  </div>
                </div>
                <div className="border rounded-lg divide-y">
                  {headerNavItems.map((item, index) => (
                    <div
                      key={getNavKey(item)}
                      className="flex items-center gap-3 px-4 py-3 bg-background"
                      draggable
                      onDragStart={() => setDragHeaderIndex(index)}
                      onDragOver={event => {
                        event.preventDefault();
                      }}
                      onDrop={() => handleHeaderDrop(index)}
                    >
                      <button
                        type="button"
                        className="cursor-move text-muted-foreground hover:text-foreground"
                        aria-label="拖拽排序"
                      >
                        <GripVertical className="h-4 w-4" />
                      </button>
                      <Switch
                        checked={item.enabled !== false}
                        onCheckedChange={checked => handleToggleNavItem(getNavKey(item), checked)}
                        className="data-[state=checked]:bg-primary"
                      />
                      <span className="text-sm text-foreground flex-1">{item.name}</span>
                      <span className="text-xs text-muted-foreground">{item.href}</span>
                    </div>
                  ))}
                </div>
                <div className="mt-4 grid grid-cols-[1.5fr,2fr,auto] gap-3 items-end">
                  <div className="space-y-1">
                    <Label>新菜单名称</Label>
                    <Input
                      value={newHeaderName}
                      onChange={event => setNewHeaderName(event.target.value)}
                      placeholder="例如：博客"
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>链接路径</Label>
                    <Input
                      value={newHeaderHref}
                      onChange={event => setNewHeaderHref(event.target.value)}
                      placeholder="/blog"
                    />
                  </div>
                  <Button
                    type="button"
                    variant="outline"
                    onClick={handleAddHeaderNavItem}
                    disabled={!newHeaderName.trim() || !newHeaderHref.trim()}
                  >
                    添加到页眉
                  </Button>
                </div>
              </div>

              <Separator className="my-6" />

              <div className="space-y-4">
                <div className="flex items-center justify-between">
                  <div>
                    <h3 className="text-base font-semibold">
                      {navLanguage === 'zh' ? '页脚链接（中文）' : '页脚链接（英文 Footer）'}
                    </h3>
                    <p className="text-sm text-muted-foreground">
                      调整各栏目及其链接顺序，勾选控制是否在页脚中显示；
                      当选择英文导航时，这里会影响英文页面底部 Footer 链接
                    </p>
                  </div>
                </div>
                <div className="border rounded-lg">
                  <div className="grid grid-cols-2 gap-0 border-b bg-muted/40">
                    {footerColumnsSorted.map((col, index) => (
                      <div
                        key={getColumnKey(col)}
                        className="flex items-center gap-2 px-4 py-2 border-r last:border-r-0"
                      >
                        <Switch
                          checked={col.enabled !== false}
                          onCheckedChange={checked => handleToggleFooterColumn(index, checked)}
                        />
                        <span className="text-xs font-medium text-muted-foreground">
                          {col.title}
                        </span>
                      </div>
                    ))}
                  </div>
                  <div className="max-h-64 overflow-auto">
                    <div className="divide-y">
                      {footerColumnsSorted.map((col, colIndex) => {
                        const linksSorted = [...col.links].sort((a, b) => {
                          const ao = typeof a.order === 'number' ? a.order : 0;
                          const bo = typeof b.order === 'number' ? b.order : 0;
                          return ao - bo;
                        });
                        return linksSorted.map((link, linkIndex) => (
                          <div
                            key={`${getColumnKey(col)}-${getLinkKey(link)}`}
                            className="flex items-center gap-3 px-4 py-2 bg-background"
                            draggable
                            onDragStart={() =>
                              setDragFooterLink({ columnIndex: colIndex, linkIndex })
                            }
                            onDragOver={event => {
                              event.preventDefault();
                            }}
                            onDrop={() => handleFooterLinkDrop(colIndex, linkIndex)}
                          >
                            <button
                              type="button"
                              className="cursor-move text-muted-foreground hover:text-foreground"
                              aria-label="拖拽排序"
                            >
                              <GripVertical className="h-4 w-4" />
                            </button>
                            <Switch
                              checked={link.enabled !== false}
                              onCheckedChange={checked =>
                                handleToggleFooterLink(colIndex, linkIndex, checked)
                              }
                            />
                            <span className="text-xs text-foreground flex-1">{link.name}</span>
                            <span className="text-[10px] text-muted-foreground">{link.href}</span>
                          </div>
                        ));
                      })}
                    </div>
                  </div>
                  <div className="mt-4 grid grid-cols-[1.5fr,2fr,1.5fr,auto] gap-3 items-end px-4 pb-4">
                    <div className="space-y-1">
                      <Label>新页脚链接名称</Label>
                      <Input
                        value={newFooterName}
                        onChange={event => setNewFooterName(event.target.value)}
                        placeholder="例如：社区"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>链接路径</Label>
                      <Input
                        value={newFooterHref}
                        onChange={event => setNewFooterHref(event.target.value)}
                        placeholder="/community"
                      />
                    </div>
                    <div className="space-y-1">
                      <Label>所属栏目</Label>
                      <Select
                        value={
                          newFooterColumnKey ||
                          (footerColumnsSorted.length ? getColumnKey(footerColumnsSorted[0]) : '')
                        }
                        onValueChange={value => setNewFooterColumnKey(value)}
                      >
                        <SelectTrigger>
                          <SelectValue placeholder="选择栏目" />
                        </SelectTrigger>
                        <SelectContent>
                          {footerColumnsSorted.map(col => (
                            <SelectItem key={getColumnKey(col)} value={getColumnKey(col)}>
                              {col.title}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <Button
                      type="button"
                      variant="outline"
                      onClick={handleAddFooterLink}
                      disabled={
                        !newFooterName.trim() ||
                        !newFooterHref.trim() ||
                        (!newFooterColumnKey && !footerColumnsSorted.length)
                      }
                    >
                      添加到页脚
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                静态页面菜单
              </CardTitle>
              <CardDescription>
                为隐私政策、退款政策等静态页面配置是否在页眉 / 页脚显示
              </CardDescription>
            </CardHeader>
            <CardContent>
              <p className="mb-3 text-xs text-muted-foreground">
                该区域仅用于配置中文站点的静态内容页。英文页面（/en 前缀）请先在上方切换到英文导航，然后通过「页眉导航 /
                页脚链接」添加或管理对应英文链接。
              </p>
              <div className="border rounded-lg overflow-hidden">
                <div className="grid grid-cols-4 gap-0 bg-muted/40 px-4 py-2 text-xs font-medium text-muted-foreground">
                  <div>页面名称</div>
                  <div>路径</div>
                  <div className="text-center">页眉显示</div>
                  <div className="text-center">页脚显示</div>
                </div>
                {navLanguage === 'zh' && (
                  <div className="divide-y">
                    {staticMenuPages.map(page => {
                      const inHeader = headerNavItems.some(
                        item => item.href === page.href && item.enabled !== false,
                      );
                      const inFooter = footerColumnsSorted.some(col =>
                        col.links.some(
                          link => link.href === page.href && link.enabled !== false,
                        ),
                      );
                      return (
                        <div
                          key={page.id}
                          className="grid grid-cols-4 gap-0 px-4 py-2 items-center text-sm"
                        >
                          <div className="truncate">{page.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {page.href}
                          </div>
                          <div className="flex justify-center">
                            <Switch
                              checked={inHeader}
                              onCheckedChange={checked =>
                                handleStaticPageHeaderToggle(
                                  page.id,
                                  page.href,
                                  page.name,
                                  checked,
                                )
                              }
                            />
                          </div>
                          <div className="flex justify-center">
                            <Switch
                              checked={inFooter}
                              onCheckedChange={checked =>
                                handleStaticPageFooterToggle(
                                  page.id,
                                  page.href,
                                  page.name,
                                  page.footerColumnTitle,
                                  checked,
                                )
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
                {navLanguage === 'en' && (
                  <div className="divide-y">
                    {staticMenuPagesEn.map(page => {
                      const inHeader = headerNavItems.some(
                        item => item.href === page.href && item.enabled !== false,
                      );
                      const inFooter = footerColumnsSorted.some(col =>
                        col.links.some(
                          link => link.href === page.href && link.enabled !== false,
                        ),
                      );
                      return (
                        <div
                          key={page.id}
                          className="grid grid-cols-4 gap-0 px-4 py-2 items-center text-sm"
                        >
                          <div className="truncate">{page.name}</div>
                          <div className="text-xs text-muted-foreground truncate">
                            {page.href}
                          </div>
                          <div className="flex justify-center">
                            <Switch
                              checked={inHeader}
                              onCheckedChange={checked =>
                                handleStaticPageHeaderToggle(
                                  page.id,
                                  page.href,
                                  page.name,
                                  checked,
                                )
                              }
                            />
                          </div>
                          <div className="flex justify-center">
                            <Switch
                              checked={inFooter}
                              onCheckedChange={checked =>
                                handleStaticPageFooterToggle(
                                  page.id,
                                  page.href,
                                  page.name,
                                  page.footerColumnTitle,
                                  checked,
                                )
                              }
                            />
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
              <p className="mt-3 text-xs text-muted-foreground">
                这里只管理目前未在页眉 / 页脚出现的静态内容页。对于产品类导航，请在上方「页眉导航 /
                页脚链接」中调整。
              </p>
            </CardContent>
          </Card>

          {/* SEO 设置 */}
          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="h-5 w-5" />
                SEO 设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="site-title">网站标题</Label>
                <Controller
                  name="siteTitle"
                  control={systemForm.control}
                  render={({ field }) => (
                    <Input {...field} value={field.value || ''} placeholder="不超过60个字符" />
                  )}
                />
                <p className="text-sm text-muted-foreground">
                  显示在浏览器标签页和搜索引擎结果中
                </p>
              </div>
              <div className="space-y-2">
                <Label htmlFor="site-description">网站描述</Label>
                <Controller
                  name="siteDescription"
                  control={systemForm.control}
                  render={({ field }) => (
                    <Input {...field} value={field.value || ''} placeholder="不超过160个字符" />
                  )}
                />
              </div>
              <div className="flex items-center gap-6 pt-2">
                <div className="flex items-center gap-2">
                  <Controller
                    name="enableSitemap"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                  <Label>生成 Sitemap</Label>
                </div>
                <div className="flex items-center gap-2">
                  <Controller
                    name="enableRobots"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Switch checked={field.value} onCheckedChange={field.onChange} />
                    )}
                  />
                  <Label>生成 Robots.txt</Label>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* SEO 设置 - 中英文独立配置 */}
          <SEOSettings form={systemForm} />
        </TabsContent>

        {/* 功能开关 */}
        <TabsContent value="features">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Settings className="h-5 w-5" />
                功能开关配置
              </CardTitle>
              <CardDescription>
                控制系统级功能的启用/禁用状态
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <h4 className="font-semibold text-sm text-muted-foreground">前端页面功能</h4>
                
                {/* 聊天机器人开关 */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <MessageSquare className="h-4 w-4 text-brand-orange" />
                      <p className="font-medium">AI 聊天机器人</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      在页面右下角显示 AI 聊天机器人浮窗
                    </p>
                  </div>
                  <Controller
                    name="enableChatbot"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>

                <Separator />

                {/* 分析追踪开关 */}
                <div className="flex items-center justify-between p-4 border rounded-lg">
                  <div className="space-y-0.5">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="h-4 w-4 text-brand-orange" />
                      <p className="font-medium">网站分析</p>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      启用 Google Analytics 等网站分析工具
                    </p>
                  </div>
                  <Controller
                    name="enableAnalytics"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 邮件服务 */}
        <TabsContent value="email">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Mail className="h-5 w-5" />
                  <div>
                    <CardTitle>SMTP 邮件服务</CardTitle>
                    <CardDescription>
                      配置 SMTP 服务器，用于发送邮件通知和验证码
                    </CardDescription>
                  </div>
                </div>
                <Dialog>
                  <DialogTrigger asChild>
                    <Button variant="ghost" size="sm" className="gap-2">
                      <HelpCircle className="h-4 w-4" />
                      配置指南
                    </Button>
                  </DialogTrigger>
                  <DialogContent className="max-w-4xl max-h-[80vh]">
                    <DialogHeader>
                      <DialogTitle className="flex items-center gap-2">
                        <HelpCircle className="h-5 w-5" />
                        SMTP 邮件服务配置指南
                      </DialogTitle>
                    </DialogHeader>
                    <ScrollArea className="max-h-[60vh] pr-4">
                      <EmailGuideContent />
                    </ScrollArea>
                  </DialogContent>
                </Dialog>
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtp-host">SMTP 服务器</Label>
                  <Controller
                    name="smtpHost"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} placeholder="smtp.example.com" />
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-port">端口</Label>
                  <Controller
                    name="smtpPort"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Input 
                        type="number" 
                        {...field} 
                        value={field.value || ''} 
                        placeholder="587"
                        onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                      />
                    )}
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label htmlFor="smtp-user">用户名</Label>
                  <Controller
                    name="smtpUser"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Input {...field} value={field.value || ''} />
                    )}
                  />
                </div>
                <div className="space-y-2">
                  <Label htmlFor="smtp-pass">密码</Label>
                  <Controller
                    name="smtpPass"
                    control={systemForm.control}
                    render={({ field }) => (
                      <Input type="password" {...field} value={field.value || ''} />
                    )}
                  />
                </div>
              </div>

              <div className="flex items-center gap-2">
                <Controller
                  name="smtpSecure"
                  control={systemForm.control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
                <Label>使用 SSL/TLS 加密连接</Label>
              </div>

              <div className="flex gap-2">
                <Button 
                  type="button" 
                  variant="outline" 
                  onClick={handleSendTestEmail}
                  disabled={sendingEmail}
                >
                  {sendingEmail ? (
                    <>
                      <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                      发送中...
                    </>
                  ) : (
                    <>
                      <Mail className="h-4 w-4 mr-2" />
                      发送测试邮件
                    </>
                  )}
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 安全设置 */}
        <TabsContent value="security">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Shield className="h-5 w-5" />
                安全设置
              </CardTitle>
              <CardDescription>
                配置用户注册、登录和会话安全策略
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">允许新用户注册</Label>
                  <p className="text-sm text-muted-foreground">
                    关闭后，新用户将无法自行注册
                  </p>
                </div>
                <Controller
                  name="enableRegistration"
                  control={systemForm.control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <Label className="font-medium">要求邮箱验证</Label>
                  <p className="text-sm text-muted-foreground">
                    新用户注册后需要验证邮箱才能使用
                  </p>
                </div>
                <Controller
                  name="requireEmailVerification"
                  control={systemForm.control}
                  render={({ field }) => (
                    <Switch checked={field.value} onCheckedChange={field.onChange} />
                  )}
                />
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <Label>最大登录尝试次数</Label>
                  <Controller
                    name="maxLoginAttempts"
                    control={systemForm.control}
                    render={({ field }) => (
                      <div className="flex items-center gap-4 mt-2">
                        <Slider
                          value={[field.value || 5]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={1}
                          max={10}
                          step={1}
                          className="flex-1"
                        />
                        <span className="w-12 text-center font-medium">{field.value}</span>
                      </div>
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    超过此次数将暂时锁定账户
                  </p>
                </div>
              </div>

              <Separator />

              <div className="space-y-4">
                <div>
                  <Label>会话超时时间（分钟）</Label>
                  <Controller
                    name="sessionTimeout"
                    control={systemForm.control}
                    render={({ field }) => (
                      <div className="flex items-center gap-4 mt-2">
                        <Slider
                          value={[field.value || 60]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={5}
                          max={1440}
                          step={5}
                          className="flex-1"
                        />
                        <span className="w-16 text-center font-medium">{field.value}m</span>
                      </div>
                    )}
                  />
                  <p className="text-sm text-muted-foreground mt-1">
                    用户无操作超过此时间将自动退出登录
                  </p>
                </div>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* 高级设置 */}
        <TabsContent value="advanced">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                文件上传设置
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="space-y-4">
                <div>
                  <Label>最大文件大小（MB）</Label>
                  <Controller
                    name="maxFileSize"
                    control={systemForm.control}
                    render={({ field }) => (
                      <div className="flex items-center gap-4 mt-2">
                        <Slider
                          value={[field.value || 10]}
                          onValueChange={(value) => field.onChange(value[0])}
                          min={1}
                          max={100}
                          step={1}
                          className="flex-1"
                        />
                        <span className="w-16 text-center font-medium">{field.value}MB</span>
                      </div>
                    )}
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>允许的文件类型</Label>
                <div className="flex flex-wrap gap-2">
                  {['.jpg', '.jpeg', '.png', '.gif', '.pdf', '.doc', '.docx', '.xls', '.xlsx', '.ppt', '.pptx'].map((type) => (
                    <Badge 
                      key={type} 
                      variant={defaultSystemSettings.allowedFileTypes.includes(type) ? 'default' : 'outline'}
                      className="cursor-pointer"
                    >
                      {type}
                    </Badge>
                  ))}
                </div>
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6">
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Server className="h-5 w-5" />
                系统架构与版本
              </CardTitle>
              <CardDescription>
                查看并管理当前前后端技术架构、版本号和变更记录
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>当前版本号</Label>
                  <div className="h-10 px-3 flex items-center rounded-md border bg-muted text-sm">
                    {systemMeta?.version || 'v2.0.0'}
                  </div>
                </div>
                <div className="space-y-2">
                  <Label>最后更新时间</Label>
                  <Input
                    value={
                      systemMeta
                        ? new Date(systemMeta.lastUpdated).toLocaleString()
                        : '尚未记录'
                    }
                    readOnly
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>前端技术栈</Label>
                  <Input
                    value={systemMeta?.frontendStack || 'React 18 + TypeScript + Vite'}
                    onChange={(e) =>
                      setSystemMeta(prev => prev ? { ...prev, frontendStack: e.target.value } : {
                        version: 'v2.0.0',
                        frontendStack: e.target.value,
                        backendStack: 'Node.js 20 + Express + PostgreSQL',
                        nodeVersion: '',
                        database: '',
                        lastUpdated: new Date().toISOString(),
                        changelog: [],
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>后端技术栈</Label>
                  <Input
                    value={systemMeta?.backendStack || 'Node.js 20 + Express + PostgreSQL'}
                    onChange={(e) =>
                      setSystemMeta(prev => prev ? { ...prev, backendStack: e.target.value } : {
                        version: 'v2.0.0',
                        frontendStack: 'React 18 + TypeScript + Vite',
                        backendStack: e.target.value,
                        nodeVersion: '',
                        database: '',
                        lastUpdated: new Date().toISOString(),
                        changelog: [],
                      })
                    }
                  />
                </div>
              </div>

              <div className="grid grid-cols-2 gap-4">
                <div className="space-y-2">
                  <Label>运行 Node.js 版本</Label>
                  <Input
                    value={systemMeta?.nodeVersion || 'v20.11.0'}
                    onChange={(e) =>
                      setSystemMeta(prev => prev ? { ...prev, nodeVersion: e.target.value } : {
                        version: 'v2.0.0',
                        frontendStack: 'React 18 + TypeScript + Vite',
                        backendStack: 'Node.js 20 + Express + PostgreSQL',
                        nodeVersion: e.target.value,
                        database: '',
                        lastUpdated: new Date().toISOString(),
                        changelog: [],
                      })
                    }
                  />
                </div>
                <div className="space-y-2">
                  <Label>数据库</Label>
                  <Input
                    value={systemMeta?.database || 'PostgreSQL 16'}
                    onChange={(e) =>
                      setSystemMeta(prev => prev ? { ...prev, database: e.target.value } : {
                        version: 'v2.0.0',
                        frontendStack: 'React 18 + TypeScript + Vite',
                        backendStack: 'Node.js 20 + Express + PostgreSQL',
                        nodeVersion: '',
                        database: e.target.value,
                        lastUpdated: new Date().toISOString(),
                        changelog: [],
                      })
                    }
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label>本次修改说明</Label>
                <Input
                  placeholder="例如：调整首页导航、升级后端依赖等"
                  value={versionNote}
                  onChange={(e) => setVersionNote(e.target.value)}
                />
              </div>

              <div className="flex justify-between items-center">
                <div className="text-sm text-muted-foreground">
                  {loadingSystemMeta ? '正在加载系统信息...' : '每次保存都会记录一条变更历史'}
                </div>
                <Button
                  type="button"
                  onClick={handleSaveSystemMeta}
                  disabled={savingSystemMeta || !systemMeta}
                >
                  {savingSystemMeta ? '保存中...' : '保存架构与版本信息'}
                </Button>
              </div>

              <Separator />

              <div className="space-y-2">
                <Label>最近变更记录</Label>
                {systemMeta?.changelog && systemMeta.changelog.length > 0 ? (
                  <div className="space-y-2 max-h-48 overflow-auto">
                    {systemMeta.changelog.slice(0, 10).map((item) => (
                      <div
                        key={item.id}
                        className="flex items-start justify-between rounded-md border p-2 text-xs"
                      >
                        <div className="space-y-1">
                          <div className="font-medium">
                            版本 {item.version}
                          </div>
                          <div className="text-muted-foreground">
                            {item.summary}
                          </div>
                        </div>
                        <div className="ml-4 text-muted-foreground">
                          {new Date(item.date).toLocaleString()}
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-sm text-muted-foreground">
                    暂无变更记录，保存后将在此显示历史。
                  </p>
                )}
              </div>
            </CardContent>
          </Card>

          <Card className="mt-6 border-red-200">
            <CardHeader>
              <CardTitle className="flex items-center gap-2 text-red-600">
                <Database className="h-5 w-5" />
                危险区域
              </CardTitle>
              <CardDescription>
                以下操作可能会影响系统正常运行，请谨慎操作
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium">清空所有缓存</p>
                  <p className="text-sm text-muted-foreground">
                    清除系统缓存，可能导致短暂性能下降
                  </p>
                </div>
                <Button variant="outline" onClick={() => toast.success('缓存已清空')}>
                  清空缓存
                </Button>
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div>
                  <p className="font-medium text-red-600">重置系统设置</p>
                  <p className="text-sm text-muted-foreground">
                    将所有设置恢复为默认值，此操作不可撤销
                  </p>
                </div>
                <Button 
                  variant="destructive" 
                  onClick={() => {
                    if (confirm('确定要重置所有设置吗？此操作不可撤销。')) {
                      toast.success('设置已重置');
                    }
                  }}
                >
                  重置设置
                </Button>
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/**
 * 邮件配置指南内容组件
 */
function EmailGuideContent() {
  return (
    <div className="space-y-6 text-sm">
      {/* 快速开始 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          快速开始
        </h3>
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-900 mb-2">
            💡 <strong>推荐邮件服务商：</strong>选择稳定可靠的 SMTP 服务商
          </p>
          <div className="grid grid-cols-2 gap-3">
            <a
              href="https://sendgrid.com"
              target="_blank"
              rel="noreferrer"
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-blue-600" />
                <span className="font-medium">SendGrid</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                全球知名邮件发送服务
              </p>
            </a>
            <a
              href="https://www.mailgun.com"
              target="_blank"
              rel="noreferrer"
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-blue-600" />
                <span className="font-medium">Mailgun</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                开发者友好的邮件 API
              </p>
            </a>
            <a
              href="https://aws.amazon.com/ses"
              target="_blank"
              rel="noreferrer"
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-blue-600" />
                <span className="font-medium">Amazon SES</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                AWS 经济实惠的邮件服务
              </p>
            </a>
            <a
              href="https://console.cloud.google.com"
              target="_blank"
              rel="noreferrer"
              className="p-3 bg-white border border-blue-200 rounded-lg hover:border-blue-400 transition-colors"
            >
              <div className="flex items-center gap-2">
                <ExternalLink className="h-4 w-4 text-blue-600" />
                <span className="font-medium">Gmail SMTP</span>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                免费但有限制
              </p>
            </a>
          </div>
        </div>
      </section>

      <Separator />

      {/* 通用配置步骤 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Settings className="h-4 w-4 text-blue-600" />
          通用配置步骤
        </h3>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">1</span>
            <div>
              <p className="font-medium">选择邮件服务商并注册账户</p>
              <p className="text-xs text-muted-foreground mt-1">
                点击上方推荐的服务商链接，注册账户并完成验证
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">2</span>
            <div>
              <p className="font-medium">获取 SMTP 服务器地址</p>
              <p className="text-xs text-muted-foreground mt-1">
                在服务提供商的控制台找到 SMTP 服务器地址，如 <code className="bg-muted px-1 rounded">smtp.sendgrid.net</code>
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">3</span>
            <div>
              <p className="font-medium">配置端口号</p>
              <div className="mt-2 p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-2">常用端口：</p>
                <ul className="space-y-1 text-xs">
                  <li><strong>587</strong> - TLS 加密（推荐）</li>
                  <li><strong>465</strong> - SSL 加密</li>
                  <li><strong>25</strong> - 不加密（不推荐）</li>
                </ul>
              </div>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">4</span>
            <div>
              <p className="font-medium">获取用户名和密码</p>
              <p className="text-xs text-muted-foreground mt-1">
                在服务商控制台创建 API Key 或 SMTP 凭证
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">5</span>
            <div>
              <p className="font-medium">在上方填写配置信息</p>
              <p className="text-xs text-muted-foreground mt-1">
                填写 SMTP 服务器、端口、用户名、密码，并勾选 SSL/TLS
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">6</span>
            <div>
              <p className="font-medium">发送测试邮件</p>
              <p className="text-xs text-muted-foreground mt-1">
                点击"发送测试邮件"按钮验证配置是否正确
              </p>
            </div>
          </li>
        </ol>
      </section>

      <Separator />

      {/* 主流服务商详细配置 */}
      <section>
        <h3 className="text-lg font-semibold mb-3">📧 主流服务商详细配置</h3>
        
        <div className="space-y-4">
          {/* SendGrid */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="text-lg">🔵</span>
                SendGrid
              </h4>
              <Button variant="outline" size="sm" asChild>
                <a href="https://app.sendgrid.com/settings/api_keys" target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3 w-3 mr-2" />
                  打开控制台
                </a>
              </Button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-muted-foreground">SMTP 服务器：</p>
                  <code className="bg-muted px-2 py-1 rounded block">smtp.sendgrid.net</code>
                </div>
                <div>
                  <p className="text-muted-foreground">端口：</p>
                  <code className="bg-muted px-2 py-1 rounded block">587</code>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">配置步骤：</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>登录 SendGrid 控制台</li>
                  <li>Settings → API Keys → Create API Key</li>
                  <li>选择 "Full Access" 权限</li>
                  <li>复制 API Key 作为 SMTP 密码</li>
                  <li>用户名填写 <code className="bg-muted px-1 rounded">apikey</code></li>
                </ol>
              </div>
            </div>
          </div>

          {/* Mailgun */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="text-lg">🟠</span>
                Mailgun
              </h4>
              <Button variant="outline" size="sm" asChild>
                <a href="https://app.mailgun.com/mg/sending/domains" target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3 w-3 mr-2" />
                  打开控制台
                </a>
              </Button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-muted-foreground">SMTP 服务器：</p>
                  <code className="bg-muted px-2 py-1 rounded block">smtp.mailgun.org</code>
                </div>
                <div>
                  <p className="text-muted-foreground">端口：</p>
                  <code className="bg-muted px-2 py-1 rounded block">587</code>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">配置步骤：</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>登录 Mailgun 控制台</li>
                  <li>Domains → 选择你的域名</li>
                  <li>SMTP Credentials → 创建用户名和密码</li>
                  <li>使用创建的用户名和密码</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Amazon SES */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="text-lg">🟡</span>
                Amazon SES
              </h4>
              <Button variant="outline" size="sm" asChild>
                <a href="https://console.aws.amazon.com/ses" target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3 w-3 mr-2" />
                  打开控制台
                </a>
              </Button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-muted-foreground">SMTP 服务器：</p>
                  <code className="bg-muted px-2 py-1 rounded block">email-smtp.[region].amazonaws.com</code>
                </div>
                <div>
                  <p className="text-muted-foreground">端口：</p>
                  <code className="bg-muted px-2 py-1 rounded block">587</code>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">配置步骤：</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>登录 AWS 控制台 → SES</li>
                  <li>SMTP Settings → Create My SMTP Credentials</li>
                  <li>创建 IAM 用户并下载凭证</li>
                  <li>使用下载的 SMTP 用户名和密码</li>
                </ol>
              </div>
            </div>
          </div>

          {/* Gmail */}
          <div className="p-4 border rounded-lg">
            <div className="flex items-center justify-between mb-2">
              <h4 className="font-semibold flex items-center gap-2">
                <span className="text-lg">🔴</span>
                Gmail SMTP
              </h4>
              <Button variant="outline" size="sm" asChild>
                <a href="https://myaccount.google.com/apppasswords" target="_blank" rel="noreferrer">
                  <ExternalLink className="h-3 w-3 mr-2" />
                  打开设置
                </a>
              </Button>
            </div>
            <div className="space-y-2 text-xs">
              <div className="grid grid-cols-2 gap-2">
                <div>
                  <p className="text-muted-foreground">SMTP 服务器：</p>
                  <code className="bg-muted px-2 py-1 rounded block">smtp.gmail.com</code>
                </div>
                <div>
                  <p className="text-muted-foreground">端口：</p>
                  <code className="bg-muted px-2 py-1 rounded block">587</code>
                </div>
              </div>
              <div>
                <p className="text-muted-foreground mb-1">配置步骤：</p>
                <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
                  <li>启用 Gmail 两步验证</li>
                  <li>访问 App Passwords 页面</li>
                  <li>创建应用专用密码</li>
                  <li>使用 Gmail 地址作为用户名，应用密码作为密码</li>
                  <li className="text-amber-600">⚠️ 注意：不适合生产环境，有发送限制</li>
                </ol>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Separator />

      {/* 常见问题 */}
      <section>
        <h3 className="text-lg font-semibold mb-3">❓ 常见问题</h3>
        <div className="space-y-4">
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 发送测试邮件失败怎么办？</p>
            <p className="text-xs text-muted-foreground">
              A: 检查 SMTP 服务器地址、端口、用户名和密码是否正确。确保防火墙允许出站连接到 SMTP 端口。
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 应该使用哪个端口？</p>
            <p className="text-xs text-muted-foreground">
              A: 推荐使用 587 端口（TLS 加密）。如果服务商不支持，可以尝试 465 端口（SSL 加密）。
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 什么是 API Key？</p>
            <p className="text-xs text-muted-foreground">
              A: API Key 是服务商提供的认证凭证，相当于 SMTP 密码。请妥善保管，不要泄露。
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 每天可以发送多少邮件？</p>
            <p className="text-xs text-muted-foreground">
              A: 不同服务商有不同的限制。SendGrid 免费版每天 100 封，付费版更高。生产环境建议使用付费服务。
            </p>
          </div>
        </div>
      </section>

      <Separator />

      {/* 安全提示 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <Shield className="h-4 w-4 text-amber-600" />
          安全提示
        </h3>
        <div className="p-4 bg-amber-50 border border-amber-200 rounded-lg">
          <ul className="space-y-2 text-amber-900 text-xs">
            <li>🔒 <strong>使用加密连接：</strong>勾选"使用 SSL/TLS 加密连接"以保护凭证安全</li>
            <li>🔑 <strong>保管好凭证：</strong>不要在代码或公开场合泄露 SMTP 用户名和密码</li>
            <li>🔄 <strong>定期更换密码：</strong>建议定期更换 SMTP 密码以提高安全性</li>
            <li>📊 <strong>监控发送量：</strong>定期检查邮件发送量，防止异常使用</li>
          </ul>
        </div>
      </section>
    </div>
  );
}
