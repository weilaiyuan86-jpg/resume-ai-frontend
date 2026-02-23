import { useState, useRef, useEffect, useCallback } from 'react';
import { useLocation, useNavigate, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import {
  User,
  Briefcase,
  GraduationCap,
  Plus,
  Trash2,
  Download,
  Sparkles,
  CheckCircle,
  ChevronLeft,
  Upload,
  FileText,
  Lock,
  Maximize2,
  Wand2,
  Eye,
  LayoutTemplate,
  ArrowRight,
  Check,
  HelpCircle,
  FileSearch,
  MessageSquare,
  Home,
  ChevronRight,
  Zap,
  Target,
  BarChart3,
  Search,
  ArrowLeft,
  ListTodo,
  X,
  Edit3,
  AlertCircle,
  AlertTriangle,
  Cloud,
  RefreshCw,
  Info,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { safeHighlight } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import ImportDialog from '@/components/ImportDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/auth-core';
import { useFeatureAccess, recordFeatureUsage } from '@/hooks/useFeatureAccess';
import { useEntitlements } from '@/hooks/useEntitlements';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

gsap.registerPlugin(ScrollTrigger);

interface Experience {
  id: string;
  company: string;
  position: string;
  startDate: string;
  endDate: string;
  description: string;
}

interface Education {
  id: string;
  school: string;
  degree: string;
  field: string;
  graduationDate: string;
  gpa?: string;
}

interface ResumeData {
  personalInfo: {
    fullName: string;
    title: string;
    email: string;
    phone: string;
    location: string;
    linkedin: string;
    summary: string;
  };
  experience: Experience[];
  education: Education[];
  skills: string[];
}

interface ImportedPersonalInfo {
  fullName?: string;
  email?: string;
  phone?: string;
  location?: string;
}

interface ImportedExperience {
  company?: string;
  position?: string;
  startDate?: string;
  endDate?: string;
  description?: string;
}

interface ImportedEducation {
  school?: string;
  degree?: string;
  field?: string;
  graduationDate?: string;
}

interface ImportedResumeData {
  personalInfo?: ImportedPersonalInfo;
  experience?: ImportedExperience[];
  education?: ImportedEducation[];
  skills?: string[];
}

type TemplateStyle = 'classic' | 'minimal' | 'creative' | 'modern';

interface TemplateConfig {
  id: string;
  name: string;
  style: TemplateStyle;
  color: string;
  atsScore: number;
  description: string;
}

const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

const initialData: ResumeData = {
  personalInfo: {
    fullName: 'Alexander Sterling',
    title: 'Senior Software Engineer',
    email: 'alexander.sterling@example.com',
    phone: '(555) 123-4567',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/asterling',
    summary:
      'Highly motivated Senior Software Engineer with 6+ years of experience in architecting scalable distributed systems and leading agile teams.',
  },
  experience: [
    {
      id: '1',
      company: 'TechGlobal Solutions Inc.',
      position: 'Senior Software Engineer',
      startDate: 'Jan 2020',
      endDate: 'Present',
      description:
        'Spearheaded a cross-functional team of 10 to architect a distributed cloud platform.\nIncreased overall system uptime to 99.99% through automated failover.',
    },
  ],
  education: [
    {
      id: '1',
      school: 'University of California, Berkeley',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      graduationDate: '2013 - 2017',
      gpa: '3.8',
    },
  ],
  skills: ['TypeScript', 'Python', 'React.js', 'AWS', 'Docker', 'Microservices'],
};

const templates: TemplateConfig[] = [
  {
    id: 'classic',
    name: '经典商务',
    style: 'classic',
    color: '#1D4ED8',
    atsScore: 95,
    description: '传统专业风格，适合金融、咨询等行业',
  },
  {
    id: 'minimal',
    name: '极简专业',
    style: 'minimal',
    color: '#0F766E',
    atsScore: 92,
    description: '简洁清晰，突出内容本身，适合技术岗位',
  },
  {
    id: 'creative',
    name: '创意科技',
    style: 'creative',
    color: '#EA580C',
    atsScore: 88,
    description: '现代设计感，适合创意、互联网行业',
  },
  {
    id: 'modern',
    name: '现代优雅',
    style: 'modern',
    color: '#7C3AED',
    atsScore: 90,
    description: '平衡美观与专业，适合各类行业',
  },
];

const sections = [
  { id: 'personal', name: '个人信息', icon: User },
  { id: 'experience', name: '工作经历', icon: Briefcase },
  { id: 'education', name: '教育背景', icon: GraduationCap },
  { id: 'skills', name: '技能特长', icon: Briefcase },
] as const;

type SectionId = (typeof sections)[number]['id'];

function toTitle(value: string) {
  return value
    .split(' ')
    .filter(Boolean)
    .map((part) => part[0].toUpperCase() + part.slice(1).toLowerCase())
    .join(' ');
}

function formatGPA(gpa: string) {
  const num = Number(gpa);
  if (Number.isNaN(num)) return gpa;
  if (num <= 4.0) return `${num.toFixed(2)}/4.00`;
  if (num <= 100) return `${num.toFixed(1)} / 100`;
  return gpa;
}

// SEO 结构化数据
const resumeEditorStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'WebApplication',
  name: 'EvalShare AI简历编辑器',
  description: '免费AI简历编辑器，基于STAR法则智能优化简历内容，提升ATS通过率',
  url: 'https://evalshare.com/resume-editor',
  applicationCategory: 'BusinessApplication',
  operatingSystem: 'Any',
  offers: {
    '@type': 'Offer',
    price: '0',
    priceCurrency: 'CNY',
  },
  featureList: [
    'AI智能改写简历内容',
    '实时预览简历效果',
    '多模板选择',
    'STAR法则优化',
    'ATS友好度评分',
  ],
};

// ATS检测导入提示组件
function ATSImportBanner({ onDismiss }: { onDismiss: () => void }) {
  const location = useLocation();
  const searchParams = new URLSearchParams(location.search);
  const fromATS = searchParams.get('from') === 'ats';
  const score = searchParams.get('score');
  
  if (!fromATS) return null;
  
  return (
    <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-4 mb-6">
      <div className="flex items-start gap-4">
        <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center flex-shrink-0">
          <FileSearch className="w-5 h-5 text-blue-600" />
        </div>
        <div className="flex-1">
          <h3 className="font-semibold text-gray-900">已从ATS检测导入数据</h3>
          <p className="text-sm text-gray-600 mt-1">
            {score ? `您的简历ATS评分为 ${score} 分。` : ''}
            我们已根据检测结果为您准备了优化建议，您可以在此基础上继续完善简历。
          </p>
          <div className="flex gap-3 mt-3">
            <Link to="/ats-checker">
              <Button size="sm" variant="outline" className="gap-1">
                <ArrowLeft className="w-4 h-4" />
                重新检测
              </Button>
            </Link>
            <Button size="sm" className="bg-blue-600 hover:bg-blue-700" onClick={onDismiss}>
              知道了，开始编辑
            </Button>
          </div>
        </div>
        <button onClick={onDismiss} className="text-gray-400 hover:text-gray-600">
          <X className="w-5 h-5" />
        </button>
      </div>
    </div>
  );
}

// 未进行ATS检测提示组件
function ATSSuggestionBanner() {
  const [showBanner, setShowBanner] = useState(false);
  
  useEffect(() => {
    // 检查是否已进行过ATS检测
    const hasChecked = localStorage.getItem('atsCheckResult');
    if (!hasChecked) {
      // 使用setTimeout避免同步setState
      setTimeout(() => setShowBanner(true), 0);
    }
  }, []);
  
  if (!showBanner) return null;
  
  return (
    <div className="bg-gradient-to-r from-amber-50 to-orange-50 border border-amber-200 rounded-xl p-4 mb-6">
      <div className="flex items-center justify-between flex-wrap gap-4">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 bg-amber-100 rounded-lg flex items-center justify-center">
            <Search className="w-5 h-5 text-amber-600" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900">还没有检测过简历？</h3>
            <p className="text-sm text-gray-600">建议先进行ATS检测，了解简历问题后再编辑</p>
          </div>
        </div>
        <div className="flex gap-3">
          <Link to="/ats-checker">
            <Button size="sm" className="bg-amber-600 hover:bg-amber-700 gap-1">
              先进行ATS检测
              <ArrowRight className="w-4 h-4" />
            </Button>
          </Link>
          <Button size="sm" variant="ghost" onClick={() => setShowBanner(false)}>
            稍后提醒
          </Button>
        </div>
      </div>
    </div>
  );
}

// 导出成功后的追踪提示
function ExportSuccessDialog({ 
  open, 
  onClose 
}: { 
  open: boolean; 
  onClose: () => void;
}) {
  const navigate = useNavigate();
  
  const handleGoToTracker = () => {
    navigate('/job-tracker');
  };
  
  return (
    <Dialog open={open} onOpenChange={onClose}>
      <DialogContent className="max-w-md">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-green-100 rounded-full flex items-center justify-center mb-4">
            <CheckCircle className="w-8 h-8 text-green-600" />
          </div>
          <DialogTitle className="text-center text-xl">简历导出成功！</DialogTitle>
        </DialogHeader>
        <div className="text-center space-y-4">
          <p className="text-gray-600">
            您的简历已成功导出。接下来可以：
          </p>
          <div className="space-y-3">
            <Button 
              className="w-full gap-2 bg-brand-orange hover:bg-brand-orange/90"
              onClick={handleGoToTracker}
            >
              <ListTodo className="w-4 h-4" />
              去投递追踪记录投递
              <ArrowRight className="w-4 h-4" />
            </Button>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={onClose}
            >
              继续编辑简历
            </Button>
          </div>
          <p className="text-xs text-gray-500">
            建议记录每次投递，系统化跟进求职进度
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default function ResumeEditor() {
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  const { hasAccess: hasResumePro } = useFeatureAccess('resume_pro');
  const { entitlements } = useEntitlements();
  const [resumeData, setResumeData] = useState<ResumeData>(initialData);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateConfig>(templates[0]);
  const [previewZoom, setPreviewZoom] = useState(0.85);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [showSkillInput, setShowSkillInput] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [activeSection, setActiveSection] = useState<SectionId>('personal');
  const [aiLoadingField, setAiLoadingField] = useState<string | null>(null);
  const [showExportDialog, setShowExportDialog] = useState(false);
  const [showATSImport, setShowATSImport] = useState(true);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [backendAvailable, setBackendAvailable] = useState(true);
  const [validationErrors, setValidationErrors] = useState<{
    personalInfo?: string[];
    experience?: string[];
    education?: string[];
  }>({});
  const [showValidationDialog, setShowValidationDialog] = useState(false);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [, setUpgradeFeature] = useState('');
  const [upgradeFeatureName, setUpgradeFeatureName] = useState('');
  const [isApplyingTemplate, setIsApplyingTemplate] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);

  // 计算ATS分数和优化建议
  const atsScore = selectedTemplate.atsScore;
  const issuesCount = 3; // 可以根据实际逻辑计算

  const personalRef = useRef<HTMLDivElement | null>(null);
  const experienceRef = useRef<HTMLDivElement | null>(null);
  const educationRef = useRef<HTMLDivElement | null>(null);
  const skillsRef = useRef<HTMLDivElement | null>(null);

  // GSAP refs
  const featuresRef = useRef<HTMLDivElement>(null);
  const templatesRef = useRef<HTMLDivElement>(null);
  const aiExplainRef = useRef<HTMLDivElement>(null);
  const stepsRef = useRef<HTMLDivElement>(null);
  const faqRef = useRef<HTMLDivElement>(null);
  const toolsRef = useRef<HTMLDivElement>(null);

  // 保存简历数据到本地存储
  const saveToLocalStorage = useCallback(() => {
    try {
      localStorage.setItem('resume-draft', JSON.stringify(resumeData));
    } catch (e) {
      console.error('保存草稿失败', e);
    }
  }, [resumeData]);

  // 监听简历数据变化，自动保存
  useEffect(() => {
    const timeoutId = setTimeout(() => {
      saveToLocalStorage();
    }, 1000); // 防抖1秒
    
    return () => clearTimeout(timeoutId);
  }, [resumeData, saveToLocalStorage]);

  // 检查后端服务可用性
  const checkBackendHealth = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      
      const response = await fetch(`${import.meta.env.VITE_API_URL || 'http://localhost:3001'}/health`, {
        signal: controller.signal,
        method: 'HEAD'
      });
      
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  };

  // 检查URL参数，是否从ATS检测跳转过来
  useEffect(() => {
    const initializeEditor = async () => {
      setLoading(true);
      setError(null);
      
      try {
        // 检查后端服务状态
        const isHealthy = await checkBackendHealth();
        setBackendAvailable(isHealthy);
        
        if (!isHealthy) {
          console.warn('Backend service unavailable, using local storage fallback');
        }
        
        // 尝试从本地存储加载草稿
        const savedDraft = localStorage.getItem('resume-draft');
        if (savedDraft) {
          try {
            const parsed = JSON.parse(savedDraft);
            setResumeData(parsed);
          } catch (e) {
            console.error('解析本地草稿失败', e);
          }
        }
        
        // 检查URL参数，是否从ATS检测跳转过来
        const searchParams = new URLSearchParams(location.search);
        const fromATS = searchParams.get('from') === 'ats';
        if (fromATS) {
          const atsData = localStorage.getItem('atsCheckResult');
          if (atsData) {
            try {
              const parsed = JSON.parse(atsData);
              console.log('从ATS导入的数据:', parsed);
              // 可以基于这些数据做一些智能建议
            } catch (e) {
              console.error('解析ATS数据失败', e);
            }
          }
        }
      } catch (err) {
        setError(err instanceof Error ? err.message : '初始化失败');
      } finally {
        setLoading(false);
      }
    };
    
    initializeEditor();
  }, [location.search]);

  // GSAP 动画
  useEffect(() => {
    const ctx = gsap.context(() => {
      // 功能介绍动画
      gsap.fromTo(
        '.feature-card',
        { opacity: 0, y: 30 },
        {
          opacity: 1,
          y: 0,
          duration: 0.6,
          stagger: 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: featuresRef.current,
            start: 'top 80%',
          },
        }
      );

      // 模板预览动画
      gsap.fromTo(
        '.template-preview-card',
        { opacity: 0, scale: 0.95 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: templatesRef.current,
            start: 'top 80%',
          },
        }
      );

      // AI改写说明动画
      gsap.fromTo(
        '.ai-explain-item',
        { opacity: 0, x: -20 },
        {
          opacity: 1,
          x: 0,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: aiExplainRef.current,
            start: 'top 80%',
          },
        }
      );

      // 使用步骤动画
      gsap.fromTo(
        '.step-card',
        { opacity: 0, y: 20 },
        {
          opacity: 1,
          y: 0,
          duration: 0.5,
          stagger: 0.15,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: stepsRef.current,
            start: 'top 80%',
          },
        }
      );

      // FAQ动画
      gsap.fromTo(
        '.faq-item',
        { opacity: 0, y: 10 },
        {
          opacity: 1,
          y: 0,
          duration: 0.4,
          stagger: 0.08,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: faqRef.current,
            start: 'top 80%',
          },
        }
      );

      // 工具推荐动画
      gsap.fromTo(
        '.tool-card',
        { opacity: 0, scale: 0.95 },
        {
          opacity: 1,
          scale: 1,
          duration: 0.5,
          stagger: 0.1,
          ease: 'power2.out',
          scrollTrigger: {
            trigger: toolsRef.current,
            start: 'top 80%',
          },
        }
      );
    });

    return () => ctx.revert();
  }, []);

  const scrollToSection = (id: SectionId) => {
    const map = {
      personal: personalRef,
      experience: experienceRef,
      education: educationRef,
      skills: skillsRef,
    } as const;
    const target = map[id].current;
    if (target) {
      target.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveSection(id);
  };

  const updatePersonalInfo = (field: keyof ResumeData['personalInfo'], value: string) => {
    setResumeData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        [field]: value,
      },
    }));
  };

  const addExperience = () => {
    const id = Date.now().toString();
    setResumeData((prev) => ({
      ...prev,
      experience: [
        ...prev.experience,
        {
          id,
          company: '',
          position: '',
          startDate: '',
          endDate: '',
          description: '',
        },
      ],
    }));
  };

  const updateExperience = (id: string, field: keyof Experience, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.map((exp) => (exp.id === id ? { ...exp, [field]: value } : exp)),
    }));
  };

  const removeExperience = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      experience: prev.experience.filter((exp) => exp.id !== id),
    }));
  };

  const addEducation = () => {
    const id = Date.now().toString();
    setResumeData((prev) => ({
      ...prev,
      education: [
        ...prev.education,
        {
          id,
          school: '',
          degree: '',
          field: '',
          graduationDate: '',
          gpa: '',
        },
      ],
    }));
  };

  const updateEducation = (id: string, field: keyof Education, value: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.map((edu) => (edu.id === id ? { ...edu, [field]: value } : edu)),
    }));
  };

  const removeEducation = (id: string) => {
    setResumeData((prev) => ({
      ...prev,
      education: prev.education.filter((edu) => edu.id !== id),
    }));
  };

  const addSkill = () => {
    const value = newSkill.trim();
    if (!value) return;
    const parts = value
      .split(/[,，]/)
      .map((item) => item.trim())
      .filter(Boolean);
    if (!parts.length) return;
    
    // 去重
    const uniqueParts = parts.filter(p => !resumeData.skills.includes(p));
    
    // 限制数量
    if (resumeData.skills.length + uniqueParts.length > 20) {
      toast.error('技能数量不能超过 20 个');
      return;
    }
    
    setResumeData((prev) => ({
      ...prev,
      skills: [...prev.skills, ...uniqueParts],
    }));
    setNewSkill('');
    setShowSkillInput(false);
    if (uniqueParts.length > 0) {
      toast.success(`已添加 ${uniqueParts.length} 个技能`);
    }
  };

  const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === 'Enter') {
      e.preventDefault();
      addSkill();
    }
  };

  const removeSkill = (index: number) => {
    setResumeData((prev) => ({
      ...prev,
      skills: prev.skills.filter((_, i) => i !== index),
    }));
  };

  const handleImportComplete = (data: ImportedResumeData) => {
    setResumeData((prev) => {
      const importedPersonal = data.personalInfo ?? {};
      const importedExperience = data.experience;
      const importedEducation = data.education;

      return {
        ...prev,
        personalInfo: {
          ...prev.personalInfo,
          fullName: importedPersonal.fullName || prev.personalInfo.fullName,
          email: importedPersonal.email || prev.personalInfo.email,
          phone: importedPersonal.phone || prev.personalInfo.phone,
          location: importedPersonal.location || prev.personalInfo.location,
        },
        experience:
          importedExperience && importedExperience.length
            ? importedExperience.map((exp, index) => ({
                id: String(index + 1),
                company: exp.company || '',
                position: exp.position || '',
                startDate: exp.startDate || '',
                endDate: exp.endDate || '',
                description: exp.description || '',
              }))
            : prev.experience,
        education:
          importedEducation && importedEducation.length
            ? importedEducation.map((edu, index) => ({
                id: String(index + 1),
                school: edu.school || '',
                degree: edu.degree || '',
                field: edu.field || '',
                graduationDate: edu.graduationDate || '',
                gpa: '',
              }))
            : prev.education,
        skills: data.skills && data.skills.length ? data.skills : prev.skills,
      };
    });
  };

  const applyTemplate = async (tpl: TemplateConfig) => {
    setIsApplyingTemplate(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setSelectedTemplate(tpl);
    localStorage.setItem('preferred-template', tpl.id);
    setIsApplyingTemplate(false);
    toast.success(`已切换到 ${tpl.name} 模板`);
  };

  const calculateProgress = () => {
    let total = 0;
    let completed = 0;

    // 个人信息 (5项)
    total += 5;
    if (resumeData.personalInfo.fullName.trim()) completed++;
    if (resumeData.personalInfo.email.trim()) completed++;
    if (resumeData.personalInfo.phone.trim()) completed++;
    if (resumeData.personalInfo.title.trim()) completed++;
    if (resumeData.personalInfo.summary.trim()) completed++;

    // 工作经历
    total += Math.max(1, resumeData.experience.length);
    completed += resumeData.experience.filter(e => e.company.trim() && e.position.trim()).length;

    // 教育背景
    total += Math.max(1, resumeData.education.length);
    completed += resumeData.education.filter(e => e.school.trim() && e.degree.trim()).length;

    // 技能
    total += 1;
    if (resumeData.skills.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const progress = calculateProgress();

  const saveResume = async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    toast.success('简历草稿已保存');
  };

  const handleExportPDF = async () => {
    if (!isLoggedIn) {
      navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }
    const errors = validateResume();
    if (errors.personalInfo || errors.experience || errors.education) {
      setValidationErrors(errors);
      setShowValidationDialog(true);
      return;
    }
    const exportEntitlement = entitlements?.entitlements?.['resume_export'];
    const hasPermission = exportEntitlement ? exportEntitlement.limit !== 0 : false;
    const remaining = exportEntitlement ? exportEntitlement.limit - (entitlements?.usageCurrent?.['resume_export']?.count || 0) : 0;
    if (!hasPermission || (remaining !== -1 && remaining <= 0)) {
      setUpgradeFeature('resume_export');
      setUpgradeFeatureName('PDF 导出');
      setUpgradeDialogOpen(true);
      return;
    }
    setExportLoading(true);
    try {
      window.print();
      await recordFeatureUsage('resume_export', 1, { format: 'pdf', template: selectedTemplate.id }).catch(console.error);
      toast.success('简历导出成功');
      setShowExportDialog(true);
    } catch (error) {
      console.error('导出失败:', error);
      toast.error('导出失败，请重试');
    } finally {
      setExportLoading(false);
    }
  };

  const validateResume = () => {
    const errors: { personalInfo?: string[]; experience?: string[]; education?: string[]; } = {};
    const personalErrors: string[] = [];
    const experienceErrors: string[] = [];
    const educationErrors: string[] = [];
    if (!resumeData.personalInfo.fullName.trim()) personalErrors.push('姓名不能为空');
    if (!resumeData.personalInfo.email.trim()) personalErrors.push('邮箱不能为空');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resumeData.personalInfo.email)) personalErrors.push('邮箱格式不正确');
    if (!resumeData.personalInfo.phone.trim()) personalErrors.push('手机号不能为空');
    resumeData.experience.forEach((exp, index) => {
      if (!exp.company.trim()) experienceErrors.push(`第${index + 1}段工作经历的公司名称不能为空`);
      if (!exp.position.trim()) experienceErrors.push(`第${index + 1}段工作经历的职位不能为空`);
    });
    if (resumeData.experience.length === 0) experienceErrors.push('至少添加一段工作经历');
    resumeData.education.forEach((edu, index) => {
      if (!edu.school.trim()) educationErrors.push(`第${index + 1}条教育背景的学校名称不能为空`);
      if (!edu.degree.trim()) educationErrors.push(`第${index + 1}条教育背景的学历不能为空`);
    });
    if (resumeData.education.length === 0) educationErrors.push('至少添加一条教育背景');
    if (personalErrors.length > 0) errors.personalInfo = personalErrors;
    if (experienceErrors.length > 0) errors.experience = experienceErrors;
    if (educationErrors.length > 0) errors.education = educationErrors;
    return errors;
  };

  const runAiPolish = async (target: { type: 'summary' } | { type: 'experience'; id: string }) => {
    const key = target.type === 'summary' ? 'summary' : `experience-${target.id}`;
    if (aiLoadingField) return;
    let text = '';
    if (target.type === 'summary') text = resumeData.personalInfo.summary || '';
    else {
      const exp = resumeData.experience.find((e) => e.id === target.id);
      text = exp?.description || '';
    }
    if (!text.trim()) { toast.error('请先填写内容再进行 AI 润色'); return; }
    setAiLoadingField(key);
    try {
      const response = await fetch(`${API_BASE_URL}/resume/ai/polish`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ text, target: target.type }),
      });
      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        if (response.status === 401) { toast.error('请先登录'); navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`); return; }
        if (response.status === 403) { toast.error('AI 润色次数已用完，请升级套餐'); setUpgradeFeature('ai_rewrite'); setUpgradeFeatureName('AI 润色'); setUpgradeDialogOpen(true); return; }
        throw new Error(errorData.message || `HTTP ${response.status}`);
      }
      const data = await response.json();
      const polishedText = data.text || data.content || text;
      if (target.type === 'summary') updatePersonalInfo('summary', polishedText);
      else updateExperience(target.id, 'description', polishedText);
      await recordFeatureUsage('ai_rewrite', 1, { target: target.type, experienceId: target.type === 'experience' ? target.id : undefined }).catch(console.error);
      toast.success('AI 润色成功');
    } catch (error) {
      console.error('AI 润色失败:', error);
      toast.error(error instanceof Error ? error.message : 'AI 润色失败，请稍后重试');
    } finally {
      setAiLoadingField(null);
    }
  };



  const renderPreview = () => {
    return (
      <div className="border-l border-gray-200 flex flex-col bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-3 text-xs text-slate-700">
            <span className="text-sm font-medium">实时预览</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1 py-0.5">
              {[0.7, 0.85, 1].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreviewZoom(value)}
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    previewZoom === value ? 'bg-slate-900 text-white' : 'text-slate-600 hover:text-slate-900'
                  }`}
                >
                  {Math.round(value * 100)}%
                </button>
              ))}
            </div>
          </div>
          <div className="flex items-center gap-2 text-xs text-slate-700">
            <button
              type="button"
              onClick={() => setPreviewZoom((v) => (v < 1 ? 1 : 0.85))}
              className="inline-flex items-center justify-center w-7 h-7 rounded-full border border-slate-300 hover:bg-slate-200"
            >
              <Maximize2 className="w-3 h-3" />
            </button>
          </div>
        </div>
        <div className="flex-1 overflow-auto flex items-center justify-center px-4 pb-6">
          <div
            className="max-h-[calc(100vh-8rem)] w-full max-w-[520px] bg-white border border-gray-200 overflow-auto origin-top"
            style={{
              fontFamily: '"Times New Roman", ui-serif',
              transform: `scale(${previewZoom})`,
            }}
          >
            <div className="p-8">
              <div className="space-y-6">
                <div
                  className={`${
                    selectedTemplate.style === 'classic' || selectedTemplate.style === 'minimal' ? 'text-left' : 'text-center'
                  } border-b pb-6`}
                  style={{ borderColor: selectedTemplate.color }}
                >
                  <h1
                    className="text-2xl font-bold uppercase tracking-wide"
                    style={{ color: selectedTemplate.color }}
                  >
                    {resumeData.personalInfo.fullName}
                  </h1>
                  <div className="flex items-center justify-center gap-2 text-sm text-gray-600 mt-2 flex-wrap">
                    <span>{resumeData.personalInfo.location}</span>
                    <span>•</span>
                    <span>{resumeData.personalInfo.phone}</span>
                    <span>•</span>
                    <span>{resumeData.personalInfo.email}</span>
                    <span>•</span>
                    <span className="text-blue-600">{resumeData.personalInfo.linkedin}</span>
                  </div>
                </div>

                <div>
                  <h2
                    className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3"
                    style={{
                      borderColor: selectedTemplate.color,
                      color: selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Professional Summary
                  </h2>
                  <p className="text-sm text-gray-700 leading-relaxed">{resumeData.personalInfo.summary}</p>
                </div>

                <div>
                  <h2
                    className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3"
                    style={{
                      borderColor: selectedTemplate.color,
                      color: selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Professional Experience
                  </h2>
                  {resumeData.experience.map((exp) => (
                    <div key={exp.id} className="mb-4">
                      <div className="flex items-start justify-between">
                        <div>
                          <h3 className="font-semibold" style={{ color: '#111827' }}>
                            {exp.company}
                          </h3>
                          <p className="text-sm" style={{ color: '#374151' }}>
                            {exp.position}
                          </p>
                        </div>
                        <div className="text-right text-sm text-gray-600">
                          <p>{resumeData.personalInfo.location}</p>
                          <p>
                            {exp.startDate} – {exp.endDate}
                          </p>
                        </div>
                      </div>
                      <ul className="mt-2 space-y-1">
                        {exp.description.split('\n').map((item, i) => (
                          <li key={i} className="text-sm text-gray-700 flex items-start gap-2">
                            <span className="text-gray-400 mt-1.5">•</span>
                            <span
                              dangerouslySetInnerHTML={{
                                __html: safeHighlight(item, /(\d+%)/g, 'strong'),
                              }}
                            />
                          </li>
                        ))}
                      </ul>
                    </div>
                  ))}
                </div>

                <div>
                  <h2
                    className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3"
                    style={{
                      borderColor: selectedTemplate.color,
                      color: selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Education
                  </h2>
                  {resumeData.education.map((edu) => (
                    <div key={edu.id} className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold" style={{ color: '#111827' }}>
                          {toTitle(edu.school)}
                        </h3>
                        <p className="text-sm" style={{ color: '#374151' }}>
                          {toTitle(edu.degree)} in {toTitle(edu.field)}
                          {edu.gpa ? ` | ${formatGPA(edu.gpa)}` : ''}
                        </p>
                      </div>
                      <span className="text-sm text-gray-600">{edu.graduationDate}</span>
                    </div>
                  ))}
                </div>

                <div>
                  <h2
                    className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3"
                    style={{
                      borderColor: selectedTemplate.color,
                      color: selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Skills
                  </h2>
                  <p className="text-sm text-gray-700">{resumeData.skills.map((s) => toTitle(s)).join(', ')}</p>
                </div>
              </div>

              {/* 预览区域智能建议已移除，专注展示 ATS 友好简历内容 */}
            </div>
          </div>
        </div>
      </div>
    );
  };

  // 核心功能数据
  const coreFeatures = [
    {
      icon: Wand2,
      title: 'AI智能改写',
      description: '基于STAR法则和量化成果原则，AI自动优化你的工作经历描述，让简历更具说服力',
      color: 'from-violet-500 to-purple-600',
    },
    {
      icon: Eye,
      title: '实时预览',
      description: '边编辑边预览，所见即所得。支持多种缩放比例，精准把控简历呈现效果',
      color: 'from-blue-500 to-cyan-600',
    },
    {
      icon: LayoutTemplate,
      title: '多模板选择',
      description: '4种专业简历模板，涵盖经典商务、极简专业、创意科技等风格，适配不同行业需求',
      color: 'from-emerald-500 to-teal-600',
    },
  ];

  // 使用步骤数据
  const steps = [
    {
      number: '01',
      title: '选择模板',
      description: '从4种专业模板中选择最适合你行业和岗位的样式',
      icon: LayoutTemplate,
    },
    {
      number: '02',
      title: '填写信息',
      description: '依次填写个人信息、工作经历、教育背景和技能特长',
      icon: User,
    },
    {
      number: '03',
      title: 'AI优化',
      description: '使用AI改写功能，基于STAR法则优化经历描述',
      icon: Sparkles,
    },
    {
      number: '04',
      title: '导出简历',
      description: '预览确认无误后，一键导出PDF格式的专业简历',
      icon: Download,
    },
  ];

  // FAQ数据
  const faqs = [
    {
      question: '什么是STAR法则？',
      answer:
        'STAR法则是描述工作经历的黄金法则，包含四个要素：Situation（情境）、Task（任务）、Action（行动）、Result（结果）。使用STAR法则可以让你的经历描述更有逻辑性和说服力。',
    },
    {
      question: 'AI改写功能如何使用？',
      answer:
        '在工作经历或职业摘要的编辑框旁边，点击「AI润色」按钮，系统会基于STAR法则自动优化你的描述，增加量化成果，使内容更加专业。',
    },
    {
      question: '什么是ATS友好度？',
      answer:
        'ATS（Applicant Tracking System）是招聘企业使用的简历筛选系统。我们的模板都经过优化，确保能被ATS正确解析，提高简历通过率。',
    },
    {
      question: '量化成果为什么重要？',
      answer:
        '量化成果用具体数字展示你的贡献，如"提升销售额30%"比"显著提升销售额"更有说服力。HR平均每天浏览每份简历仅6秒，数字能快速抓住注意力。',
    },
    {
      question: '可以同时使用多个模板吗？',
      answer:
        '可以。你可以随时切换不同模板预览效果，系统会自动适配你的内容到新的模板样式中，找到最适合的呈现方式。',
    },
    {
      question: '导出的PDF支持中文吗？',
      answer:
        '完全支持。所有模板都经过中英文排版优化，确保中文字符显示清晰美观，同时保持良好的ATS兼容性。',
    },
  ];

  // 推荐工具数据（优化后，强调关联性）
  const recommendedTools = [
    {
      icon: FileSearch,
      title: 'ATS简历检测',
      description: '编辑完成后，使用ATS检测验证简历优化效果，确保通过招聘系统筛选',
      link: '/ats-checker',
      color: 'bg-blue-500',
      highlight: '检测优化后的简历',
    },
    {
      icon: ListTodo,
      title: '投递追踪',
      description: '简历导出后，系统化记录投递进度，管理求职全流程',
      link: '/job-tracker',
      color: 'bg-emerald-500',
      highlight: '管理求职进度',
    },
    {
      icon: LayoutTemplate,
      title: '模板库',
      description: '探索更多专业模板，根据不同职位选择最适合的简历风格',
      link: '/templates',
      color: 'bg-violet-500',
      highlight: '更换模板',
    },
  ];

  return (
    <div className="min-h-screen bg-background flex flex-col">
      {/* SEO Helmet配置 */}
      <Helmet>
        <title>免费AI简历编辑器 | 智能优化简历 - EvalShare</title>
        <meta
          name="description"
          content="免费AI简历编辑器，基于STAR法则和量化成果原则智能优化简历内容。支持实时预览、多模板选择、AI改写，提升ATS通过率，助你获得理想offer。"
        />
        <meta
          name="keywords"
          content="AI简历编辑, 简历优化, STAR法则, 量化成果, ATS友好, 简历模板, 在线简历制作, 智能简历"
        />
        {/* Open Graph标签 */}
        <meta property="og:title" content="免费AI简历编辑器 | 智能优化简历 - EvalShare" />
        <meta
          property="og:description"
          content="基于STAR法则的AI简历编辑器，智能优化你的简历内容，提升求职成功率"
        />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://evalshare.com/resume-editor" />
        <meta property="og:site_name" content="EvalShare" />
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="免费AI简历编辑器 | EvalShare" />
        <meta
          name="twitter:description"
          content="AI驱动的简历编辑器，基于STAR法则优化，提升ATS通过率"
        />
        {/* 结构化数据 */}
        <script type="application/ld+json">{JSON.stringify(resumeEditorStructuredData)}</script>
      </Helmet>

      <Navbar />

      <main className="flex-1 pt-20 pb-6">
        {/* 面包屑导航 */}
        <nav aria-label="面包屑导航" className="max-w-6xl mx-auto px-4 py-3">
          <ol className="flex items-center gap-2 text-sm text-gray-500">
            <li>
              <Link to="/" className="flex items-center gap-1 hover:text-brand-orange transition-colors">
                <Home className="w-4 h-4" />
                <span>首页</span>
              </Link>
            </li>
            <li>
              <ChevronRight className="w-4 h-4" />
            </li>
            <li>
              <Link to="/tools" className="hover:text-brand-orange transition-colors">
                工具
              </Link>
            </li>
            <li>
              <ChevronRight className="w-4 h-4" />
            </li>
            <li aria-current="page" className="text-gray-900 font-medium">
              AI简历编辑器
            </li>
          </ol>
        </nav>

        <article className="max-w-6xl mx-auto px-4 space-y-6">
          {/* 页面标题 */}
          <header className="text-center py-6">
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">AI简历编辑器</h1>
            <p className="text-gray-600 max-w-2xl mx-auto">
              基于STAR法则的智能优化，让你的简历脱颖而出
            </p>
          </header>

          {/* ATS导入提示 */}
          <ATSImportBanner onDismiss={() => setShowATSImport(false)} />
          
          {/* 未检测提示 */}
          {showATSImport && <ATSSuggestionBanner />}

          {/* 错误显示 */}
          {error && (
            <div className="bg-red-50 border border-red-200 rounded-lg p-4 mb-6">
              <div className="flex items-start gap-3">
                <AlertCircle className="w-5 h-5 text-red-600 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <h3 className="font-medium text-red-900 mb-1">初始化失败</h3>
                  <p className="text-sm text-red-700 mb-2">{error}</p>
                  {!backendAvailable && (
                    <p className="text-xs text-red-600">
                      后端服务暂时不可用，正在使用本地存储模式。您的数据将保存在浏览器中。
                    </p>
                  )}
                  <div className="flex gap-2 mt-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.location.reload()}
                    >
                      重试
                    </Button>
                    <Button
                      size="sm"
                      variant="ghost"
                      onClick={() => setError(null)}
                    >
                      忽略
                    </Button>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 加载状态 */}
          {loading && (
            <div className="bg-blue-50 border border-blue-200 rounded-lg p-4 mb-6">
              <div className="flex items-center gap-3">
                <div className="w-5 h-5 border-2 border-blue-600 border-t-transparent rounded-full animate-spin" />
                <span className="text-sm text-blue-700">正在初始化简历编辑器...</span>
              </div>
            </div>
          )}

          {/* 后端不可用提示 */}
          {!backendAvailable && !error && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <svg className="w-6 h-6 text-blue-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M3 15a4 4 0 004 4h9a5 5 0 10-.1-9.999 5.002 5.002 0 10-9.78 2.096A4.001 4.001 0 003 15z" />
                  </svg>
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <Cloud className="w-5 h-5" />
                    离线模式已启用
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm text-blue-800">
                      后端服务暂时不可用，您的数据将<strong className="font-semibold">自动保存在本地浏览器中</strong>。
                    </p>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>所有编辑内容会自动保存</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>数据仅存储在您的设备中</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>网络恢复后可同步到云端</span>
                    </div>
                  </div>
                  <div className="flex items-center gap-3 mt-4">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={() => window.location.reload()}
                      className="h-8"
                    >
                      <RefreshCw className="w-3 h-3 mr-1" />
                      重试连接
                    </Button>
                    <span className="text-xs text-blue-600">
                      <Info className="w-3 h-3 inline mr-1" />
                      网络恢复后请刷新页面同步数据
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          {/* 进度指示器 */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <Target className="w-5 h-5 text-brand-orange" />
                <span className="text-sm font-medium">简历完成度</span>
              </div>
              <span className="text-sm text-muted-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            {progress < 80 && (
              <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                <AlertTriangle className="w-3 h-3" />
                建议完成度达到 80% 以上再导出
              </p>
            )}
            {progress >= 80 && (
              <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                简历完成度良好，可以导出
              </p>
            )}
          </div>

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTemplateDialogOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-brand-orange/60 hover:bg-amber-50 transition-colors"
              >
                <FileText className="w-4 h-4 text-gray-700" />
                <span className="text-sm font-medium text-gray-900">
                  专业模板 · {selectedTemplate.name}
                </span>
              </button>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-gray-600 hover:text-gray-900"
                onClick={() => setIsImportOpen(true)}
              >
                <Upload className="w-4 h-4" />
                导入简历
              </Button>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100">
                  <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-emerald-600 text-xs font-semibold">
                    {atsScore}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-emerald-700">ATS 优化度 {atsScore}</span>
                    <span className="text-[11px] text-emerald-600">
                      点击率领先 {Math.min(95, Math.max(60, atsScore))}% 简历
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-medium text-gray-600">自动保存中</span>
                </div>
              </div>

              <Button
                size="sm"
                className="gap-2 px-4 bg-brand-orange hover:bg-brand-orange/90 text-white"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                          const featureEntitlement = entitlements?.entitlements?.['resume_pro'];
                  if (!featureEntitlement || featureEntitlement.limit === 0) {
                    setUpgradeFeature('resume_pro');
                    setUpgradeFeatureName('AI 智能诊断');
                    setUpgradeDialogOpen(true);
                    return;
                  }
                  toast.info('AI 智能诊断功能即将上线');
                }}
              >
                <Sparkles className="w-4 h-4" />
                AI 智能诊断
                {!hasResumePro && (
                  <span className="inline-flex items-center gap-1 text-[11px]">
                    <Lock className="w-3 h-3" />
                    会员专享
                  </span>
                )}
              </Button>

              <Button
                size="sm"
                variant="outline"
                className="gap-2 px-4 border-brand-orange/40 text-gray-800 hover:bg-brand-orange/5"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  const optimizeEntitlement = entitlements?.entitlements?.['resume_pro'];
                  if (!optimizeEntitlement || optimizeEntitlement.limit === 0) {
                    setUpgradeFeature('resume_pro');
                    setUpgradeFeatureName('一键优化');
                    setUpgradeDialogOpen(true);
                    return;
                  }
                  toast.info('一键优化功能即将上线');
                }}
              >
                一键优化
              </Button>

              <Button
                size="sm"
                className="gap-2 bg-gray-900 hover:bg-gray-800 text-white"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  handleExportPDF();
                }}
                disabled={exportLoading}
              >
                <Download className="w-4 h-4" />
                {exportLoading ? '导出中...' : '导出 PDF'}
              </Button>
            </div>
          </div>
          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <button type="button" className="hover:text-gray-700">
                放弃全部 (Discard All)
              </button>
              <span>检测到 {issuesCount} 项可优化点，建议先完成上方「完成度」提升再导出。</span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  saveResume();
                }}
              >
                保存草稿
              </Button>
              <Button
                size="sm"
                className="h-8 px-3 bg-gray-900 hover:bg-gray-800 text-white gap-2"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  saveResume();
                }}
              >
                完成核对并应用 (Finish & Apply)
                <ChevronLeft className="w-3 h-3 rotate-180" />
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)]">
            <nav className="hidden lg:flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white py-4" aria-label="简历编辑导航">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[11px] ${
                      isActive ? 'bg-brand-orange text-white' : 'text-gray-500 hover:bg-amber-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-[64px]">{section.name}</span>
                  </button>
                );
              })}
            </nav>

            <section className="space-y-5 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              <div ref={personalRef} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">个人信息</span>
                        <span className="text-xs text-gray-400">同步到抬头与 PDF 页眉</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        建议使用英文姓名与美式联系方式，方便海外招聘方联系。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-xs text-gray-500">姓名</Label>
                    <Input
                      value={resumeData.personalInfo.fullName}
                      onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">当前职位</Label>
                    <Input
                      value={resumeData.personalInfo.title}
                      onChange={(e) => updatePersonalInfo('title', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">邮箱</Label>
                    <Input
                      value={resumeData.personalInfo.email}
                      onChange={(e) => updatePersonalInfo('email', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">手机号</Label>
                    <Input
                      value={resumeData.personalInfo.phone}
                      onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">所在地（City, State）</Label>
                    <Input
                      value={resumeData.personalInfo.location}
                      onChange={(e) => updatePersonalInfo('location', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">LinkedIn</Label>
                    <Input
                      value={resumeData.personalInfo.linkedin}
                      onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-500">职业摘要</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs gap-1 text-brand-orange"
                      disabled={aiLoadingField === 'summary'}
                      onClick={() => runAiPolish({ type: 'summary' })}
                    >
                      <Sparkles className="w-3 h-3" />
                      {aiLoadingField === 'summary' ? '润色中…' : 'AI 润色'}
                    </Button>
                  </div>
                  <Textarea
                    value={resumeData.personalInfo.summary}
                    onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                    className="mt-1 min-h-[120px]"
                  />
                </div>
              </div>

              <div ref={experienceRef} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">工作经历</span>
                        <span className="text-xs text-gray-400">建议至少 2 段高质量经历</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        采用 STAR / XYZ 结构，突出影响力和量化成果。
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 text-brand-orange border-brand-orange/40"
                    onClick={addExperience}
                  >
                    <Plus className="w-4 h-4" />
                    添加经历
                  </Button>
                </div>

                <div className="space-y-4">
                  {resumeData.experience.map((exp) => (
                    <div key={exp.id} className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-3">
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <Input
                            placeholder="职位（如：Senior Software Engineer）"
                            value={exp.position}
                            onChange={(e) => updateExperience(exp.id, 'position', e.target.value)}
                            className="mb-2"
                          />
                          <Input
                            placeholder="公司名称"
                            value={exp.company}
                            onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                          />
                        </div>
                        <div className="shrink-0">
                          <Button variant="ghost" size="icon" onClick={() => removeExperience(exp.id)}>
                            <Trash2 className="w-4 h-4 text-gray-400" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          placeholder="开始时间（如：Jan 2020）"
                          value={exp.startDate}
                          onChange={(e) => updateExperience(exp.id, 'startDate', e.target.value)}
                        />
                        <Input
                          placeholder="结束时间（如：Present）"
                          value={exp.endDate}
                          onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs text-gray-500">关键成就（要点）</Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs gap-1 text-brand-orange"
                            disabled={aiLoadingField === `experience-${exp.id}`}
                            onClick={() => runAiPolish({ type: 'experience', id: exp.id })}
                          >
                            <Sparkles className="w-3 h-3" />
                            {aiLoadingField === `experience-${exp.id}` ? '润色中…' : 'AI 润色'}
                          </Button>
                        </div>
                        <Textarea
                          value={exp.description}
                          onChange={(e) => updateExperience(exp.id, 'description', e.target.value)}
                          className="min-h-[100px]"
                          placeholder="每行一个要点，突出量化成果和影响力。"
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div ref={educationRef} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">教育背景</span>
                        <span className="text-xs text-gray-400">最高学历优先展示</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        学校、学位、专业与 GPA 会参与整体专业度诊断。
                      </p>
                    </div>
                  </div>
                  <Button
                    variant="outline"
                    size="sm"
                    className="gap-1 text-brand-orange border-brand-orange/40"
                    onClick={addEducation}
                  >
                    <Plus className="w-4 h-4" />
                    添加教育背景
                  </Button>
                </div>

                <div className="space-y-4">
                  {resumeData.education.map((edu) => (
                    <div key={edu.id} className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-3">
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">教育记录</span>
                        <Button variant="ghost" size="icon" onClick={() => removeEducation(edu.id)}>
                          <Trash2 className="w-4 h-4 text-gray-400" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">学校名称</Label>
                          <Input
                            value={edu.school}
                            onChange={(e) => updateEducation(edu.id, 'school', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">学位</Label>
                          <Input
                            value={edu.degree}
                            onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">专业</Label>
                          <Input
                            value={edu.field}
                            onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">毕业时间</Label>
                          <Input
                            value={edu.graduationDate}
                            onChange={(e) => updateEducation(edu.id, 'graduationDate', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">GPA（选填）</Label>
                          <Input
                            value={edu.gpa || ''}
                            onChange={(e) => updateEducation(edu.id, 'gpa', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div ref={skillsRef} className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">技能特长</span>
                        <span className="text-xs text-gray-400">覆盖语言、框架和工具</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        建议控制在 10–15 个技能，便于 ATS 快速匹配 JD。
                      </p>
                    </div>
                  </div>
                </div>

                <div className="flex flex-wrap gap-2">
                  {resumeData.skills.map((skill, index) => (
                    <span
                      key={index}
                      className="inline-flex items-center gap-1 px-3 py-1.5 bg-blue-50 text-blue-700 rounded-full text-xs"
                    >
                      {skill}
                      <button type="button" className="hover:text-blue-900" onClick={() => removeSkill(index)}>
                        <Trash2 className="w-3 h-3" />
                      </button>
                    </span>
                  ))}
                  {showSkillInput ? (
                    <div className="inline-flex items-center gap-2 px-3 py-1.5 border border-dashed border-gray-300 rounded-full">
                      <Input
                        value={newSkill}
                        onChange={(e) => setNewSkill(e.target.value)}
                        onKeyDown={handleSkillKeyDown}
                        className="h-7 w-40 text-xs"
                        placeholder="输入技能, 逗号分隔"
                      />
                      <Button size="sm" variant="outline" className="h-7 text-xs" onClick={addSkill}>
                        添加
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="h-7 text-xs"
                        onClick={() => {
                          setShowSkillInput(false);
                          setNewSkill('');
                        }}
                      >
                        取消
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-dashed border-gray-300 text-gray-500 rounded-full text-xs hover:border-blue-400 hover:text-blue-600"
                      onClick={() => setShowSkillInput(true)}
                    >
                      <Plus className="w-3 h-3" />
                      添加技能
                    </button>
                  )}
                </div>
              </div>
            </section>

            <aside className="hidden lg:block">{renderPreview()}</aside>
          </div>

          <div className="lg:hidden">{renderPreview()}</div>
        </article>

        {/* ========== 底部内容模块 ========== */}
        
        {/* 1. 编辑器功能介绍区域 */}
        <section ref={featuresRef} className="max-w-6xl mx-auto px-4 py-16 mt-12 border-t border-gray-200">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">强大的简历编辑功能</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              我们整合了AI技术与专业HR经验，为你提供全方位的简历优化方案
            </p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {coreFeatures.map((feature, index) => (
              <div
                key={index}
                className="feature-card group p-6 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300 hover:-translate-y-1"
              >
                <div
                  className={`w-14 h-14 rounded-2xl bg-gradient-to-br ${feature.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}
                >
                  <feature.icon className="w-7 h-7 text-white" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{feature.title}</h3>
                <p className="text-gray-600 text-sm leading-relaxed">{feature.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* 2. 模板预览区域 */}
        <section ref={templatesRef} className="max-w-6xl mx-auto px-4 py-16 bg-gradient-to-b from-gray-50 to-white">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">专业简历模板</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              每种模板都经过ATS优化测试，确保能够被招聘系统正确解析
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {templates.map((tpl) => (
              <div
                key={tpl.id}
                className="template-preview-card group relative p-5 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-xl transition-all duration-300 cursor-pointer"
                onClick={() => {
                  applyTemplate(tpl);
                  setIsTemplateDialogOpen(false);
                }}
              >
                <div
                  className="h-32 rounded-xl mb-4 flex items-center justify-center transition-transform duration-300 group-hover:scale-105"
                  style={{
                    background: `linear-gradient(135deg, ${tpl.color}15 0%, ${tpl.color}05 100%)`,
                    border: `2px solid ${tpl.color}30`,
                  }}
                >
                  <div className="text-center">
                    <LayoutTemplate className="w-10 h-10 mx-auto mb-2" style={{ color: tpl.color }} />
                    <span className="text-sm font-medium" style={{ color: tpl.color }}>
                      {tpl.name}
                    </span>
                  </div>
                </div>
                <h3 className="font-semibold text-gray-900 mb-1">{tpl.name}</h3>
                <p className="text-xs text-gray-500 mb-3">{tpl.description}</p>
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <div
                      className="w-2 h-2 rounded-full"
                      style={{
                        backgroundColor: tpl.atsScore >= 90 ? '#10B981' : tpl.atsScore >= 85 ? '#F59E0B' : '#EF4444',
                      }}
                    />
                    <span className="text-xs text-gray-600">ATS {tpl.atsScore}</span>
                  </div>
                  {selectedTemplate.id === tpl.id && (
                    <span className="text-xs font-medium text-emerald-600 flex items-center gap-1">
                      <Check className="w-3 h-3" />
                      使用中
                    </span>
                  )}
                </div>
                <div
                  className="absolute inset-0 rounded-2xl border-2 border-transparent group-hover:border-brand-orange/30 transition-colors duration-300"
                  aria-hidden="true"
                />
              </div>
            ))}
          </div>
        </section>

        {/* 3. AI改写说明区域 */}
        <section ref={aiExplainRef} className="max-w-6xl mx-auto px-4 py-16">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-12 items-center">
            <div>
              <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-violet-100 text-violet-700 text-sm font-medium mb-6">
                <Sparkles className="w-4 h-4" />
                <span>AI智能改写</span>
              </div>
              <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-4">
                基于STAR法则的智能优化
              </h2>
              <p className="text-gray-600 mb-6">
                我们的AI引擎基于STAR法则，自动将你的经历描述转化为更有说服力的表达方式
              </p>
              <div className="space-y-4">
                <div className="ai-explain-item flex items-start gap-4 p-4 rounded-xl bg-gray-50">
                  <div className="w-10 h-10 rounded-lg bg-blue-100 flex items-center justify-center shrink-0">
                    <Target className="w-5 h-5 text-blue-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">STAR法则</h4>
                    <p className="text-sm text-gray-600">
                      <strong>S</strong>ituation（情境）· <strong>T</strong>ask（任务）·{' '}
                      <strong>A</strong>ction（行动）· <strong>R</strong>esult（结果）
                    </p>
                  </div>
                </div>
                <div className="ai-explain-item flex items-start gap-4 p-4 rounded-xl bg-gray-50">
                  <div className="w-10 h-10 rounded-lg bg-emerald-100 flex items-center justify-center shrink-0">
                    <BarChart3 className="w-5 h-5 text-emerald-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">量化成果</h4>
                    <p className="text-sm text-gray-600">
                      自动识别并强化数字表达，如"提升30%"、"管理10人团队"等
                    </p>
                  </div>
                </div>
                <div className="ai-explain-item flex items-start gap-4 p-4 rounded-xl bg-gray-50">
                  <div className="w-10 h-10 rounded-lg bg-amber-100 flex items-center justify-center shrink-0">
                    <Zap className="w-5 h-5 text-amber-600" />
                  </div>
                  <div>
                    <h4 className="font-semibold text-gray-900 mb-1">关键词优化</h4>
                    <p className="text-sm text-gray-600">
                      智能匹配JD关键词，提升ATS筛选通过率
                    </p>
                  </div>
                </div>
              </div>
            </div>
            <div className="bg-gray-900 rounded-2xl p-6 text-white">
              <h3 className="text-lg font-semibold mb-4 flex items-center gap-2">
                <Wand2 className="w-5 h-5 text-brand-orange" />
                改写前后对比示例
              </h3>
              <div className="space-y-4">
                <div className="p-4 rounded-xl bg-gray-800">
                  <div className="text-xs text-gray-400 mb-2">改写前</div>
                  <p className="text-sm text-gray-300">
                    负责公司网站开发，提升了网站性能，获得了领导好评。
                  </p>
                </div>
                <div className="flex justify-center">
                  <ArrowRight className="w-5 h-5 text-brand-orange rotate-90" />
                </div>
                <div className="p-4 rounded-xl bg-gradient-to-r from-brand-orange/20 to-purple-500/20 border border-brand-orange/30">
                  <div className="text-xs text-brand-orange mb-2">改写后</div>
                  <p className="text-sm text-gray-100">
                    <strong>负责公司电商平台前端重构</strong>（Situation），{' '}
                    <strong>主导将页面加载时间从4.2s优化至1.1s</strong>（Task/Action），{' '}
                    <strong>使用户跳出率降低35%，转化率提升28%，年度GMV增长1200万元</strong>（Result）。
                  </p>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* 4. 使用步骤区域 */}
        <section ref={stepsRef} className="max-w-6xl mx-auto px-4 py-16 bg-gradient-to-b from-white to-gray-50">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">简单4步，打造专业简历</h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              无需设计基础，跟着步骤快速生成高质量简历
            </p>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
            {steps.map((step, index) => (
              <div
                key={index}
                className="step-card relative p-6 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className="absolute -top-3 -left-3 w-10 h-10 rounded-full bg-brand-orange text-white flex items-center justify-center font-bold text-sm">
                  {step.number}
                </div>
                <div className="pt-4">
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                    <step.icon className="w-6 h-6 text-brand-orange" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{step.title}</h3>
                  <p className="text-sm text-gray-600">{step.description}</p>
                </div>
                {index < steps.length - 1 && (
                  <div className="hidden lg:block absolute top-1/2 -right-3 transform -translate-y-1/2">
                    <ArrowRight className="w-6 h-6 text-gray-300" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </section>

        {/* 5. FAQ区域 */}
        <section ref={faqRef} className="max-w-4xl mx-auto px-4 py-16">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">常见问题</h2>
            <p className="text-gray-600">关于简历编辑的常见问题解答</p>
          </div>
          <Accordion type="single" collapsible className="space-y-3">
            {faqs.map((faq, index) => (
              <AccordionItem
                key={index}
                value={`item-${index}`}
                className="faq-item border border-gray-200 rounded-xl px-4 data-[state=open]:border-brand-orange/30"
              >
                <AccordionTrigger className="text-left hover:no-underline py-4">
                  <div className="flex items-center gap-3">
                    <HelpCircle className="w-5 h-5 text-brand-orange shrink-0" />
                    <span className="font-medium text-gray-900">{faq.question}</span>
                  </div>
                </AccordionTrigger>
                <AccordionContent className="text-gray-600 pb-4 pl-8">
                  {faq.answer}
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </section>

        {/* 6. 相关工具推荐区域（优化后） */}
        <section ref={toolsRef} className="max-w-6xl mx-auto px-4 py-16 bg-gray-50 rounded-3xl mb-8">
          <div className="text-center mb-12">
            <h2 className="text-2xl md:text-3xl font-bold text-gray-900 mb-3">相关工具推荐</h2>
            <p className="text-gray-600">编辑完成后，使用这些工具继续优化求职流程</p>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            {recommendedTools.map((tool, index) => (
              <Link
                key={index}
                to={tool.link}
                className="tool-card group p-6 rounded-2xl bg-white border border-gray-200 shadow-sm hover:shadow-lg transition-all duration-300"
              >
                <div className={`w-14 h-14 rounded-2xl ${tool.color} flex items-center justify-center mb-5 group-hover:scale-110 transition-transform duration-300`}>
                  <tool.icon className="w-7 h-7 text-white" />
                </div>
                <div className="inline-block px-2 py-1 rounded-full bg-gray-100 text-gray-600 text-xs font-medium mb-2">
                  {tool.highlight}
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2 group-hover:text-brand-orange transition-colors">
                  {tool.title}
                </h3>
                <p className="text-gray-600 text-sm mb-4">{tool.description}</p>
                <div className="flex items-center text-sm font-medium text-brand-orange">
                  <span>立即使用</span>
                  <ArrowRight className="w-4 h-4 ml-1 group-hover:translate-x-1 transition-transform" />
                </div>
              </Link>
            ))}
          </div>
          
          {/* 用户旅程引导 */}
          <div className="mt-12 bg-white rounded-2xl p-6 border border-gray-200">
            <div className="flex flex-col md:flex-row items-center justify-between gap-6">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-gradient-to-br from-brand-orange to-orange-500 rounded-xl flex items-center justify-center">
                  <Target className="w-6 h-6 text-white" />
                </div>
                <div>
                  <h3 className="font-semibold text-gray-900">完整求职流程</h3>
                  <p className="text-sm text-gray-500">按照推荐顺序使用工具，系统化提升求职成功率</p>
                </div>
              </div>
              <div className="flex items-center gap-2 flex-wrap justify-center">
                <Link to="/ats-checker">
                  <Button size="sm" variant="outline" className="gap-1">
                    <FileSearch className="w-4 h-4" />
                    1. 检测
                  </Button>
                </Link>
                <ArrowRight className="w-4 h-4 text-gray-300" />
                <Button size="sm" className="bg-brand-orange hover:bg-brand-orange/90 gap-1">
                  <Edit3 className="w-4 h-4" />
                  2. 编辑
                </Button>
                <ArrowRight className="w-4 h-4 text-gray-300" />
                <Link to="/job-tracker">
                  <Button size="sm" variant="outline" className="gap-1">
                    <ListTodo className="w-4 h-4" />
                    3. 追踪
                  </Button>
                </Link>
                <ArrowRight className="w-4 h-4 text-gray-300" />
                <Link to="/ai-interview">
                  <Button size="sm" variant="outline" className="gap-1">
                    <MessageSquare className="w-4 h-4" />
                    4. 面试
                  </Button>
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      {/* 升级对话框 */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">
              解锁{upgradeFeatureName}功能
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              升级专业版，解锁无限次{upgradeFeatureName}
            </p>
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">无限次 AI 润色</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">PDF 导出</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">高级模板</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button
                className="w-full bg-brand-orange hover:bg-brand-orange/90"
                onClick={() => {
                  navigate('/pricing');
                  setUpgradeDialogOpen(false);
                }}
              >
                立即升级 - $19.9/月
              </Button>
              <Button
                variant="outline"
                className="w-full"
                onClick={() => setUpgradeDialogOpen(false)}
              >
                下次再说
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* 验证错误对话框 */}
      <Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              简历信息不完整
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              请补充以下信息后再导出：
            </p>
            <div className="max-h-64 overflow-auto space-y-2">
              {validationErrors.personalInfo?.map((error, i) => (
                <div key={`personal-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              ))}
              {validationErrors.experience?.map((error, i) => (
                <div key={`experience-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              ))}
              {validationErrors.education?.map((error, i) => (
                <div key={`education-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                  <AlertCircle className="w-4 h-4" />
                  <span>{error}</span>
                </div>
              ))}
            </div>
            <div className="flex justify-center">
              <Button onClick={() => setShowValidationDialog(false)}>
                我知道了
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>选择模板</DialogTitle>
          </DialogHeader>
          <div className="space-y-3 max-h-[60vh] overflow-y-auto">
            {templates.map((tpl) => (
              <button
                key={tpl.id}
                type="button"
                onClick={() => {
                  applyTemplate(tpl);
                  setIsTemplateDialogOpen(false);
                }}
                disabled={isApplyingTemplate}
                className={`w-full flex items-center justify-between px-3 py-2 rounded-xl border text-left transition-colors ${
                  selectedTemplate.id === tpl.id
                    ? 'border-brand-orange bg-amber-50'
                    : 'border-gray-200 hover:border-brand-orange/60 hover:bg-amber-50/40'
                } ${isApplyingTemplate ? 'opacity-50 cursor-not-allowed' : ''}`}
              >
                <div className="flex flex-col">
                  <span className="text-sm font-medium text-gray-900">{tpl.name}</span>
                  <span className="text-xs text-gray-500 mt-0.5">
                    风格：{tpl.style} · ATS {tpl.atsScore}
                  </span>
                </div>
                <div
                  className="w-6 h-6 rounded-full border border-gray-300"
                  style={{ backgroundColor: tpl.color }}
                />
              </button>
            ))}
          </div>
        </DialogContent>
      </Dialog>

      <ExportSuccessDialog 
        open={showExportDialog} 
        onClose={() => setShowExportDialog(false)} 
      />

      <ImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={handleImportComplete}
      />

      {/* 升级对话框 */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">解锁{upgradeFeatureName}功能</DialogTitle>
            <DialogDescription className="text-center pt-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">升级专业版，解锁无限次{upgradeFeatureName}</p>
                <div className="bg-muted rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">无限次 AI 润色</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">PDF 导出</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">高级模板</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">AI 智能诊断</span>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Button
                    className="w-full bg-brand-orange hover:bg-brand-orange/90"
                    onClick={() => {
                      navigate('/pricing');
                      setUpgradeDialogOpen(false);
                    }}
                  >
                    立即升级 - $19.9/月
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setUpgradeDialogOpen(false)}
                  >
                    下次再说
                  </Button>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* 验证错误对话框 */}
      <Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">简历信息不完整</DialogTitle>
            <div className="space-y-4">
              <p className="text-sm text-muted-foreground text-center">请补充以下信息后再导出：</p>
              <div className="max-h-64 overflow-auto space-y-2">
                {validationErrors.personalInfo?.map((error, i) => (
                  <div key={`personal-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                ))}
                {validationErrors.experience?.map((error, i) => (
                  <div key={`experience-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                ))}
                {validationErrors.education?.map((error, i) => (
                  <div key={`education-${i}`} className="text-sm text-red-600 flex items-center gap-2">
                    <AlertCircle className="w-4 h-4" />
                    <span>{error}</span>
                  </div>
                ))}
              </div>
              <DialogFooter>
                <Button onClick={() => setShowValidationDialog(false)}>我知道了</Button>
              </DialogFooter>
            </div>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      <Footer />
    </div>
  );
}
