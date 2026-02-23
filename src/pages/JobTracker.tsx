import { useState, useRef, useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import { 
  Plus, Search, Filter, Calendar, 
  Building2, MapPin, DollarSign, CheckCircle2,
  Hourglass, Phone, ExternalLink, XCircle,
  Briefcase, Trash2,
  Edit3, BarChart3, Globe, Linkedin,
  Github, Layers, Bookmark, Star,
  Target, TrendingUp, Bell, PieChart,
  Zap, Shield, ChevronRight, Home,
  FileText, Award, Lightbulb, Download,
  MousePointer, Upload, LineChart,
  ArrowRight, Sparkles, ClipboardCheck,
  LayoutDashboard, List
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from '@/components/ui/dialog';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Card, CardContent } from '@/components/ui/card';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { RequireFeature } from '@/components/RequireFeature';
import { generateHreflangLinks, SEO_PAGES } from '@/lib/seo';

gsap.registerPlugin(ScrollTrigger);

const STORAGE_KEY_JOBS = 'jobTracker.jobs';
const STORAGE_KEY_PLAN = 'jobGoalPlan';
const STORAGE_KEY_REMINDERS = 'jobTracker.reminders';

type PlanSummary = {
  targetRole?: string;
  targetCompanies?: string;
  deadlineMonths?: number;
  dailyHours?: number;
};

type ReminderSettings = {
  followUpDays: number;
  interviewReminderDays: number;
};

function loadPlanSummary(): { hasPlan: boolean; planSummary: PlanSummary | null } {
  if (typeof window === 'undefined') {
    return { hasPlan: false, planSummary: null };
  }
  const raw = localStorage.getItem(STORAGE_KEY_PLAN);
  if (!raw) return { hasPlan: false, planSummary: null };
  try {
    const parsed = JSON.parse(raw) as PlanSummary;
    if (parsed && typeof parsed === 'object') {
      return { hasPlan: true, planSummary: parsed };
    }
    return { hasPlan: false, planSummary: null };
  } catch {
    return { hasPlan: false, planSummary: null };
  }
}

function loadReminderSettings(): ReminderSettings {
  if (typeof window === 'undefined') {
    return { followUpDays: 3, interviewReminderDays: 1 };
  }
  const raw = localStorage.getItem(STORAGE_KEY_REMINDERS);
  if (!raw) {
    return { followUpDays: 3, interviewReminderDays: 1 };
  }
  try {
    const parsed = JSON.parse(raw) as Partial<ReminderSettings>;
    const followUpDays =
      typeof parsed.followUpDays === 'number' && parsed.followUpDays >= 0
        ? parsed.followUpDays
        : 3;
    const interviewReminderDays =
      typeof parsed.interviewReminderDays === 'number' && parsed.interviewReminderDays >= 0
        ? parsed.interviewReminderDays
        : 1;
    return { followUpDays, interviewReminderDays };
  } catch {
    return { followUpDays: 3, interviewReminderDays: 1 };
  }
}

type JobStatus = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected';
type JobSource = 'linkedin' | 'indeed' | 'glassdoor' | 'company' | 'referral' | 'other';

interface JobApplication {
  id: string;
  company: string;
  position: string;
  location: string;
  salary: string;
  status: JobStatus;
  appliedDate: string;
  notes: string;
  logo: string;
  url: string;
  source: JobSource;
  isFavorite: boolean;
  interviewRounds?: number;
  currentRound?: number;
}

const statusOrder: JobStatus[] = ['saved', 'applied', 'screening', 'interview', 'offer', 'rejected'];

function addDaysString(dateStr: string, days: number): string {
  if (!dateStr) {
    return '';
  }
  const date = new Date(dateStr);
  if (Number.isNaN(date.getTime())) {
    return '';
  }
  date.setDate(date.getDate() + days);
  return date.toISOString().split('T')[0];
}

type IconComponent = React.ComponentType<{ className?: string }>;
const statusConfig: Record<JobStatus, { label: string; color: string; bgColor: string; icon: IconComponent }> = {
  saved: { label: '已收藏', color: 'text-gray-600', bgColor: 'bg-gray-100', icon: Bookmark },
  applied: { label: '已申请', color: 'text-blue-600', bgColor: 'bg-blue-100', icon: CheckCircle2 },
  screening: { label: '筛选中', color: 'text-yellow-600', bgColor: 'bg-yellow-100', icon: Hourglass },
  interview: { label: '面试中', color: 'text-purple-600', bgColor: 'bg-purple-100', icon: Phone },
  offer: { label: '已录用', color: 'text-green-600', bgColor: 'bg-green-100', icon: CheckCircle2 },
  rejected: { label: '已拒绝', color: 'text-red-600', bgColor: 'bg-red-100', icon: XCircle },
};

const sourceConfig: Record<JobSource, { label: string; icon: IconComponent; color: string }> = {
  linkedin: { label: 'LinkedIn', icon: Linkedin, color: 'text-blue-600' },
  indeed: { label: 'Indeed', icon: Globe, color: 'text-orange-600' },
  glassdoor: { label: 'Glassdoor', icon: BarChart3, color: 'text-green-600' },
  company: { label: '公司官网', icon: Building2, color: 'text-gray-600' },
  referral: { label: '内推', icon: Star, color: 'text-yellow-600' },
  other: { label: '其他', icon: Layers, color: 'text-gray-500' },
};

const jobPlatforms = [
  { name: 'LinkedIn', url: 'https://linkedin.com/jobs', icon: Linkedin, color: 'bg-blue-600' },
  { name: 'Indeed', url: 'https://indeed.com', icon: Globe, color: 'bg-orange-500' },
  { name: 'Glassdoor', url: 'https://glassdoor.com', icon: BarChart3, color: 'bg-green-500' },
  { name: 'GitHub Jobs', url: 'https://github.com/jobs', icon: Github, color: 'bg-gray-800' },
  { name: 'AngelList', url: 'https://angel.co/jobs', icon: Star, color: 'bg-black' },
  { name: 'Hacker News', url: 'https://news.ycombinator.com/jobs', icon: Layers, color: 'bg-orange-600' },
];

// 投递渠道集成数据
const integratedPlatforms = [
  { name: 'LinkedIn', icon: Linkedin, color: 'bg-[#0A66C2]', description: '全球最大的职业社交网络' },
  { name: 'Indeed', icon: Globe, color: 'bg-[#2557A7]', description: '职位搜索引擎领导者' },
  { name: 'Glassdoor', icon: BarChart3, color: 'bg-[#0CAA41]', description: '公司评价与薪资透明平台' },
  { name: '猎聘', icon: Target, color: 'bg-[#FF6B35]', description: '中高端人才招聘平台' },
  { name: 'Boss直聘', icon: Briefcase, color: 'bg-[#00B38A]', description: '直接与Boss沟通' },
  { name: '脉脉', icon: Layers, color: 'bg-[#4A90D9]', description: '职场社交平台' },
];

// 核心功能数据
const coreFeatures = [
  { 
    icon: Target, 
    title: '状态管理', 
    description: '6种申请状态精准追踪，从收藏到Offer全流程把控',
    color: 'text-blue-600',
    bgColor: 'bg-blue-50'
  },
  { 
    icon: BarChart3, 
    title: '数据分析', 
    description: '实时统计投递转化率，可视化展示求职漏斗',
    color: 'text-purple-600',
    bgColor: 'bg-purple-50'
  },
  { 
    icon: Bell, 
    title: '智能提醒', 
    description: '面试日程自动提醒，重要节点不再错过',
    color: 'text-orange-600',
    bgColor: 'bg-orange-50'
  },
  { 
    icon: Building2, 
    title: '公司管理', 
    description: '统一管理目标公司，跟踪每家企业申请进度',
    color: 'text-green-600',
    bgColor: 'bg-green-50'
  },
  { 
    icon: FileText, 
    title: '笔记记录', 
    description: '记录每次面试反馈，积累经验持续优化',
    color: 'text-pink-600',
    bgColor: 'bg-pink-50'
  },
  { 
    icon: Download, 
    title: '一键导入', 
    description: '支持主流平台职位链接快速导入，省时高效',
    color: 'text-indigo-600',
    bgColor: 'bg-indigo-50'
  },
];

// 使用步骤数据
const quickStartSteps = [
  {
    step: 1,
    title: '添加职位',
    description: '手动输入或粘贴职位链接，一键收藏感兴趣的岗位',
    icon: Plus,
  },
  {
    step: 2,
    title: '更新状态',
    description: '随着求职进展，随时更新申请状态，保持信息同步',
    icon: Edit3,
  },
  {
    step: 3,
    title: '分析优化',
    description: '查看数据报表，分析转化率，针对性优化求职策略',
    icon: LineChart,
  },
];

// 功能联动数据
const relatedFeatures = [
  {
    title: 'ATS检测',
    description: '检测简历是否通过ATS筛选，提升初筛通过率',
    icon: Shield,
    link: '/ats-checker',
    color: 'bg-emerald-500',
  },
  {
    title: '简历编辑器',
    description: 'AI驱动的简历编辑器，智能优化简历内容',
    icon: FileText,
    link: '/resume-editor',
    color: 'bg-blue-500',
  },
  {
    title: '求职路线图',
    description: '制定系统化求职计划，科学管理求职时间线',
    icon: MapPin,
    link: '/job-goal-planner',
    color: 'bg-purple-500',
  },
];

const initialJobs: JobApplication[] = [
  {
    id: '1',
    company: 'Google',
    position: 'Senior Software Engineer',
    location: 'Mountain View, CA',
    salary: '$180k - $250k',
    status: 'interview',
    appliedDate: '2024-01-15',
    notes: '完成第二轮技术面试，等待onsite安排。面试官很友好，题目难度适中。',
    logo: 'G',
    url: 'https://careers.google.com',
    source: 'linkedin',
    isFavorite: true,
    interviewRounds: 5,
    currentRound: 2,
  },
  {
    id: '2',
    company: 'Meta',
    position: 'Product Manager',
    location: 'Menlo Park, CA',
    salary: '$160k - $220k',
    status: 'screening',
    appliedDate: '2024-01-18',
    notes: 'HR电话筛选已安排，下周二上午10点',
    logo: 'M',
    url: 'https://meta.com/careers',
    source: 'referral',
    isFavorite: false,
  },
  {
    id: '3',
    company: 'Amazon',
    position: 'Data Scientist',
    location: 'Seattle, WA',
    salary: '$150k - $200k',
    status: 'applied',
    appliedDate: '2024-01-20',
    notes: '',
    logo: 'A',
    url: 'https://amazon.jobs',
    source: 'company',
    isFavorite: false,
  },
  {
    id: '4',
    company: 'Microsoft',
    position: 'UX Designer',
    location: 'Redmond, WA',
    salary: '$140k - $180k',
    status: 'offer',
    appliedDate: '2024-01-10',
    notes: '收到offer，总包$175k，正在考虑中。需要回复截止日期是下周。',
    logo: 'MS',
    url: 'https://careers.microsoft.com',
    source: 'linkedin',
    isFavorite: true,
  },
  {
    id: '5',
    company: 'OpenAI',
    position: 'ML Engineer',
    location: 'San Francisco, CA',
    salary: '$200k - $300k',
    status: 'saved',
    appliedDate: '',
    notes: '非常感兴趣的职位，准备优化简历后申请',
    logo: 'O',
    url: 'https://openai.com/careers',
    source: 'other',
    isFavorite: true,
  },
];

export default function JobTracker() {
  const [jobs, setJobs] = useState<JobApplication[]>(() => {
    if (typeof window === 'undefined') return initialJobs;
    const raw = localStorage.getItem(STORAGE_KEY_JOBS);
    if (!raw) return initialJobs;
    try {
      const parsed = JSON.parse(raw) as JobApplication[];
      return Array.isArray(parsed) && parsed.length ? parsed : initialJobs;
    } catch {
      return initialJobs;
    }
  });
  const [searchQuery, setSearchQuery] = useState('');
  const [statusFilter, setStatusFilter] = useState<JobStatus | 'all'>('all');
  const [sourceFilter, setSourceFilter] = useState<JobSource | 'all'>('all');
  const [showOnlyFavorites, setShowOnlyFavorites] = useState(false);
  const [isAddDialogOpen, setIsAddDialogOpen] = useState(false);
  const [editingJob, setEditingJob] = useState<JobApplication | null>(null);
  const [advancedView, setAdvancedView] = useState<'list' | 'kanban' | 'timeline'>('list');
  const [reminderSettings, setReminderSettings] = useState<ReminderSettings>(() =>
    loadReminderSettings(),
  );
  const statsRef = useRef<HTMLDivElement>(null);
  const listRef = useRef<HTMLDivElement>(null);
  const initialPlan = loadPlanSummary();
  const [hasPlan] = useState(initialPlan.hasPlan);
  const [planSummary] = useState<PlanSummary | null>(initialPlan.planSummary);

  // 新模块的refs
  const whyTrackRef = useRef<HTMLDivElement>(null);
  const featuresRef = useRef<HTMLDivElement>(null);
  const platformsRef = useRef<HTMLDivElement>(null);
  const analyticsRef = useRef<HTMLDivElement>(null);
  const guideRef = useRef<HTMLDivElement>(null);
  const relatedRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const ctx = gsap.context(() => {
      // 原有动画
      gsap.fromTo(
        statsRef.current?.querySelectorAll('.stat-card') || [],
        { y: 30, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.6,
          stagger: 0.1,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: statsRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      gsap.fromTo(
        listRef.current,
        { y: 50, opacity: 0 },
        {
          y: 0,
          opacity: 1,
          duration: 0.8,
          ease: 'expo.out',
          scrollTrigger: {
            trigger: listRef.current,
            start: 'top 80%',
            toggleActions: 'play none none none',
          },
        }
      );

      // 新模块动画
      const sections = [
        whyTrackRef.current,
        featuresRef.current,
        platformsRef.current,
        analyticsRef.current,
        guideRef.current,
        relatedRef.current,
      ];

      sections.forEach((section) => {
        if (!section) return;
        gsap.fromTo(
          section.querySelectorAll('.animate-item'),
          { y: 40, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: section,
              start: 'top 80%',
              toggleActions: 'play none none none',
            },
          }
        );
      });
    });

    return () => ctx.revert();
  }, []);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
  }, [jobs]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    localStorage.setItem(STORAGE_KEY_REMINDERS, JSON.stringify(reminderSettings));
  }, [reminderSettings]);

  const filteredJobs = jobs.filter((job) => {
    const matchesSearch =
      job.company.toLowerCase().includes(searchQuery.toLowerCase()) ||
      job.position.toLowerCase().includes(searchQuery.toLowerCase());
    const matchesStatus = statusFilter === 'all' || job.status === statusFilter;
    const matchesSource = sourceFilter === 'all' || job.source === sourceFilter;
    const matchesFavorite = !showOnlyFavorites || job.isFavorite;
    return matchesSearch && matchesStatus && matchesSource && matchesFavorite;
  });

  const stats = {
    total: jobs.length,
    saved: jobs.filter((j) => j.status === 'saved').length,
    active: jobs.filter((j) => ['applied', 'screening', 'interview'].includes(j.status)).length,
    interviews: jobs.filter((j) => j.status === 'interview').length,
    offers: jobs.filter((j) => j.status === 'offer').length,
    rejected: jobs.filter((j) => j.status === 'rejected').length,
  };

  // 计算转化率
  const conversionRate = stats.total > 0 ? Math.round((stats.interviews / stats.total) * 100) : 0;
  const offerRate = stats.interviews > 0 ? Math.round((stats.offers / stats.interviews) * 100) : 0;

  const addJob = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const formData = new FormData(e.currentTarget);
    const newJob: JobApplication = {
      id: Date.now().toString(),
      company: formData.get('company') as string,
      position: formData.get('position') as string,
      location: formData.get('location') as string,
      salary: formData.get('salary') as string,
      status: formData.get('status') as JobStatus,
      appliedDate: formData.get('appliedDate') as string || new Date().toISOString().split('T')[0],
      notes: formData.get('notes') as string,
      logo: (formData.get('company') as string).charAt(0).toUpperCase(),
      url: formData.get('url') as string,
      source: formData.get('source') as JobSource,
      isFavorite: false,
    };
    setJobs([newJob, ...jobs]);
    setIsAddDialogOpen(false);
  };

  const updateJob = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!editingJob) return;
    const formData = new FormData(e.currentTarget);
    const updatedJob: JobApplication = {
      ...editingJob,
      company: formData.get('company') as string,
      position: formData.get('position') as string,
      location: formData.get('location') as string,
      salary: formData.get('salary') as string,
      status: formData.get('status') as JobStatus,
      appliedDate: formData.get('appliedDate') as string,
      notes: formData.get('notes') as string,
      url: formData.get('url') as string,
      source: formData.get('source') as JobSource,
    };
    setJobs(jobs.map(j => j.id === editingJob.id ? updatedJob : j));
    setEditingJob(null);
  };

  const deleteJob = (id: string) => {
    setJobs(jobs.filter(j => j.id !== id));
  };

  const toggleFavorite = (id: string) => {
    setJobs(jobs.map(j => j.id === id ? { ...j, isFavorite: !j.isFavorite } : j));
  };

  const exportToCsv = () => {
    if (typeof window === 'undefined') return;
    if (!filteredJobs.length) return;

    const headers = [
      '公司',
      '职位',
      '地点',
      '薪资范围',
      '状态',
      '申请日期',
      '备注',
      '来源',
      '职位链接',
    ];

    const rows = filteredJobs.map((job) => [
      job.company || '',
      job.position || '',
      job.location || '',
      job.salary || '',
      statusConfig[job.status].label,
      job.appliedDate || '',
      job.notes || '',
      sourceConfig[job.source].label,
      job.url || '',
    ]);

    const escapeCell = (value: string) => {
      const v = value.replace(/"/g, '""');
      return `"${v}"`;
    };

    const csv = [headers, ...rows]
      .map((row) => row.map((cell) => escapeCell(cell)).join(','))
      .join('\n');

    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    const date = new Date().toISOString().split('T')[0];
    a.download = `job-applications-${date}.csv`;
    a.click();
    URL.revokeObjectURL(url);
  };

  // SEO 结构化数据
  const structuredData = {
    "@context": "https://schema.org",
    "@graph": [
      {
        "@type": "SoftwareApplication",
        "name": "EvalShare 投递追踪",
        "applicationCategory": "BusinessApplication",
        "description": "免费求职投递追踪工具，支持面试进度管理、求职数据分析、多平台职位导入。提供基础免费版与会员高级投递分析，帮助求职者高效管理申请流程，提升求职成功率。",
        "operatingSystem": "Web",
        "offers": {
          "@type": "Offer",
          "price": "0",
          "priceCurrency": "USD"
        },
        "featureList": [
          "投递状态管理",
          "面试进度跟踪",
          "求职数据分析",
          "多平台职位导入",
          "智能提醒功能",
          "高级投递数据分析（会员功能）"
        ]
      },
      {
        "@type": "BreadcrumbList",
        "itemListElement": [
          {
            "@type": "ListItem",
            "position": 1,
            "name": "首页",
            "item": "https://www.evalshare.com/"
          },
          {
            "@type": "ListItem",
            "position": 2,
            "name": "投递追踪",
            "item": "https://www.evalshare.com/job-tracker"
          }
        ]
      }
    ]
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        {/* 基础 Meta */}
        <title>免费求职投递追踪 | 面试进度管理工具 - EvalShare</title>
        <meta name="description" content="免费使用EvalShare投递追踪工具，轻松管理求职申请、跟踪面试进度。支持投递追踪、面试管理、求职进度可视化分析，并提供会员级高级投递数据分析，助你高效获得理想Offer。" />
        <meta name="keywords" content="投递追踪, 面试管理, 求职进度, 投递数据分析, 求职追踪工具, 面试进度管理, 求职申请管理, job tracker, 求职管理工具, 求职会员" />
        <meta name="author" content="EvalShare" />
        <meta name="robots" content="index, follow, max-image-preview:large, max-snippet:-1, max-video-preview:-1" />
        
        {/* Canonical */}
        <link rel="canonical" href="https://www.evalshare.com/job-tracker" />
        {generateHreflangLinks(SEO_PAGES.jobTracker).map((link) => (
          <link
            key={link.hrefLang}
            rel={link.rel}
            hrefLang={link.hrefLang}
            href={link.href}
          />
        ))}
        
        {/* Open Graph / Facebook */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/job-tracker" />
        <meta property="og:site_name" content="EvalShare" />
        <meta property="og:title" content="免费求职投递追踪 | 面试进度管理工具 - EvalShare" />
        <meta property="og:description" content="免费使用EvalShare投递追踪工具，轻松管理求职申请、跟踪面试进度，助你高效获得理想Offer。" />
        <meta property="og:image" content="https://www.evalshare.com/og-jobtracker.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:locale" content="zh_CN" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@evalshare" />
        <meta name="twitter:title" content="免费求职投递追踪 | 面试进度管理工具" />
        <meta name="twitter:description" content="免费使用EvalShare投递追踪工具，轻松管理求职申请、跟踪面试进度。" />
        <meta name="twitter:image" content="https://www.evalshare.com/og-jobtracker.jpg" />
        
        {/* 移动优化 */}
        <meta name="theme-color" content="#FF6B35" />
        <meta name="mobile-web-app-capable" content="yes" />
        
        {/* 结构化数据 */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      <Navbar />
      
      {/* 面包屑导航 */}
      <nav aria-label="面包屑导航" className="pt-20 pb-4 bg-muted/30">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <ol className="flex items-center space-x-2 text-sm text-muted-foreground" itemScope itemType="https://schema.org/BreadcrumbList">
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <Link to="/" className="flex items-center hover:text-primary transition-colors" itemProp="item">
                <Home className="w-4 h-4 mr-1" />
                <span itemProp="name">首页</span>
              </Link>
              <meta itemProp="position" content="1" />
            </li>
            <li><ChevronRight className="w-4 h-4" /></li>
            <li itemProp="itemListElement" itemScope itemType="https://schema.org/ListItem">
              <span className="text-foreground font-medium" itemProp="name">投递追踪</span>
              <meta itemProp="position" content="2" />
            </li>
          </ol>
        </div>
      </nav>

      <main className="pt-4 pb-16">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* Header */}
          <header className="flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-8">
            <div>
              <h1 className="text-3xl font-bold text-foreground">投递追踪</h1>
              <p className="text-muted-foreground mt-1">
                管理您的求职申请，跟踪面试进度
              </p>
            </div>
            <Dialog open={isAddDialogOpen} onOpenChange={setIsAddDialogOpen}>
              <DialogTrigger asChild>
                <Button className="bg-primary hover:bg-primary/90">
                  <Plus className="w-4 h-4 mr-2" />
                  添加申请
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                <DialogHeader>
                  <DialogTitle>添加新申请</DialogTitle>
                </DialogHeader>
                <form onSubmit={addJob} className="space-y-4">
                  {/* ATS检测提示 */}
                  <div className="bg-amber-50 border border-amber-200 rounded-lg p-4 mb-4">
                    <div className="flex items-start gap-3">
                      <Shield className="w-5 h-5 text-amber-600 mt-0.5" />
                      <div>
                        <p className="text-sm font-medium text-amber-800">是否已经用ATS检测优化过简历？</p>
                        <p className="text-xs text-amber-600 mt-1">
                          投递前建议先进行ATS检测，确保简历能通过招聘系统筛选
                        </p>
                        <Link to="/ats-checker" className="inline-flex items-center gap-1 text-xs text-amber-700 hover:underline mt-2">
                          去检测简历
                          <ArrowRight className="w-3 h-3" />
                        </Link>
                      </div>
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>公司 *</Label>
                      <Input name="company" required />
                    </div>
                    <div>
                      <Label>职位 *</Label>
                      <Input name="position" required />
                    </div>
                  </div>
                  <div>
                    <Label>地点</Label>
                    <Input name="location" placeholder="例如: San Francisco, CA" />
                  </div>
                  <div>
                    <Label>薪资范围</Label>
                    <Input name="salary" placeholder="$100k - $150k" />
                  </div>
                  <div>
                    <Label>职位链接</Label>
                    <Input name="url" type="url" placeholder="https://..." />
                  </div>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>状态 *</Label>
                      <Select name="status" defaultValue="applied">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(statusConfig).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              {config.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div>
                      <Label>来源</Label>
                      <Select name="source" defaultValue="other">
                        <SelectTrigger>
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Object.entries(sourceConfig).map(([key, config]) => (
                            <SelectItem key={key} value={key}>
                              {config.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                  </div>
                  <div>
                    <Label>申请日期</Label>
                    <Input name="appliedDate" type="date" defaultValue={new Date().toISOString().split('T')[0]} />
                  </div>
                  <div>
                    <Label>备注</Label>
                    <Textarea name="notes" placeholder="面试反馈、联系人信息等..." />
                  </div>
                  <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                    添加申请
                  </Button>
                </form>
              </DialogContent>
            </Dialog>
          </header>

          {/* Plan Summary + Stats */}
          <RequireFeature feature="career_tools">
            <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2fr)_minmax(0,3fr)] gap-4 mb-8">
              {hasPlan && planSummary && (
                <div className="bg-card rounded-xl p-4 border border-border">
                  <div className="flex items-center justify-between mb-2">
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        求职路线图 · 执行摘要
                      </p>
                      <p className="text-sm font-semibold">
                        {planSummary.targetRole || '目标职位未设置'}
                      </p>
                      <p className="text-xs text-muted-foreground mt-1">
                        目标公司：{planSummary.targetCompanies || '未设置'} · 目标周期：
                        {planSummary.deadlineMonths || 3} 个月
                      </p>
                    </div>
                  </div>
                  <div className="mt-3 flex items-center justify-between text-xs text-muted-foreground">
                    <span>建议每日投入：{planSummary.dailyHours || 2} 小时</span>
                    <span>可在「求职路线图」中调整计划</span>
                  </div>
                </div>
              )}
              <div
                ref={statsRef}
                className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-4"
              >
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">总申请</p>
                  <p className="text-2xl font-bold">{stats.total}</p>
                </div>
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">已收藏</p>
                  <p className="text-2xl font-bold">{stats.saved}</p>
                </div>
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">进行中</p>
                  <p className="text-2xl font-bold text-blue-600">{stats.active}</p>
                </div>
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">面试中</p>
                  <p className="text-2xl font-bold text-purple-600">
                    {stats.interviews}
                  </p>
                </div>
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">Offer</p>
                  <p className="text-2xl font-bold text-green-600">{stats.offers}</p>
                </div>
                <div className="stat-card bg-card rounded-xl p-4 border border-border">
                  <p className="text-sm text-muted-foreground">已拒绝</p>
                  <p className="text-2xl font-bold text-red-600">{stats.rejected}</p>
                </div>
              </div>
              <div className="mt-3 text-xs text-muted-foreground flex flex-wrap gap-4">
                <span>面试转化率：{conversionRate}%</span>
                <span>Offer 转化率：{offerRate}%</span>
              </div>
            </div>
          </RequireFeature>

          {/* Job Platforms */}
          <section className="bg-card rounded-xl border border-border p-6 mb-8" aria-label="招聘平台">
            <h2 className="font-semibold mb-4 flex items-center gap-2">
              <Globe className="w-5 h-5 text-primary" />
              招聘平台
            </h2>
            <div className="grid grid-cols-3 md:grid-cols-6 gap-4">
              {jobPlatforms.map((platform) => (
                <a
                  key={platform.name}
                  href={platform.url}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="flex flex-col items-center gap-2 p-4 rounded-lg hover:bg-muted transition-colors"
                >
                  <div className={`w-10 h-10 rounded-lg ${platform.color} flex items-center justify-center`}>
                    <platform.icon className="w-5 h-5 text-white" />
                  </div>
                  <span className="text-xs text-muted-foreground">{platform.name}</span>
                </a>
              ))}
            </div>
          </section>

          {/* Filters */}
          <section ref={listRef} className="bg-card rounded-xl border border-border p-4 mb-6" aria-label="筛选条件">
            <div className="flex flex-col gap-3">
              <div className="flex flex-col sm:flex-row gap-4">
                <div className="relative flex-1">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                  <Input
                    placeholder="搜索公司或职位..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
                <Select value={statusFilter} onValueChange={(v) => setStatusFilter(v as JobStatus | 'all')}>
                  <SelectTrigger className="w-full sm:w-40">
                    <Filter className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="筛选状态" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部状态</SelectItem>
                    {Object.entries(statusConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
                <Select value={sourceFilter} onValueChange={(v) => setSourceFilter(v as JobSource | 'all')}>
                  <SelectTrigger className="w-full sm:w-40">
                    <Globe className="w-4 h-4 mr-2" />
                    <SelectValue placeholder="筛选来源" />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">全部来源</SelectItem>
                    {Object.entries(sourceConfig).map(([key, config]) => (
                      <SelectItem key={key} value={key}>
                        {config.label}
                      </SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs text-muted-foreground">
                <span>
                  共 {jobs.length} 条申请，当前显示 {filteredJobs.length} 条
                </span>
                <div className="flex items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant={showOnlyFavorites ? 'default' : 'outline'}
                    className={`h-7 px-3 flex items-center gap-1 ${showOnlyFavorites ? 'bg-yellow-500/10 text-yellow-700 border-yellow-300' : ''}`}
                    onClick={() => setShowOnlyFavorites(!showOnlyFavorites)}
                  >
                    <Star className="w-3 h-3" />
                    只看收藏
                  </Button>
                  <Button
                    type="button"
                    size="sm"
                    variant="ghost"
                    className="h-7 px-3"
                    onClick={() => {
                      setSearchQuery('');
                      setStatusFilter('all');
                      setSourceFilter('all');
                      setShowOnlyFavorites(false);
                    }}
                  >
                    重置筛选
                  </Button>
                </div>
              </div>
            </div>
          </section>

          <RequireFeature feature="jobtracker_pro">
            <section className="bg-gradient-to-r from-primary/5 via-purple-50 to-background rounded-xl border border-dashed border-border p-4 mb-6" aria-label="高级投递分析">
              <div className="flex flex-col md:flex-row md:items-center md:justify-between gap-3">
                <div>
                  <p className="text-sm font-medium text-foreground">
                    高级投递分析与导出
                  </p>
                  <p className="text-xs text-muted-foreground mt-1">
                    当前面试转化率 {conversionRate}%，Offer 转化率 {offerRate}%，可将当前列表导出为 CSV 进行深度分析。
                  </p>
                </div>
                <div className="flex flex-wrap items-center gap-2">
                  <Button
                    type="button"
                    size="sm"
                    variant="outline"
                    className="h-8 px-3 gap-1"
                    onClick={exportToCsv}
                    disabled={!filteredJobs.length}
                  >
                    <Download className="w-3 h-3" />
                    导出当前列表 CSV
                  </Button>
                </div>
              </div>
              <div className="mt-3 flex flex-col gap-3">
                <div className="flex flex-wrap items-center justify-between gap-3">
                  <div className="flex items-center gap-2 text-xs text-muted-foreground">
                    <span>高级视图</span>
                    <div className="inline-flex rounded-full bg-background border border-border p-1">
                      <Button
                        type="button"
                        size="sm"
                        variant={advancedView === 'list' ? 'default' : 'ghost'}
                        className="h-7 px-3 rounded-full text-xs"
                        onClick={() => setAdvancedView('list')}
                      >
                        <List className="w-3 h-3 mr-1" />
                        列表
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={advancedView === 'kanban' ? 'default' : 'ghost'}
                        className="h-7 px-3 rounded-full text-xs"
                        onClick={() => setAdvancedView('kanban')}
                      >
                        <LayoutDashboard className="w-3 h-3 mr-1" />
                        阶段看板
                      </Button>
                      <Button
                        type="button"
                        size="sm"
                        variant={advancedView === 'timeline' ? 'default' : 'ghost'}
                        className="h-7 px-3 rounded-full text-xs"
                        onClick={() => setAdvancedView('timeline')}
                      >
                        <Calendar className="w-3 h-3 mr-1" />
                        时间线
                      </Button>
                    </div>
                  </div>
                  <div className="flex flex-wrap items-center gap-3 text-xs">
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">默认跟进间隔</span>
                      <Input
                        type="number"
                        className="h-8 w-20"
                        value={reminderSettings.followUpDays}
                        min={0}
                        onChange={event =>
                          setReminderSettings(prev => ({
                            ...prev,
                            followUpDays: Number(event.target.value) || 0,
                          }))
                        }
                      />
                      <span className="text-muted-foreground">天</span>
                    </div>
                    <div className="flex items-center gap-2">
                      <span className="text-muted-foreground">面试前提醒</span>
                      <Input
                        type="number"
                        className="h-8 w-20"
                        value={reminderSettings.interviewReminderDays}
                        min={0}
                        onChange={event =>
                          setReminderSettings(prev => ({
                            ...prev,
                            interviewReminderDays: Number(event.target.value) || 0,
                          }))
                        }
                      />
                      <span className="text-muted-foreground">天</span>
                    </div>
                  </div>
                </div>
                <p className="text-[11px] text-muted-foreground">
                  配置仅保存在本地浏览器，用于时间线视图中计算建议跟进与提醒日期。
                </p>
              </div>
            </section>
            {advancedView === 'kanban' && (
              <section className="mb-6" aria-label="阶段看板视图">
                <div className="grid grid-cols-1 md:grid-cols-3 lg:grid-cols-6 gap-4">
                  {statusOrder.map(status => {
                    const jobsInColumn = filteredJobs.filter(job => job.status === status);
                    const StatusIcon = statusConfig[status].icon;
                    return (
                      <div
                        key={status}
                        className="bg-card rounded-xl border border-border flex flex-col min-h-[160px]"
                      >
                        <div className="px-3 py-2 border-b border-border/60 flex items-center justify-between">
                          <div className="flex items-center gap-2">
                            <span
                              className={`inline-flex items-center justify-center rounded-full px-2 py-0.5 text-[11px] font-medium ${statusConfig[status].bgColor} ${statusConfig[status].color}`}
                            >
                              <StatusIcon className="w-3 h-3 mr-1" />
                              {statusConfig[status].label}
                            </span>
                          </div>
                          <span className="text-[11px] text-muted-foreground">
                            {jobsInColumn.length} 条
                          </span>
                        </div>
                        <div className="flex-1 p-2 space-y-2 overflow-auto">
                          {jobsInColumn.length === 0 ? (
                            <p className="text-[11px] text-muted-foreground text-center mt-4">
                              暂无此阶段申请
                            </p>
                          ) : (
                            jobsInColumn.map(job => (
                              <div
                                key={job.id}
                                className="rounded-lg border border-border/60 bg-background px-2 py-2 text-[11px] space-y-1"
                              >
                                <p className="font-medium truncate">{job.position}</p>
                                <p className="text-muted-foreground truncate">{job.company}</p>
                                <div className="flex flex-wrap items-center gap-2 text-[10px] text-muted-foreground">
                                  {job.location && (
                                    <span className="flex items-center gap-1">
                                      <MapPin className="w-3 h-3" />
                                      {job.location}
                                    </span>
                                  )}
                                  {job.appliedDate && (
                                    <span className="flex items-center gap-1">
                                      <Calendar className="w-3 h-3" />
                                      {job.appliedDate}
                                    </span>
                                  )}
                                </div>
                              </div>
                            ))
                          )}
                        </div>
                      </div>
                    );
                  })}
                </div>
              </section>
            )}
            {advancedView === 'timeline' && (
              <section className="mb-6" aria-label="时间线视图">
                <div className="bg-card rounded-xl border border-border p-4">
                  <p className="text-sm font-medium mb-3">申请时间线</p>
                  {filteredJobs.length === 0 ? (
                    <p className="text-xs text-muted-foreground">当前筛选条件下暂无申请记录。</p>
                  ) : (
                    <div className="relative pl-4 border-l border-border/60 space-y-4">
                      {[...filteredJobs]
                        .slice()
                        .sort((a, b) => (a.appliedDate || '').localeCompare(b.appliedDate || ''))
                        .map(job => {
                          const followUp =
                            job.appliedDate && reminderSettings.followUpDays > 0
                              ? addDaysString(job.appliedDate, reminderSettings.followUpDays)
                              : '';
                          const interviewReminder =
                            job.appliedDate && reminderSettings.interviewReminderDays > 0
                              ? addDaysString(job.appliedDate, -reminderSettings.interviewReminderDays)
                              : '';
                          const StatusIcon = statusConfig[job.status].icon;
                          return (
                            <div key={job.id} className="relative pl-4">
                              <span className="absolute -left-2 top-1.5 w-3 h-3 rounded-full bg-primary shadow-sm" />
                              <div className="flex flex-col gap-1">
                                <div className="flex items-center gap-2 text-xs">
                                  <span className="font-semibold">{job.appliedDate}</span>
                                  <span className="inline-flex items-center rounded-full px-2 py-0.5 text-[11px] bg-muted text-muted-foreground">
                                    <StatusIcon className="w-3 h-3 mr-1" />
                                    {statusConfig[job.status].label}
                                  </span>
                                </div>
                                <p className="text-sm font-medium">
                                  {job.position}
                                  <span className="text-xs text-muted-foreground ml-2">
                                    @ {job.company}
                                  </span>
                                </p>
                                <div className="flex flex-wrap items-center gap-3 text-[11px] text-muted-foreground">
                                  {followUp && (
                                    <span>
                                      建议跟进：<span className="font-medium text-foreground">{followUp}</span>
                                    </span>
                                  )}
                                  {interviewReminder && (
                                    <span>
                                      面试提醒：<span className="font-medium text-foreground">{interviewReminder}</span>
                                    </span>
                                  )}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  )}
                </div>
              </section>
            )}
          </RequireFeature>

          {/* Job List */}
          {advancedView === 'list' && (
          <section className="space-y-4" aria-label="职位列表">
            {filteredJobs.map((job) => {
              const StatusIcon = statusConfig[job.status].icon;
              const SourceIcon = sourceConfig[job.source].icon;
              return (
                <article
                  key={job.id}
                  className="bg-card rounded-xl border border-border p-6 hover:shadow-lg transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-start gap-4">
                    {/* Company Logo */}
                    <div className="w-14 h-14 rounded-xl bg-muted flex items-center justify-center text-xl font-bold flex-shrink-0" aria-hidden="true">
                      {job.logo}
                    </div>

                    {/* Job Info */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-col sm:flex-row sm:items-center gap-2 sm:gap-4">
                        <h3 className="text-lg font-semibold truncate">
                          {job.position}
                        </h3>
                        <div className="flex items-center gap-2">
                          <Badge className={`${statusConfig[job.status].bgColor} ${statusConfig[job.status].color}`}>
                            <StatusIcon className="w-3 h-3 mr-1" />
                            {statusConfig[job.status].label}
                          </Badge>
                          <Badge variant="outline" className="text-xs">
                            <SourceIcon className={`w-3 h-3 mr-1 ${sourceConfig[job.source].color}`} />
                            {sourceConfig[job.source].label}
                          </Badge>
                        </div>
                      </div>
                      <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-2 text-sm text-muted-foreground">
                        <span className="flex items-center gap-1">
                          <Building2 className="w-4 h-4" />
                          {job.company}
                        </span>
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {job.salary}
                        </span>
                        {job.appliedDate && (
                          <span className="flex items-center gap-1">
                            <Calendar className="w-4 h-4" />
                            {job.appliedDate}
                          </span>
                        )}
                      </div>
                      
                      {/* Interview Progress */}
                      {job.status === 'interview' && job.interviewRounds && (
                        <div className="mt-3">
                          <div className="flex items-center justify-between text-sm mb-1">
                            <span className="text-muted-foreground">面试进度</span>
                            <span className="text-primary">第 {job.currentRound} / {job.interviewRounds} 轮</span>
                          </div>
                          <Progress 
                            value={((job.currentRound || 0) / job.interviewRounds) * 100} 
                            className="h-2"
                            aria-label={`面试进度: 第 ${job.currentRound} / ${job.interviewRounds} 轮`}
                          />
                          {/* 面试准备提示 */}
                          <div className="mt-3 bg-purple-50 border border-purple-200 rounded-lg p-3">
                            <div className="flex items-center justify-between">
                              <div className="flex items-center gap-2">
                                <Sparkles className="w-4 h-4 text-purple-600" />
                                <span className="text-sm text-purple-800">准备面试？去模拟面试练习</span>
                              </div>
                              <Link to="/ai-interview">
                                <Button size="sm" className="bg-purple-600 hover:bg-purple-700 h-7 text-xs">
                                  开始练习
                                  <ArrowRight className="w-3 h-3 ml-1" />
                                </Button>
                              </Link>
                            </div>
                          </div>
                        </div>
                      )}
                      
                      {job.notes && (
                        <p className="mt-3 text-sm text-muted-foreground bg-muted rounded-lg p-3">
                          {job.notes}
                        </p>
                      )}
                    </div>

                    {/* Actions */}
                    <div className="flex items-center gap-1 flex-shrink-0">
                      <button
                        onClick={() => toggleFavorite(job.id)}
                        className={`p-2 rounded-lg transition-colors ${job.isFavorite ? 'text-yellow-500 bg-yellow-500/10' : 'hover:bg-muted'}`}
                        aria-label={job.isFavorite ? '取消收藏' : '添加收藏'}
                      >
                        <Star className={`w-4 h-4 ${job.isFavorite ? 'fill-current' : ''}`} />
                      </button>
                      {job.url && (
                        <a
                          href={job.url}
                          target="_blank"
                          rel="noopener noreferrer"
                          className="p-2 rounded-lg hover:bg-muted transition-colors"
                          aria-label="查看职位详情"
                        >
                          <ExternalLink className="w-4 h-4" />
                        </a>
                      )}
                      <Dialog open={editingJob?.id === job.id} onOpenChange={(open) => !open && setEditingJob(null)}>
                        <DialogTrigger asChild>
                          <button
                            onClick={() => setEditingJob(job)}
                            className="p-2 rounded-lg hover:bg-muted transition-colors"
                            aria-label="编辑申请"
                          >
                            <Edit3 className="w-4 h-4" />
                          </button>
                        </DialogTrigger>
                        <DialogContent className="max-w-lg max-h-[90vh] overflow-y-auto">
                          <DialogHeader>
                            <DialogTitle>编辑申请</DialogTitle>
                          </DialogHeader>
                          <form onSubmit={updateJob} className="space-y-4">
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>公司</Label>
                                <Input name="company" defaultValue={job.company} required />
                              </div>
                              <div>
                                <Label>职位</Label>
                                <Input name="position" defaultValue={job.position} required />
                              </div>
                            </div>
                            <div>
                              <Label>地点</Label>
                              <Input name="location" defaultValue={job.location} />
                            </div>
                            <div>
                              <Label>薪资范围</Label>
                              <Input name="salary" defaultValue={job.salary} />
                            </div>
                            <div>
                              <Label>职位链接</Label>
                              <Input name="url" type="url" defaultValue={job.url} />
                            </div>
                            <div className="grid grid-cols-2 gap-4">
                              <div>
                                <Label>状态</Label>
                                <Select name="status" defaultValue={job.status}>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Object.entries(statusConfig).map(([key, config]) => (
                                      <SelectItem key={key} value={key}>
                                        {config.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                              <div>
                                <Label>来源</Label>
                                <Select name="source" defaultValue={job.source}>
                                  <SelectTrigger>
                                    <SelectValue />
                                  </SelectTrigger>
                                  <SelectContent>
                                    {Object.entries(sourceConfig).map(([key, config]) => (
                                      <SelectItem key={key} value={key}>
                                        {config.label}
                                      </SelectItem>
                                    ))}
                                  </SelectContent>
                                </Select>
                              </div>
                            </div>
                            <div>
                              <Label>申请日期</Label>
                              <Input name="appliedDate" type="date" defaultValue={job.appliedDate} />
                            </div>
                            <div>
                              <Label>备注</Label>
                              <Textarea name="notes" defaultValue={job.notes} />
                            </div>
                            <Button type="submit" className="w-full bg-primary hover:bg-primary/90">
                              保存修改
                            </Button>
                          </form>
                        </DialogContent>
                      </Dialog>
                      <button
                        onClick={() => deleteJob(job.id)}
                        className="p-2 rounded-lg hover:bg-red-500/10 hover:text-red-500 transition-colors"
                        aria-label="删除申请"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </div>
                  </div>
                </article>
              );
            })}
          </section>
          )}

          {filteredJobs.length === 0 && (
            <div className="text-center py-16">
              <Briefcase className="w-16 h-16 text-muted-foreground mx-auto mb-4" />
              <p className="text-muted-foreground">没有找到匹配的申请</p>
              <Button 
                variant="outline" 
                className="mt-4"
                onClick={() => {
                  setSearchQuery('');
                  setStatusFilter('all');
                  setSourceFilter('all');
                }}
              >
                清除筛选
              </Button>
            </div>
          )}
        </div>
      </main>

      {/* ============== 新增内容模块 ============== */}
      
      {/* 1. 为什么需要投递追踪 */}
      <section ref={whyTrackRef} className="py-20 bg-gradient-to-b from-muted/30 to-background" aria-labelledby="why-track-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 animate-item">数据驱动求职</Badge>
            <h2 id="why-track-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              为什么需要投递追踪
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              系统化追踪求职进度，让每一份申请都发挥最大价值
            </p>
          </div>

          {/* 统计数据 */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-6 mb-16">
            <Card className="animate-item">
              <CardContent className="p-6 text-center">
                <p className="text-4xl font-bold text-primary mb-2">50+</p>
                <p className="text-sm text-muted-foreground">平均投递量/月</p>
              </CardContent>
            </Card>
            <Card className="animate-item">
              <CardContent className="p-6 text-center">
                <p className="text-4xl font-bold text-purple-600 mb-2">{conversionRate}%</p>
                <p className="text-sm text-muted-foreground">平均面试转化率</p>
              </CardContent>
            </Card>
            <Card className="animate-item">
              <CardContent className="p-6 text-center">
                <p className="text-4xl font-bold text-green-600 mb-2">{offerRate}%</p>
                <p className="text-sm text-muted-foreground">Offer转化率</p>
              </CardContent>
            </Card>
            <Card className="animate-item">
              <CardContent className="p-6 text-center">
                <p className="text-4xl font-bold text-orange-600 mb-2">3x</p>
                <p className="text-sm text-muted-foreground">效率提升倍数</p>
              </CardContent>
            </Card>
          </div>

          {/* 核心价值点 */}
          <div className="grid md:grid-cols-3 gap-8">
            <div className="animate-item">
              <div className="w-12 h-12 rounded-xl bg-blue-100 flex items-center justify-center mb-4">
                <Target className="w-6 h-6 text-blue-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">精准掌控进度</h3>
              <p className="text-muted-foreground">
                不再遗漏任何申请，实时掌握每份简历的状态变化，从投递到Offer全程可视化管理。
              </p>
            </div>
            <div className="animate-item">
              <div className="w-12 h-12 rounded-xl bg-purple-100 flex items-center justify-center mb-4">
                <TrendingUp className="w-6 h-6 text-purple-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">数据驱动决策</h3>
              <p className="text-muted-foreground">
                通过转化率分析发现求职瓶颈，针对性优化简历和面试策略，提升整体成功率。
              </p>
            </div>
            <div className="animate-item">
              <div className="w-12 h-12 rounded-xl bg-green-100 flex items-center justify-center mb-4">
                <Zap className="w-6 h-6 text-green-600" />
              </div>
              <h3 className="text-xl font-semibold mb-2">高效时间管理</h3>
              <p className="text-muted-foreground">
                智能提醒面试安排，合理规划求职时间线，避免错过任何重要机会。
              </p>
            </div>
          </div>
        </div>
      </section>

      {/* 2. 功能介绍 */}
      <section ref={featuresRef} className="py-20 bg-background" aria-labelledby="features-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 animate-item">强大功能</Badge>
            <h2 id="features-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              全方位求职管理
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              6大核心功能，覆盖求职全流程
            </p>
          </div>

          <div className="grid md:grid-cols-2 lg:grid-cols-3 gap-6">
            {coreFeatures.map((feature, index) => (
              <Card key={index} className="group hover:shadow-lg transition-all duration-300 animate-item">
                <CardContent className="p-6">
                  <div className={`w-12 h-12 rounded-xl ${feature.bgColor} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                    <feature.icon className={`w-6 h-6 ${feature.color}`} />
                  </div>
                  <h3 className="text-lg font-semibold mb-2">{feature.title}</h3>
                  <p className="text-sm text-muted-foreground">{feature.description}</p>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      </section>

      {/* 3. 投递渠道集成 */}
      <section ref={platformsRef} className="py-20 bg-muted/30" aria-labelledby="platforms-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <Badge variant="secondary" className="mb-4 animate-item">多平台支持</Badge>
            <h2 id="platforms-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              投递渠道集成
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              支持主流招聘平台，一键导入职位信息
            </p>
          </div>

          {/* 平台图标展示 */}
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-6 gap-6 mb-12">
            {integratedPlatforms.map((platform, index) => (
              <div key={index} className="animate-item">
                <div className="bg-card rounded-xl p-6 border border-border hover:shadow-lg transition-all duration-300 text-center group">
                  <div className={`w-14 h-14 rounded-xl ${platform.color} flex items-center justify-center mx-auto mb-3 group-hover:scale-110 transition-transform`}>
                    <platform.icon className="w-7 h-7 text-white" />
                  </div>
                  <h3 className="font-semibold mb-1">{platform.name}</h3>
                  <p className="text-xs text-muted-foreground">{platform.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* 一键导入说明 */}
          <div className="bg-card rounded-2xl p-8 border border-border">
            <div className="grid md:grid-cols-2 gap-8 items-center">
              <div className="animate-item">
                <h3 className="text-2xl font-bold mb-4">一键导入职位</h3>
                <p className="text-muted-foreground mb-6">
                  只需复制职位链接，系统自动识别公司、职位、地点等信息，无需手动输入，节省宝贵时间。
                </p>
                <div className="space-y-4">
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <MousePointer className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">复制职位链接</p>
                      <p className="text-sm text-muted-foreground">在招聘平台找到心仪职位</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <Upload className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">粘贴自动识别</p>
                      <p className="text-sm text-muted-foreground">系统自动解析职位信息</p>
                    </div>
                  </div>
                  <div className="flex items-start gap-3">
                    <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                      <CheckCircle2 className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="font-medium">一键保存追踪</p>
                      <p className="text-sm text-muted-foreground">开始系统化求职管理</p>
                    </div>
                  </div>
                </div>
              </div>
              <div className="animate-item">
                <div className="bg-gradient-to-br from-primary/10 to-purple-500/10 rounded-xl p-6">
                  <div className="bg-card rounded-lg p-4 shadow-lg">
                    <div className="flex items-center gap-3 mb-4">
                      <div className="w-10 h-10 rounded-lg bg-blue-600 flex items-center justify-center">
                        <Linkedin className="w-5 h-5 text-white" />
                      </div>
                      <div>
                        <p className="font-semibold">Senior Software Engineer</p>
                        <p className="text-sm text-muted-foreground">Google · Mountain View, CA</p>
                      </div>
                    </div>
                    <div className="h-2 bg-muted rounded-full overflow-hidden">
                      <div className="h-full w-2/3 bg-primary rounded-full animate-pulse" />
                    </div>
                    <p className="text-xs text-muted-foreground mt-2 text-center">正在解析职位信息...</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 4. 数据分析说明 */}
      <section ref={analyticsRef} className="py-20 bg-background" aria-labelledby="analytics-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 animate-item">智能分析</Badge>
            <h2 id="analytics-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              数据分析说明
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              深度洞察求职数据，科学优化求职策略
            </p>
          </div>

          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* 漏斗图 */}
            <div className="animate-item">
              <h3 className="text-xl font-semibold mb-6">求职漏斗分析</h3>
              <div className="space-y-4">
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>已投递</span>
                    <span className="font-medium">{stats.total} 份</span>
                  </div>
                  <div className="h-12 bg-blue-500 rounded-lg flex items-center justify-center text-white font-medium relative overflow-hidden">
                    <div className="absolute inset-0 bg-gradient-to-r from-blue-600 to-blue-400" />
                    <span className="relative z-10">100%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>获得面试</span>
                    <span className="font-medium">{stats.interviews} 份</span>
                  </div>
                  <div className="h-12 bg-purple-500 rounded-lg flex items-center justify-center text-white font-medium relative overflow-hidden" style={{ width: `${stats.total > 0 ? (stats.interviews / stats.total) * 100 : 0}%`, minWidth: '120px' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-purple-600 to-purple-400" />
                    <span className="relative z-10">{conversionRate}%</span>
                  </div>
                </div>
                <div>
                  <div className="flex justify-between text-sm mb-2">
                    <span>收到Offer</span>
                    <span className="font-medium">{stats.offers} 份</span>
                  </div>
                  <div className="h-12 bg-green-500 rounded-lg flex items-center justify-center text-white font-medium relative overflow-hidden" style={{ width: `${stats.total > 0 ? (stats.offers / stats.total) * 100 : 0}%`, minWidth: '80px' }}>
                    <div className="absolute inset-0 bg-gradient-to-r from-green-600 to-green-400" />
                    <span className="relative z-10">{Math.round((stats.offers / (stats.total || 1)) * 100)}%</span>
                  </div>
                </div>
              </div>
            </div>

            {/* 优化建议 */}
            <div className="animate-item">
              <h3 className="text-xl font-semibold mb-6">优化建议</h3>
              <div className="space-y-4">
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center flex-shrink-0">
                      <Lightbulb className="w-5 h-5 text-amber-600" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">提升初筛通过率</h4>
                      <p className="text-sm text-muted-foreground">
                        当前转化率{conversionRate}%，建议使用ATS检测优化简历关键词匹配度。
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center flex-shrink-0">
                      <PieChart className="w-5 h-5 text-blue-600" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">多元化投递渠道</h4>
                      <p className="text-sm text-muted-foreground">
                        内推成功率最高，建议优先通过人脉网络获取推荐机会。
                      </p>
                    </div>
                  </CardContent>
                </Card>
                <Card className="hover:shadow-md transition-shadow">
                  <CardContent className="p-4 flex items-start gap-4">
                    <div className="w-10 h-10 rounded-lg bg-green-100 flex items-center justify-center flex-shrink-0">
                      <TrendingUp className="w-5 h-5 text-green-600" />
                    </div>
                    <div>
                      <h4 className="font-medium mb-1">持续跟踪反馈</h4>
                      <p className="text-sm text-muted-foreground">
                        记录每次面试反馈，针对性提升薄弱环节。
                      </p>
                    </div>
                  </CardContent>
                </Card>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* 5. 使用指南 */}
      <section ref={guideRef} className="py-20 bg-gradient-to-b from-background to-muted/30" aria-labelledby="guide-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 animate-item">快速上手</Badge>
            <h2 id="guide-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              3步开始使用
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              简单三步，开启高效求职管理
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {quickStartSteps.map((step, index) => (
              <div key={index} className="relative animate-item">
                {index < quickStartSteps.length - 1 && (
                  <div className="hidden md:block absolute top-12 left-full w-full h-0.5 bg-gradient-to-r from-primary/50 to-transparent -z-10" />
                )}
                <div className="bg-card rounded-2xl p-8 border border-border hover:shadow-xl transition-all duration-300 group">
                  <div className="w-16 h-16 rounded-2xl bg-gradient-to-br from-primary to-purple-600 flex items-center justify-center text-white text-2xl font-bold mb-6 group-hover:scale-110 transition-transform">
                    {step.step}
                  </div>
                  <div className="w-12 h-12 rounded-xl bg-primary/10 flex items-center justify-center mb-4">
                    <step.icon className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="text-xl font-semibold mb-3">{step.title}</h3>
                  <p className="text-muted-foreground">{step.description}</p>
                </div>
              </div>
            ))}
          </div>

          {/* CTA */}
          <div className="text-center mt-12 animate-item">
            <Button size="lg" className="bg-primary hover:bg-primary/90" onClick={() => setIsAddDialogOpen(true)}>
              <Sparkles className="w-5 h-5 mr-2" />
              立即开始追踪
              <ArrowRight className="w-5 h-5 ml-2" />
            </Button>
          </div>
        </div>
      </section>

      {/* 6. 与其他功能联动 */}
      <section ref={relatedRef} className="py-20 bg-muted/30" aria-labelledby="related-title">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <Badge variant="secondary" className="mb-4 animate-item">功能联动</Badge>
            <h2 id="related-title" className="text-3xl md:text-4xl font-bold mb-4 animate-item">
              完整的求职工具链
            </h2>
            <p className="text-muted-foreground max-w-2xl mx-auto animate-item">
              从简历优化到面试准备，全流程工具助力求职成功
            </p>
          </div>

          {/* 完整求职工具链 */}
          <div className="bg-card rounded-2xl border border-border p-8 mb-12">
            <h3 className="text-xl font-semibold mb-8 text-center">EvalShare 求职工具链</h3>
            <div className="grid md:grid-cols-4 gap-6">
              {/* ATS检测 */}
              <Link to="/ats-checker" className="group">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-emerald-100 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Shield className="w-8 h-8 text-emerald-600" />
                  </div>
                  <h4 className="font-semibold mb-2">1. ATS检测</h4>
                  <p className="text-sm text-muted-foreground mb-3">优化简历，确保通过筛选</p>
                  <span className="text-sm text-primary font-medium inline-flex items-center gap-1">
                    去检测 <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
              
              {/* 简历编辑器 */}
              <Link to="/resume-editor" className="group">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-blue-100 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <FileText className="w-8 h-8 text-blue-600" />
                  </div>
                  <h4 className="font-semibold mb-2">2. 简历编辑器</h4>
                  <p className="text-sm text-muted-foreground mb-3">AI辅助编辑专业简历</p>
                  <span className="text-sm text-primary font-medium inline-flex items-center gap-1">
                    去编辑 <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
              
              {/* 投递追踪 */}
              <div className="group">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                    <Target className="w-8 h-8 text-orange-600" />
                  </div>
                  <h4 className="font-semibold mb-2">3. 投递追踪</h4>
                  <p className="text-sm text-muted-foreground mb-3">管理求职进度</p>
                  <span className="text-sm text-orange-600 font-medium">当前位置</span>
                </div>
              </div>
              
              {/* 模拟面试 */}
              <Link to="/ai-interview" className="group">
                <div className="text-center">
                  <div className="w-16 h-16 rounded-2xl bg-purple-100 flex items-center justify-center mx-auto mb-4 group-hover:scale-110 transition-transform">
                    <Sparkles className="w-8 h-8 text-purple-600" />
                  </div>
                  <h4 className="font-semibold mb-2">4. 模拟面试</h4>
                  <p className="text-sm text-muted-foreground mb-3">准备面试，提升技巧</p>
                  <span className="text-sm text-primary font-medium inline-flex items-center gap-1">
                    去练习 <ArrowRight className="w-3 h-3" />
                  </span>
                </div>
              </Link>
            </div>
          </div>

          {/* 相关功能推荐 */}
          <div className="grid md:grid-cols-3 gap-6 mb-16">
            {relatedFeatures.map((feature, index) => (
              <Link key={index} to={feature.link} className="animate-item">
                <Card className="h-full hover:shadow-lg transition-all duration-300 group cursor-pointer">
                  <CardContent className="p-6">
                    <div className={`w-12 h-12 rounded-xl ${feature.color} flex items-center justify-center mb-4 group-hover:scale-110 transition-transform`}>
                      <feature.icon className="w-6 h-6 text-white" />
                    </div>
                    <h3 className="text-lg font-semibold mb-2 flex items-center gap-2">
                      {feature.title}
                      <ArrowRight className="w-4 h-4 opacity-0 group-hover:opacity-100 transition-opacity" />
                    </h3>
                    <p className="text-sm text-muted-foreground">{feature.description}</p>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {/* 完整求职流程图 */}
          <div className="bg-card rounded-2xl p-8 border border-border">
            <h3 className="text-xl font-semibold mb-8 text-center animate-item">EvalShare 完整求职流程</h3>
            <div className="flex flex-col md:flex-row items-center justify-between gap-4">
              <div className="flex items-center gap-4 animate-item">
                <div className="w-14 h-14 rounded-xl bg-blue-500 flex items-center justify-center">
                  <ClipboardCheck className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="font-semibold">1. 制定计划</p>
                  <p className="text-sm text-muted-foreground">求职路线图</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-muted-foreground hidden md:block" />
              <div className="flex items-center gap-4 animate-item">
                <div className="w-14 h-14 rounded-xl bg-purple-500 flex items-center justify-center">
                  <FileText className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="font-semibold">2. 优化简历</p>
                  <p className="text-sm text-muted-foreground">ATS检测 + 编辑器</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-muted-foreground hidden md:block" />
              <div className="flex items-center gap-4 animate-item">
                <div className="w-14 h-14 rounded-xl bg-orange-500 flex items-center justify-center">
                  <Target className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="font-semibold">3. 投递追踪</p>
                  <p className="text-sm text-muted-foreground">进度管理</p>
                </div>
              </div>
              <ArrowRight className="w-6 h-6 text-muted-foreground hidden md:block" />
              <div className="flex items-center gap-4 animate-item">
                <div className="w-14 h-14 rounded-xl bg-green-500 flex items-center justify-center">
                  <Award className="w-7 h-7 text-white" />
                </div>
                <div>
                  <p className="font-semibold">4. 获得Offer</p>
                  <p className="text-sm text-muted-foreground">成功入职</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      <Footer />
    </div>
  );
}
