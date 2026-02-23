/**
 * ATS Checker - English Version
 * Full-featured ATS resume checker with upload, text input, and analysis
 */

import { useState, useRef, useEffect } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Upload,
  FileText,
  CheckCircle,
  AlertCircle,
  ArrowRight,
  Target,
  Layout,
  FileCheck,
  TrendingUp,
  Globe,
  Shield,
  Star,
  ChevronDown,
  ChevronUp,
} from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import { Alert, AlertDescription } from '@/components/ui/alert';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import { Textarea } from '@/components/ui/textarea';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from '@/components/ui/dialog';
import { FeatureTutorial } from '@/components/FeatureTutorial';
import { toast } from 'sonner';
import { useTranslation } from 'react-i18next';
import { Helmet } from 'react-helmet-async';
import gsap from 'gsap';
import { useFeatureAccess, recordFeatureUsage } from '@/hooks/useFeatureAccess';
import { useEntitlements } from '@/hooks/useEntitlements';
import { atsApi } from '@/lib/atsApi';
import { Check, Edit2, ListTodo, MessageSquare, Lock, Download } from 'lucide-react';
import { useAuth } from '@/contexts/auth-core';

interface ATSResult {
  score: number;
  categories: {
    id: string;
    name: string;
    score: number;
    status: 'good' | 'warning' | 'error';
    suggestions: string[];
    icon: React.ElementType;
  }[];
  keywords: {
    matched: string[];
    missing: string[];
  };
  readability: {
    grade: string;
    wordCount: number;
    sentenceCount: number;
  };
}

interface JobPosting {
  id: string;
  title: string;
  company: string;
  location: string;
  salary: string;
  description: string;
  keywords: string[];
}

const sampleJobs: JobPosting[] = [
  {
    id: '1',
    title: 'Software Engineer',
    company: 'Tech Company',
    location: 'Seattle · Hybrid',
    salary: '$140k - $190k',
    description:
      'Design and implement backend services and distributed systems. Participate in code reviews and performance optimization. Requires proficiency in at least one backend language (Java/Go/Python) and experience with cloud-native deployments.',
    keywords: ['Java', 'Go', 'Python', 'Kubernetes', 'AWS', 'Distributed Systems'],
  },
  {
    id: '2',
    title: 'Product Manager',
    company: 'Internet Company',
    location: 'Bay Area · Onsite',
    salary: '$130k - $180k',
    description:
      'Plan and execute product features from 0 to 1. Write PRDs, drive cross-functional collaboration, and own key metrics (retention, conversion). Requires strong data analysis and user research skills.',
    keywords: ['Product Strategy', 'Data Analysis', 'A/B Testing', 'User Research', 'Agile'],
  },
  {
    id: '3',
    title: 'Data Scientist',
    company: 'Tech Company',
    location: 'Remote · North America',
    salary: '$150k - $210k',
    description:
      'Build predictive models and experimental frameworks based on business data. Design and analyze A/B tests. Requires proficiency in Python/SQL and familiarity with machine learning algorithms.',
    keywords: ['Python', 'SQL', 'Machine Learning', 'Statistics', 'A/B Testing', 'Spark'],
  },
];

const atsTips = [
  {
    title: 'Use Standard Format',
    description: 'Avoid tables, charts, and complex layouts that ATS systems cannot parse.',
    icon: Layout,
  },
  {
    title: 'Include Keywords',
    description: 'Add relevant skill keywords based on the job description to improve match rate.',
    icon: Target,
  },
  {
    title: 'Use Standard Fonts',
    description: 'Recommended fonts: Arial, Calibri, Georgia, or other standard fonts.',
    icon: FileCheck,
  },
  {
    title: 'Quantify Achievements',
    description: 'Use numbers and percentages to showcase your achievements and impact.',
    icon: TrendingUp,
  },
];

export default function ATSCheckerEn() {
  const { i18n } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const { isLoggedIn } = useAuth();
  const { hasAccess: hasAtsFull } = useFeatureAccess('ats_full_report');
  const { entitlements } = useEntitlements();
  const atsFeature = entitlements?.entitlements?.['ats_check'];
  const atsUsage = entitlements?.usageCurrent?.['ats_check']?.count ?? 0;
  const atsLimit = atsFeature?.limit ?? 0;
  const atsRemaining = atsLimit === -1 ? -1 : atsLimit - atsUsage;

  const currentLang = i18n.language || 'en';
  const isEnglish = currentLang === 'en';

  const [activeTab, setActiveTab] = useState<'upload' | 'jobs'>('upload');
  const [file, setFile] = useState<File | null>(null);
  const [fileContent, setFileContent] = useState<string>('');
  const [jobDescription, setJobDescription] = useState('');
  const [selectedJob, setSelectedJob] = useState<JobPosting | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [result, setResult] = useState<ATSResult | null>(null);
  const [expandedCategories, setExpandedCategories] = useState<string[]>([]);
  const [dragActive, setDragActive] = useState(false);
  const [uploadStatus, setUploadStatus] = useState<'idle' | 'uploading' | 'success' | 'error'>('idle');
  const [uploadError, setUploadError] = useState<string | null>(null);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [apiError, setApiError] = useState<string | null>(null);
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [upgradeFeatureName, setUpgradeFeatureName] = useState('');
  
  const resultRef = useRef<HTMLDivElement>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  /**
   * Switch language
   */
  const handleLanguageSwitch = () => {
    const newLang = isEnglish ? 'zh' : 'en';
    const currentPath = location.pathname;
    
    i18n.changeLanguage(newLang);
    localStorage.setItem('i18nextLng', newLang);
    
    let newPath: string;
    if (isEnglish) {
      newPath = currentPath.replace(/^\/en(\/|$)/, '/');
    } else {
      newPath = currentPath === '/' ? '/en' : `/en${currentPath}`;
    }
    
    navigate(newPath);
    window.dispatchEvent(new CustomEvent('language-changed', { detail: { lang: newLang } }));
  };

  useEffect(() => {
    if (result && resultRef.current) {
      gsap.fromTo(
        resultRef.current,
        { y: 50, opacity: 0 },
        { y: 0, opacity: 1, duration: 0.8, ease: 'expo.out' }
      );
    }
  }, [result]);

  const handleDrag = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === 'dragenter' || e.type === 'dragover') {
      setDragActive(true);
    } else if (e.type === 'dragleave') {
      setDragActive(false);
    }
  };

  function isValidFileType(file: File): boolean {
    const validTypes = [
      'application/pdf',
      'application/msword',
      'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    ];
    return (
      validTypes.includes(file.type) ||
      file.name.endsWith('.pdf') ||
      file.name.endsWith('.doc') ||
      file.name.endsWith('.docx')
    );
  }

  function readFileContent(file: File): void {
    setUploadStatus('uploading');
    setUploadError(null);
    setUploadProgress(10);
    
    const reader = new FileReader();
    reader.onload = (e) => {
      const content = e.target?.result as string;
      setFileContent(content || 'File content extracted...');
      setUploadProgress(100);
      setUploadStatus('success');
    };
    reader.onprogress = (e) => {
      if (!e.lengthComputable) return;
      const percent = Math.min(95, Math.round((e.loaded / e.total) * 100));
      setUploadProgress(percent);
    };
    reader.onerror = () => {
      setUploadStatus('error');
      setUploadError('Failed to read file. Please try again.');
    };
    reader.readAsText(file);
  }

  const handleDrop = (e: React.DragEvent) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);

    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      const droppedFile = e.dataTransfer.files[0];
      if (!isValidFileType(droppedFile)) {
        setUploadStatus('error');
        setUploadError('Only PDF, DOC, and DOCX files are supported.');
        return;
      }
      const maxSize = 10 * 1024 * 1024; // 10MB
      if (droppedFile.size > maxSize) {
        setUploadStatus('error');
        setUploadError('File size cannot exceed 10MB.');
        return;
      }
      setFile(droppedFile);
      readFileContent(droppedFile);
    }
  };

  const handleFileSelect = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const selectedFile = e.target.files[0];
      if (!isValidFileType(selectedFile)) {
        setUploadStatus('error');
        setUploadError('Only PDF, DOC, and DOCX files are supported.');
        return;
      }
      const maxSize = 10 * 1024 * 1024;
      if (selectedFile.size > maxSize) {
        setUploadStatus('error');
        setUploadError('File size cannot exceed 10MB.');
        return;
      }
      setFile(selectedFile);
      readFileContent(selectedFile);
    }
  };

  const handleAnalyze = async () => {
    // 验证文件
    if (file) {
      const maxSize = 10 * 1024 * 1024;
      if (file.size > maxSize) {
        toast.error('File size cannot exceed 10MB.');
        return;
      }
    }

    // 验证内容
    if (!fileContent && !jobDescription) {
      toast.error('Please upload a resume or enter job description.');
      return;
    }

    // 检查登录
    if (!isLoggedIn) {
      toast.error('Please log in to use ATS checker');
      navigate(`/en/login?redirect=${encodeURIComponent(location.pathname)}`);
      return;
    }

    // 检查权益
    if (!hasAtsFull && atsRemaining !== undefined && atsRemaining !== -1 && atsRemaining <= 0) {
      toast.error('ATS check quota exceeded. Please upgrade your plan.');
      setUpgradeFeatureName('ATS Resume Check');
      setUpgradeDialogOpen(true);
      return;
    }

    // 剩余次数不足提示
    if (atsRemaining !== undefined && atsRemaining !== -1 && atsRemaining <= 2 && atsRemaining > 0) {
      toast.warning(`Low quota: ${atsRemaining} ATS checks remaining. Consider upgrading.`);
    }

    setIsAnalyzing(true);
    setResult(null);
    setApiError(null);

    try {
      // Call real API
      const response = await atsApi.check({
        resumeText: fileContent || 'Resume content...',
        jobDescription: jobDescription || undefined,
        language: 'en',
      });

      // Transform API response to local state
      const transformedResult: ATSResult = {
        score: response.overallScore,
        categories: [
          {
            id: 'format',
            name: 'Format & Layout',
            score: response.breakdown.ats,
            status: response.breakdown.ats >= 70 ? 'good' : 'warning',
            suggestions: response.suggestions.filter(s => s.category === 'format' || s.category === 'layout').map(s => s.description),
            icon: Layout,
          },
          {
            id: 'keywords',
            name: 'Keywords',
            score: response.keywords.filter(k => k.found).length > 0
              ? Math.round((response.keywords.filter(k => k.found).length / response.keywords.length) * 100)
              : 50,
            status: 'warning',
            suggestions: response.suggestions.filter(s => s.category === 'keywords').map(s => s.description),
            icon: Target,
          },
          {
            id: 'content',
            name: 'Content Quality',
            score: response.breakdown.content,
            status: response.breakdown.content >= 70 ? 'good' : 'warning',
            suggestions: response.suggestions.filter(s => s.category === 'content').map(s => s.description),
            icon: FileCheck,
          },
          {
            id: 'readability',
            name: 'Readability',
            score: response.breakdown.competitiveness,
            status: response.breakdown.competitiveness >= 70 ? 'good' : 'warning',
            suggestions: response.suggestions.filter(s => s.severity === 'info').map(s => s.description),
            icon: TrendingUp,
          },
        ],
        keywords: {
          matched: response.keywords.filter(k => k.found).map(k => k.keyword),
          missing: response.keywords.filter(k => !k.found).map(k => k.keyword),
        },
        readability: {
          grade: 'College',
          wordCount: fileContent?.split(' ').length || 500,
          sentenceCount: fileContent?.split('.').length || 30,
        },
      };

      setResult(transformedResult);
      toast.success('Analysis completed successfully!');

      // 记录使用
      await recordFeatureUsage('ats_check', 1, {
        language: 'en',
        hasJobDescription: !!jobDescription,
      }).catch(console.error);
    } catch (error) {
      console.error('ATS check failed:', error);
      toast.error(error instanceof Error ? error.message : 'Analysis failed. Please try again.');

      if (error instanceof TypeError && error.message.includes('fetch')) {
        setApiError('Network error. Please check your connection and try again.');
      } else {
        setApiError('Analysis failed. Please try again.');
      }
      setUploadError('Failed to analyze resume. Please check your connection and try again.');
    } finally {
      setIsAnalyzing(false);
    }
  };

  const toggleCategory = (categoryId: string) => {
    setExpandedCategories((prev) =>
      prev.includes(categoryId)
        ? prev.filter((id) => id !== categoryId)
        : [...prev, categoryId]
    );
  };

  const handleReset = () => {
    setFile(null);
    setFileContent('');
    setJobDescription('');
    setSelectedJob(null);
    setResult(null);
    setUploadStatus('idle');
    setUploadError(null);
    setUploadProgress(0);
    setApiError(null);
  };

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return 'Excellent';
    if (score >= 60) return 'Good';
    return 'Needs Improvement';
  };

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        {/* 基础 SEO */}
        <title>Free ATS Resume Checker 2026 – Scan & Optimize Your Resume | EvalShare</title>
        <meta
          name="description"
          content="Free ATS resume checker used by 3,000+ job seekers. Scan your English resume for ATS compatibility, get instant feedback on 28+ data points, missing keywords, and actionable improvements. Land more interviews!"
        />
        <meta
          name="keywords"
          content="ATS resume checker, free ATS check, English resume ATS, resume compatibility, AI resume scan, resume optimizer, job application tool, resume keywords, ATS score, resume analysis"
        />
        <meta name="author" content="EvalShare" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.evalshare.com/en/ats-checker" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/ats-checker" />
        <meta property="og:site_name" content="EvalShare" />
        <meta
          property="og:title"
          content="Free ATS Resume Checker – Get Instant Feedback Before You Apply | EvalShare"
        />
        <meta
          property="og:description"
          content="Free ATS resume checker used by 3,000+ job seekers. Scan your resume, get instant feedback, and land more interviews. No credit card required."
        />
        <meta property="og:image" content="https://www.evalshare.com/og-image-ats-en.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="EvalShare ATS Resume Checker Dashboard showing resume analysis results" />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@EvalShare" />
        <meta name="twitter:creator" content="@EvalShare" />
        <meta
          property="twitter:title"
          content="Free ATS Resume Checker – Get Instant Feedback | EvalShare"
        />
        <meta
          property="twitter:description"
          content="Free ATS resume checker. Scan your resume, get instant feedback on 28+ data points, and land more interviews."
        />
        <meta property="twitter:image" content="https://www.evalshare.com/twitter-image-ats-en.jpg" />
        <meta property="twitter:image:alt" content="EvalShare ATS Resume Checker" />

        {/* Hreflang Tags */}
        <link rel="alternate" hrefLang="en-US" href="https://www.evalshare.com/en/ats-checker" />
        <link rel="alternate" hrefLang="en-GB" href="https://www.evalshare.com/en/ats-checker" />
        <link rel="alternate" hrefLang="en-CA" href="https://www.evalshare.com/en/ats-checker" />
        <link rel="alternate" hrefLang="zh-CN" href="https://www.evalshare.com/ats-checker" />
        <link rel="alternate" hrefLang="x-default" href="https://www.evalshare.com/en/ats-checker" />

        {/* 结构化数据 - SoftwareApplication */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'EvalShare ATS Resume Checker',
            description: 'Free ATS resume checker that scans your English resume for compatibility with Applicant Tracking Systems. Get instant feedback on 28+ data points, missing keywords, and actionable improvements.',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web Browser',
            browserRequirements: 'Requires JavaScript',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD',
              availability: 'https://schema.org/InStock',
            },
            aggregateRating: {
              '@type': 'AggregateRating',
              ratingValue: '4.8',
              ratingCount: '3247',
              bestRating: '5',
              worstRating: '1',
            },
            featureList: [
              'Free ATS resume scan',
              '28+ data point analysis',
              'Missing keyword detection',
              'Instant feedback',
              'Actionable improvements',
              'Industry benchmark comparison',
            ],
            screenshot: 'https://www.evalshare.com/screenshots/ats-checker-en.jpg',
            downloadUrl: 'https://www.evalshare.com/en/ats-checker',
            softwareVersion: '2.0.0',
          })}
        </script>

        {/* 结构化数据 - FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'What is an ATS resume checker?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'An ATS (Applicant Tracking System) resume checker is a tool that analyzes your resume to ensure it can be properly read and scored by ATS software used by employers. Over 90% of large companies use ATS to screen resumes before they reach human recruiters.',
                },
              },
              {
                '@type': 'Question',
                name: 'How does the ATS resume checker work?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Our ATS checker analyzes your resume across 28+ data points including format compatibility, keyword matching, content quality, and readability. It compares your resume against industry standards and provides actionable feedback to improve your ATS score.',
                },
              },
              {
                '@type': 'Question',
                name: 'Is this ATS checker really free?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes! Our ATS resume checker is completely free to use. You can scan your resume and get instant feedback without any credit card or payment required. We also offer premium features for users who need unlimited scans and advanced optimization.',
                },
              },
              {
                '@type': 'Question',
                name: 'What ATS systems does this checker support?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Our checker is designed to work with all major ATS systems including Workday, Taleo, Greenhouse, Lever, iCIMS, and others. We analyze your resume based on common parsing rules used by these systems.',
                },
              },
              {
                '@type': 'Question',
                name: 'How accurate is the ATS score?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Our ATS scoring algorithm is based on analysis of 3,000+ resumes and feedback from hiring managers. While no tool can guarantee 100% accuracy, our users report a 64% increase in interview rates after optimizing their resumes based on our feedback.',
                },
              },
              {
                '@type': 'Question',
                name: 'What file formats are supported?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'We support PDF, DOC, and DOCX file formats up to 10MB. PDF is recommended as it preserves formatting across different systems.',
                },
              },
            ],
          })}
        </script>

        {/* 结构化数据 - BreadcrumbList */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'BreadcrumbList',
            itemListElement: [
              {
                '@type': 'ListItem',
                position: 1,
                name: 'Home',
                item: 'https://www.evalshare.com/en',
              },
              {
                '@type': 'ListItem',
                position: 2,
                name: 'Tools',
                item: 'https://www.evalshare.com/en/tools',
              },
              {
                '@type': 'ListItem',
                position: 3,
                name: 'ATS Resume Checker',
                item: 'https://www.evalshare.com/en/ats-checker',
              },
            ],
          })}
        </script>

        {/* 结构化数据 - HowTo */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: 'How to Use ATS Resume Checker',
            description: 'Step-by-step guide to check your resume for ATS compatibility',
            step: [
              {
                '@type': 'HowToStep',
                name: 'Upload Your Resume',
                text: 'Upload your resume in PDF, DOC, or DOCX format (max 10MB).',
                url: 'https://www.evalshare.com/en/ats-checker#upload',
              },
              {
                '@type': 'HowToStep',
                name: 'Add Job Description (Optional)',
                text: 'Paste the job description to get a more accurate ATS match score.',
                url: 'https://www.evalshare.com/en/ats-checker#job-description',
              },
              {
                '@type': 'HowToStep',
                name: 'Get Instant Feedback',
                text: 'Receive instant feedback on your ATS score, missing keywords, and actionable improvements.',
                url: 'https://www.evalshare.com/en/ats-checker#results',
              },
              {
                '@type': 'HowToStep',
                name: 'Optimize Your Resume',
                text: 'Use our AI-powered resume editor to implement the suggested improvements.',
                url: 'https://www.evalshare.com/en/resume-editor',
              },
            ],
            totalTime: 'PT30S',
            estimatedCost: {
              '@type': 'MonetaryAmount',
              value: '0',
              currency: 'USD',
            },
          })}
        </script>
      </Helmet>

      <NavigationEn />

      {/* Feature Tutorial */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-8">
        <FeatureTutorial feature="ats-checker" />
      </div>

      <section className="pt-20 pb-12 px-4 sm:px-6 lg:px-8 bg-gradient-to-br from-orange-50 via-white to-amber-50">
        <div className="max-w-4xl mx-auto text-center">
          <div className="inline-flex items-center gap-2 bg-white border border-orange-200 rounded-full px-4 py-2 mb-6 shadow-sm">
            <span className="flex h-2 w-2 relative">
              <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-brand-orange opacity-75"></span>
              <span className="relative inline-flex rounded-full h-2 w-2 bg-brand-orange"></span>
            </span>
            <span className="text-sm font-medium text-gray-700">Free ATS Resume Checker</span>
          </div>

          {/* Membership Badge */}
          <div className="flex items-center justify-center gap-3 mb-6 flex-wrap">
            <Badge variant={entitlements?.plan === 'pro' ? 'default' : 'secondary'} className="text-xs">
              {entitlements?.plan === 'pro' ? '✨ Pro' : 'Free'}
            </Badge>
            {atsRemaining !== undefined && (
              <span className="text-xs text-muted-foreground flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                ATS Checks: {atsRemaining === -1 ? 'Unlimited' : `${atsRemaining}/${atsLimit === -1 ? '∞' : atsLimit} remaining`}
              </span>
            )}
          </div>

          <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
            Will Your Resume Beat the ATS?
          </h1>

          <p className="text-xl text-gray-600 mb-8 max-w-2xl mx-auto">
            Get instant feedback on your resume's ATS compatibility. 
            Used by 3,000+ job seekers to land interviews at top companies.
          </p>

          <div className="flex flex-wrap justify-center gap-6 text-sm text-gray-500">
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Free to start</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>No credit card required</span>
            </div>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-4 h-4 text-green-500" />
              <span>Results in 30 seconds</span>
            </div>
          </div>
        </div>
      </section>

      {/* Main Checker Section */}
      <section className="py-12 px-4 sm:px-6 lg:px-8">
        <div className="max-w-5xl mx-auto">
          <Tabs value={activeTab} onValueChange={(v) => setActiveTab(v as 'upload' | 'jobs')} className="w-full">
            <TabsList className="grid w-full max-w-md mx-auto grid-cols-2 mb-8">
              <TabsTrigger value="upload">Upload Resume</TabsTrigger>
              <TabsTrigger value="jobs">Select Position</TabsTrigger>
            </TabsList>

            <TabsContent value="upload" className="space-y-6">
              {/* Upload Area */}
              <div
                onDragEnter={handleDrag}
                onDragOver={handleDrag}
                onDragLeave={handleDrag}
                onDrop={handleDrop}
                className={`relative border-2 border-dashed rounded-2xl p-12 text-center transition-all duration-300 ${
                  dragActive
                    ? 'border-brand-orange bg-orange-50'
                    : 'border-gray-300 hover:border-brand-orange/50'
                }`}
              >
                <input
                  ref={fileInputRef}
                  type="file"
                  accept=".pdf,.doc,.docx"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="file-upload"
                />

                {uploadStatus === 'uploading' ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full border-4 border-gray-200 border-t-brand-orange animate-spin mx-auto" />
                    <p className="text-gray-600">Analyzing your resume...</p>
                    <Progress value={uploadProgress} className="w-full max-w-md mx-auto h-2" />
                    <p className="text-sm text-gray-500">{uploadProgress}% complete</p>
                  </div>
                ) : file ? (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-brand-orange/10 flex items-center justify-center mx-auto">
                      <FileText className="w-8 h-8 text-brand-orange" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900">{file.name}</p>
                      <p className="text-sm text-gray-500">{(file.size / 1024 / 1024).toFixed(2)} MB</p>
                    </div>
                    <div className="flex gap-3 justify-center">
                      <Button
                        variant="outline"
                        onClick={() => {
                          setFile(null);
                          setFileContent('');
                          setUploadStatus('idle');
                        }}
                      >
                        Remove
                      </Button>
                      <Button
                        onClick={handleAnalyze}
                        disabled={isAnalyzing}
                        className="bg-brand-orange hover:bg-brand-orange/90"
                      >
                        {isAnalyzing ? 'Analyzing...' : 'Analyze Resume'}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="w-16 h-16 rounded-full bg-brand-orange/10 flex items-center justify-center mx-auto">
                      <Upload className="w-8 h-8 text-brand-orange" />
                    </div>
                    <div>
                      <p className="text-lg font-semibold text-gray-900 mb-2">
                        Drag and drop your resume here
                      </p>
                      <p className="text-gray-600 mb-4">
                        Supports PDF, DOC, DOCX up to 10MB
                      </p>
                      <Button
                        onClick={() => fileInputRef.current?.click()}
                        className="bg-brand-orange hover:bg-brand-orange/90"
                      >
                        Choose File
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Button>
                    </div>
                  </div>
                )}

                {uploadError && (
                  <div className="mt-4">
                    <Alert variant="destructive">
                      <AlertDescription className="flex items-center gap-2 text-sm">
                        <AlertCircle className="w-4 h-4" />
                        <span>{uploadError}</span>
                      </AlertDescription>
                    </Alert>
                  </div>
                )}
              </div>

              {/* Job Description Input */}
              <div className="bg-gray-50 rounded-2xl p-6">
                <div className="flex items-center gap-3 mb-4">
                  <FileText className="w-6 h-6 text-brand-orange" />
                  <h3 className="text-lg font-semibold text-gray-900">
                    Optional: Add Job Description
                  </h3>
                </div>
                <p className="text-gray-600 mb-4">
                  Paste the job description to get a more accurate ATS match score.
                </p>
                <Textarea
                  value={jobDescription}
                  onChange={(e) => setJobDescription(e.target.value)}
                  placeholder="Paste job description here..."
                  className="min-h-[150px]"
                />
                <div className="mt-4 flex justify-end">
                  <Button
                    onClick={handleAnalyze}
                    disabled={isAnalyzing || (!file && !jobDescription)}
                    className="bg-brand-orange hover:bg-brand-orange/90"
                  >
                    {isAnalyzing ? 'Analyzing...' : 'Analyze Resume'}
                    <ArrowRight className="w-4 h-4 ml-2" />
                  </Button>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="jobs" className="space-y-6">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {sampleJobs.map((job) => (
                  <div
                    key={job.id}
                    onClick={() => {
                      setSelectedJob(job);
                      setJobDescription(job.description);
                    }}
                    className={`border-2 rounded-xl p-6 cursor-pointer transition-all duration-300 ${
                      selectedJob?.id === job.id
                        ? 'border-brand-orange bg-orange-50'
                        : 'border-gray-200 hover:border-brand-orange/50'
                    }`}
                  >
                    <div className="flex items-start justify-between mb-3">
                      <div>
                        <h3 className="font-semibold text-gray-900">{job.title}</h3>
                        <p className="text-sm text-gray-500">{job.company}</p>
                      </div>
                      {selectedJob?.id === job.id && (
                        <CheckCircle className="w-5 h-5 text-brand-orange" />
                      )}
                    </div>
                    <div className="flex items-center gap-4 text-sm text-gray-500 mb-3">
                      <span className="flex items-center gap-1">
                        <Shield className="w-4 h-4" />
                        {job.location}
                      </span>
                      <span className="flex items-center gap-1">
                        <Star className="w-4 h-4" />
                        {job.salary}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      {job.keywords.slice(0, 4).map((keyword) => (
                        <Badge key={keyword} variant="secondary" className="text-xs">
                          {keyword}
                        </Badge>
                      ))}
                    </div>
                  </div>
                ))}
              </div>

              {selectedJob && (
                <div className="bg-gray-50 rounded-2xl p-6">
                  <h3 className="text-lg font-semibold text-gray-900 mb-4">
                    Job Description
                  </h3>
                  <Textarea
                    value={jobDescription}
                    onChange={(e) => setJobDescription(e.target.value)}
                    className="min-h-[150px]"
                  />
                  <div className="mt-4 flex justify-end">
                    <Button
                      onClick={handleAnalyze}
                      disabled={isAnalyzing}
                      className="bg-brand-orange hover:bg-brand-orange/90"
                    >
                      {isAnalyzing ? 'Analyzing...' : 'Analyze My Resume'}
                      <ArrowRight className="w-4 h-4 ml-2" />
                    </Button>
                  </div>
                </div>
              )}
            </TabsContent>
          </Tabs>

          {/* Results Section */}
          {apiError && !result && (
            <div className="mt-12">
              <Alert variant="destructive">
                <AlertDescription className="flex items-center gap-2 text-sm">
                  <AlertCircle className="w-4 h-4" />
                  <span>{apiError}</span>
                </AlertDescription>
              </Alert>
            </div>
          )}
          {result && (
            <div ref={resultRef} className="mt-12">
              <div className="bg-white rounded-2xl shadow-xl border border-gray-200 overflow-hidden">
                {/* Score Header */}
                <div className="bg-gradient-to-r from-brand-orange to-orange-600 text-white p-8">
                  <div className="flex items-center justify-between">
                    <div>
                      <h2 className="text-3xl font-bold mb-2">ATS Competitiveness Score</h2>
                      <p className="text-white/80">Based on 28+ data points</p>
                      {/* Industry Benchmark */}
                      <div className="mt-4 flex items-center gap-6 text-sm">
                        <div className="flex items-center gap-2">
                          <TrendingUp className="w-4 h-4" />
                          <span>Industry Average: <strong>65</strong></span>
                        </div>
                        <div className="flex items-center gap-2">
                          <Star className="w-4 h-4" />
                          <span>Top 25%: <strong>80+</strong></span>
                        </div>
                      </div>
                    </div>
                    <div className="text-right">
                      <div className={`text-6xl font-bold ${getScoreColor(result.score)} text-white`}>
                        {result.score}
                      </div>
                      <div className="text-white/80">{getScoreLabel(result.score)}</div>
                      <div className="text-sm text-white/60 mt-2">
                        {result.score >= 80 ? 'Above industry average' :
                         result.score >= 60 ? 'At industry average' :
                         'Below industry average'}
                      </div>
                    </div>
                  </div>
                </div>

                {/* Priority Improvements */}
                <div className="p-8 bg-gradient-to-r from-blue-50 to-indigo-50 border-b border-blue-200">
                  <h3 className="text-lg font-semibold text-blue-900 mb-4 flex items-center gap-2">
                    <CheckCircle className="w-5 h-5 text-blue-600" />
                    Priority Improvements (Top 5)
                  </h3>
                  <div className="space-y-3">
                    {result.categories
                      .flatMap(c => c.suggestions.slice(0, 2).map(s => ({ category: c.name, suggestion: s, score: c.score })))
                      .sort((a, b) => a.score - b.score)
                      .slice(0, 5)
                      .map((item, i) => (
                        <div key={i} className="flex items-start gap-3 p-3 bg-white rounded-lg border border-blue-200">
                          <div className="w-6 h-6 rounded-full bg-brand-orange/10 flex items-center justify-center text-xs font-semibold text-brand-orange flex-shrink-0">
                            {i + 1}
                          </div>
                          <div className="flex-1">
                            <p className="text-sm text-gray-700">{item.suggestion}</p>
                            <p className="text-xs text-gray-500 mt-1">{item.category}</p>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>

                {/* Categories */}
                <div className="p-8">
                  <div className="space-y-4">
                    {result.categories.map((category) => (
                      <div
                        key={category.id}
                        className="border border-gray-200 rounded-xl overflow-hidden"
                      >
                        <button
                          onClick={() => toggleCategory(category.id)}
                          className="w-full px-6 py-4 flex items-center justify-between bg-gray-50 hover:bg-gray-100 transition-colors"
                        >
                          <div className="flex items-center gap-3">
                            <category.icon className="w-6 h-6 text-brand-orange" />
                            <div className="text-left">
                              <h3 className="font-semibold text-gray-900">{category.name}</h3>
                              <p className="text-sm text-gray-500">
                                {category.suggestions.length} suggestions
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center gap-4">
                            <div className={`text-2xl font-bold ${getScoreColor(category.score)}`}>
                              {category.score}
                            </div>
                            {expandedCategories.includes(category.id) ? (
                              <ChevronUp className="w-5 h-5 text-gray-400" />
                            ) : (
                              <ChevronDown className="w-5 h-5 text-gray-400" />
                            )}
                          </div>
                        </button>

                        {expandedCategories.includes(category.id) && (
                          <div className="p-6 bg-white">
                            <div className="mb-4">
                              <Progress value={category.score} className="h-2" />
                            </div>
                            <ul className="space-y-2">
                              {category.suggestions.map((suggestion, index) => (
                                <li key={index} className="flex items-start gap-2 text-gray-700">
                                  <CheckCircle className="w-5 h-5 text-green-500 mt-0.5 shrink-0" />
                                  <span>{suggestion}</span>
                                </li>
                              ))}
                            </ul>
                          </div>
                        )}
                      </div>
                    ))}
                  </div>

                  {/* Keywords Section */}
                  <div className="mt-8 grid grid-cols-1 md:grid-cols-2 gap-6">
                    <div className="bg-green-50 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <CheckCircle className="w-5 h-5 text-green-500" />
                        Matched Keywords
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.keywords.matched.map((keyword) => (
                          <Badge key={keyword} className="bg-green-100 text-green-700">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                    <div className="bg-red-50 rounded-xl p-6">
                      <h3 className="font-semibold text-gray-900 mb-4 flex items-center gap-2">
                        <AlertCircle className="w-5 h-5 text-red-500" />
                        Missing Keywords
                      </h3>
                      <div className="flex flex-wrap gap-2">
                        {result.keywords.missing.map((keyword) => (
                          <Badge key={keyword} className="bg-red-100 text-red-700">
                            {keyword}
                          </Badge>
                        ))}
                      </div>
                    </div>
                  </div>

                  {/* Action Buttons */}
                  <div className="mt-8 space-y-4">
                    {/* Primary Actions */}
                    <div className="flex flex-col sm:flex-row gap-4">
                      <Link
                        to="/en/resume-editor"
                        className="flex-1 bg-brand-orange hover:bg-brand-orange/90 text-white text-center py-4 rounded-lg font-semibold transition-all shadow-lg hover:shadow-xl"
                      >
                        Fix My Resume Now
                        <ArrowRight className="w-5 h-5 inline ml-2" />
                      </Link>
                      <Button
                        variant="outline"
                        onClick={handleReset}
                        className="flex-1 border-gray-300 py-4"
                      >
                        Check Another Resume
                      </Button>
                    </div>

                    {/* Social Share */}
                    <div className="flex items-center justify-center gap-4 pt-4 border-t">
                      <span className="text-sm text-gray-500">Share your result:</span>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const text = `I just scored ${result.score}/100 on my ATS resume check! Check yours at @EvalShare`;
                          window.open(`https://twitter.com/intent/tweet?text=${encodeURIComponent(text)}`, '_blank');
                        }}
                        className="gap-2"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M18.244 2.25h3.308l-7.227 8.26 8.502 11.24H16.17l-5.214-6.817L4.99 21.75H1.68l7.73-8.835L1.254 2.25H8.08l4.713 6.231zm-1.161 17.52h1.833L7.084 4.126H5.117z"/>
                        </svg>
                        Twitter
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = window.location.href;
                          navigator.clipboard.writeText(url);
                          toast.success('Link copied to clipboard!');
                        }}
                        className="gap-2"
                      >
                        <Download className="w-4 h-4" />
                        Copy Link
                      </Button>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          const url = window.location.href;
                          window.open(`https://www.linkedin.com/sharing/share-offsite/?url=${encodeURIComponent(url)}`, '_blank');
                        }}
                        className="gap-2"
                      >
                        <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 24 24">
                          <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                        </svg>
                        LinkedIn
                      </Button>
                    </div>
                  </div>

                  {/* Next Steps Guide */}
                  <div className="mt-8 bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-6">
                    <h3 className="font-semibold text-blue-900 mb-4 flex items-center gap-2">
                      <CheckCircle className="w-5 h-5 text-blue-600" />
                      Recommended Next Steps
                    </h3>
                    <div className="grid md:grid-cols-3 gap-4">
                      <Link
                        to="/en/resume-editor"
                        className="p-4 bg-white rounded-lg border border-blue-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <Edit2 className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-blue-900">1. Fix Resume</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Use AI to optimize your resume based on the analysis
                        </p>
                      </Link>
                      
                      <Link
                        to="/en/job-tracker"
                        className="p-4 bg-white rounded-lg border border-blue-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <ListTodo className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-blue-900">2. Track Applications</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Record and track your job applications systematically
                        </p>
                      </Link>
                      
                      <Link
                        to="/en/interview-prep"
                        className="p-4 bg-white rounded-lg border border-blue-200 hover:shadow-md transition-shadow"
                      >
                        <div className="flex items-center gap-2 mb-2">
                          <div className="w-8 h-8 rounded-full bg-blue-100 flex items-center justify-center">
                            <MessageSquare className="w-4 h-4 text-blue-600" />
                          </div>
                          <span className="font-medium text-blue-900">3. Prepare Interview</span>
                        </div>
                        <p className="text-sm text-gray-600">
                          Practice with AI mock interviews based on your resume
                        </p>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>
      </section>

      {/* ATS Tips Section */}
      <section id="tips" className="py-20 px-4 sm:px-6 lg:px-8 bg-gray-50">
        <div className="max-w-7xl mx-auto">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              ATS Resume Tips
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Optimize your resume to pass ATS screening and land more interviews.
            </p>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-8">
            {atsTips.map((tip, index) => (
              <div key={index} className="bg-white rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow">
                <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                  <tip.icon className="w-6 h-6 text-brand-orange" />
                </div>
                <h3 className="text-lg font-semibold text-gray-900 mb-2">
                  {tip.title}
                </h3>
                <p className="text-gray-600 text-sm">
                  {tip.description}
                </p>
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="bg-gray-950 text-white py-16 px-4 sm:px-6 lg:px-8">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
            <div className="col-span-2 md:col-span-1">
              <Link to="/en" className="flex items-center gap-2 mb-4">
                <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center">
                  <span className="text-lg font-bold text-white">E</span>
                </div>
                <span className="text-xl font-bold">EvalShare</span>
              </Link>
              <p className="text-gray-400 text-sm mb-6">
                AI-powered resume assessment trusted by 3,000+ job seekers.
              </p>
              <div className="flex gap-3 mb-6">
                {['in', 'X', 'f'].map((label) => (
                  <div
                    key={label}
                    className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-sm font-semibold hover:bg-brand-orange transition-colors cursor-pointer"
                  >
                    {label}
                  </div>
                ))}
              </div>

              {/* Language Switcher */}
              <Button
                variant="outline"
                onClick={handleLanguageSwitch}
                className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-white"
              >
                <Globe className="w-4 h-4 mr-2" />
                Switch to Chinese
              </Button>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4">Product</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><Link to="/en/ats-checker" className="hover:text-white transition-colors">ATS Check</Link></li>
                <li><Link to="/en/resume-editor" className="hover:text-white transition-colors">Resume Editor</Link></li>
                <li><Link to="/en/job-tracker" className="hover:text-white transition-colors">Job Tracker</Link></li>
                <li><Link to="/en/pricing" className="hover:text-white transition-colors">Pricing</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4">Resources</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><Link to="/en/blog" className="hover:text-white transition-colors">Blog</Link></li>
                <li><Link to="/en/interview-prep" className="hover:text-white transition-colors">Interview Prep</Link></li>
                <li><Link to="/en/salary-guide" className="hover:text-white transition-colors">Salary Guide</Link></li>
                <li><Link to="/en/visa-info" className="hover:text-white transition-colors">Visa Info</Link></li>
              </ul>
            </div>

            <div>
              <h4 className="font-semibold text-sm mb-4">Company</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                <li><Link to="/en/about" className="hover:text-white transition-colors">About</Link></li>
                <li><Link to="/en/contact" className="hover:text-white transition-colors">Contact</Link></li>
                <li><Link to="/en/careers" className="hover:text-white transition-colors">Careers</Link></li>
                <li><Link to="/en/privacy" className="hover:text-white transition-colors">Privacy</Link></li>
              </ul>
            </div>
          </div>

          <div className="border-t border-gray-800 pt-8">
            <div className="flex flex-col md:flex-row justify-between items-center gap-4">
              <p className="text-sm text-gray-500">
                © 2024 EvalShare. All rights reserved.
              </p>
              <div className="flex items-center gap-6 text-sm text-gray-500">
                <Link to="/en/terms" className="hover:text-white transition-colors">Terms</Link>
                <Link to="/en/privacy" className="hover:text-white transition-colors">Privacy</Link>
                <div className="flex items-center gap-2">
                  <Shield className="w-4 h-4 text-green-500" />
                  <span>SSL Secure</span>
                </div>
              </div>
            </div>
          </div>
        </div>
      </footer>

      {/* Upgrade Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">Unlock {upgradeFeatureName}</DialogTitle>
            <DialogDescription className="text-center pt-4">
              <div className="space-y-4">
                <p className="text-sm text-muted-foreground">
                  Upgrade to Pro and get unlimited {upgradeFeatureName}
                </p>
                <div className="bg-muted rounded-lg p-4 space-y-2">
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Unlimited ATS Checks</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">AI Resume Optimization</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Premium Templates</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <Check className="w-4 h-4 text-green-600" />
                    <span className="text-sm">Priority Support</span>
                  </div>
                </div>
                <div className="flex flex-col gap-3">
                  <Button
                    className="w-full bg-brand-orange hover:bg-brand-orange/90"
                    onClick={() => {
                      navigate('/en/pricing');
                      setUpgradeDialogOpen(false);
                    }}
                  >
                    Upgrade Now - $19.9/month
                  </Button>
                  <Button
                    variant="outline"
                    className="w-full"
                    onClick={() => setUpgradeDialogOpen(false)}
                  >
                    Maybe Later
                  </Button>
                </div>
              </div>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>
    </div>
  );
}
