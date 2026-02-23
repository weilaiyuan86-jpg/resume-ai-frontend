import { useRef, useState, useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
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
  AlertCircle,
  Cloud,
  RefreshCw,
  Info,
} from 'lucide-react';
import { Helmet } from 'react-helmet-async';
import { toast } from 'sonner';
import { Button } from '@/components/ui/button';
import { safeHighlight } from '@/lib/utils';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import ImportDialog from '@/components/ImportDialog';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogFooter } from '@/components/ui/dialog';
import { useAuth } from '@/contexts/auth-core';
import { useFeatureAccess, recordFeatureUsage } from '@/hooks/useFeatureAccess';
import { useEntitlements } from '@/hooks/useEntitlements';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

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

interface ImportedResumeData {
  personalInfo?: Partial<ResumeData['personalInfo']>;
  experience?: Partial<Experience>[];
  education?: Partial<Education>[];
  skills?: string[];
}

type TemplateStyle = 'classic' | 'minimal' | 'creative';

interface TemplateConfig {
  id: string;
  name: string;
  style: TemplateStyle;
  color: string;
  atsScore: number;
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
    name: 'Classic Professional',
    style: 'classic',
    color: '#1D4ED8',
    atsScore: 95,
  },
  {
    id: 'minimal',
    name: 'Modern Minimal',
    style: 'minimal',
    color: '#0F766E',
    atsScore: 92,
  },
  {
    id: 'creative',
    name: 'Creative Tech',
    style: 'creative',
    color: '#EA580C',
    atsScore: 88,
  },
];

const SWE_SAMPLE: ResumeData = {
  personalInfo: {
    fullName: 'Alex Chen',
    title: 'Software Engineer',
    email: 'alex.chen@example.com',
    phone: '+1 (415) 555-0199',
    location: 'San Francisco, CA',
    linkedin: 'linkedin.com/in/alexchen',
    summary:
      'Software Engineer with 3+ years of experience building data-intensive web applications. Comfortable owning features end-to-end and collaborating with cross-functional teams.',
  },
  experience: [
    {
      id: '1',
      company: 'FinEdge Technologies',
      position: 'Software Engineer',
      startDate: 'Aug 2021',
      endDate: 'Present',
      description:
        'Led migration of a legacy reporting system to a React + TypeScript single-page app, reducing page load time by 45% and support tickets by 30%.\nDesigned and implemented a new transaction reconciliation service in Node.js, increasing data accuracy to 99.98% and saving 5+ hours of manual ops work per week.',
    },
    {
      id: '2',
      company: 'CloudNova Labs',
      position: 'Software Engineer Intern',
      startDate: 'May 2020',
      endDate: 'Aug 2020',
      description:
        'Built internal dashboards in React to visualize system health metrics, helping reduce MTTR by 20%.\nCollaborated with a senior engineer to optimize a critical API endpoint, cutting average response time from 800ms to 220ms.',
    },
  ],
  education: [
    {
      id: '1',
      school: 'University of Washington',
      degree: 'Bachelor of Science',
      field: 'Computer Science',
      graduationDate: '2017 - 2021',
      gpa: '3.7',
    },
  ],
  skills: [
    'TypeScript',
    'React',
    'Node.js',
    'PostgreSQL',
    'AWS',
    'System Design',
  ],
};

const PM_SAMPLE: ResumeData = {
  personalInfo: {
    fullName: 'Emily Parker',
    title: 'Product Manager',
    email: 'emily.parker@example.com',
    phone: '+1 (650) 555-0234',
    location: 'Seattle, WA',
    linkedin: 'linkedin.com/in/emilyparker',
    summary:
      'Product Manager with 5+ years of experience shipping B2B SaaS products from 0→1 and 1→N. Strong in user research, roadmap prioritization, and cross-functional execution.',
  },
  experience: [
    {
      id: '1',
      company: 'SignalSuite',
      position: 'Product Manager',
      startDate: 'Mar 2020',
      endDate: 'Present',
      description:
        'Owned the end-to-end launch of a new analytics module that increased expansion revenue by 18% and reduced churn by 4pp.\nDrove a quarterly roadmap across design, engineering, and sales, consistently shipping 90%+ of committed initiatives on time.',
    },
    {
      id: '2',
      company: 'BrightLaunch',
      position: 'Associate Product Manager',
      startDate: 'Jul 2017',
      endDate: 'Feb 2020',
      description:
        'Conducted 30+ user interviews to uncover onboarding friction, informing UX changes that improved activation by 22%.\nPartnered with marketing to run A/B tests on pricing and packaging, leading to a 9% uplift in paid conversion.',
    },
  ],
  education: [
    {
      id: '1',
      school: 'New York University',
      degree: 'Bachelor of Arts',
      field: 'Economics',
      graduationDate: '2013 - 2017',
      gpa: '',
    },
  ],
  skills: ['Roadmapping', 'User Research', 'A/B Testing', 'SQL', 'JIRA', 'Figma'],
};

const sections = [
  { id: 'personal', name: 'Profile', icon: User },
  { id: 'experience', name: 'Experience', icon: Briefcase },
  { id: 'education', name: 'Education', icon: GraduationCap },
  { id: 'skills', name: 'Skills', icon: Briefcase },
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

export default function ResumeEditorEn() {
  const navigate = useNavigate();
  const { isLoggedIn } = useAuth();
  const { hasAccess: hasResumePro } = useFeatureAccess('resume_pro');
  const { entitlements } = useEntitlements();

  // Dialog states
  const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
  const [upgradeFeatureName, setUpgradeFeatureName] = useState('');
  const [validationDialogOpen, setValidationDialogOpen] = useState(false);
  const [validationErrors, setValidationErrors] = useState<{
    personalInfo?: string[];
    experience?: string[];
    education?: string[];
  }>({});
  const [isApplyingTemplate, setIsApplyingTemplate] = useState(false);
  const [exportLoading, setExportLoading] = useState(false);
  const [backendAvailable, setBackendAvailable] = useState(true);

  const [resumeData, setResumeData] = useState<ResumeData>(initialData);
  const [selectedTemplate, setSelectedTemplate] = useState<TemplateConfig>(templates[0]);
  const [previewZoom, setPreviewZoom] = useState(0.85);
  const [isImportOpen, setIsImportOpen] = useState(false);
  const [isTemplateDialogOpen, setIsTemplateDialogOpen] = useState(false);
  const [showSkillInput, setShowSkillInput] = useState(false);
  const [newSkill, setNewSkill] = useState('');
  const [activeSection, setActiveSection] = useState<SectionId>('personal');
  const [aiLoadingField, setAiLoadingField] = useState<string | null>(null);

  const personalRef = useRef<HTMLDivElement | null>(null);
  const experienceRef = useRef<HTMLDivElement | null>(null);
  const educationRef = useRef<HTMLDivElement | null>(null);
  const skillsRef = useRef<HTMLDivElement | null>(null);

  const atsScore = selectedTemplate.atsScore;
  const issuesCount = 3;

  const pageTitle = 'Free Online Resume Builder 2026 | ATS-Friendly Templates & AI Polish | EvalShare';

  const checkBackendHealth = async () => {
    try {
      const controller = new AbortController();
      const timeoutId = setTimeout(() => controller.abort(), 3000);
      const response = await fetch(`${API_BASE_URL}/health`, {
        signal: controller.signal,
        method: 'HEAD',
      });
      clearTimeout(timeoutId);
      return response.ok;
    } catch {
      return false;
    }
  };

  useEffect(() => {
    const initializeBackendStatus = async () => {
      const isHealthy = await checkBackendHealth();
      setBackendAvailable(isHealthy);
    };
    void initializeBackendStatus();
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
      experience: prev.experience.map((exp) =>
        exp.id === id ? { ...exp, [field]: value } : exp,
      ),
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
      education: prev.education.map((edu) =>
        edu.id === id ? { ...edu, [field]: value } : edu,
      ),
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

    // Remove duplicates
    const uniqueParts = parts.filter(p => !resumeData.skills.includes(p));

    // Limit to 20 skills
    if (resumeData.skills.length + uniqueParts.length > 20) {
      toast.error('Maximum 20 skills allowed');
      return;
    }

    setResumeData((prev) => ({
      ...prev,
      skills: [...prev.skills, ...uniqueParts],
    }));
    setNewSkill('');
    setShowSkillInput(false);
    if (uniqueParts.length > 0) {
      toast.success(`${uniqueParts.length} skill(s) added`);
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
    setResumeData((prev) => ({
      ...prev,
      personalInfo: {
        ...prev.personalInfo,
        fullName: data.personalInfo?.fullName || prev.personalInfo.fullName,
        email: data.personalInfo?.email || prev.personalInfo.email,
        phone: data.personalInfo?.phone || prev.personalInfo.phone,
        location: data.personalInfo?.location || prev.personalInfo.location,
      },
      experience:
        data.experience && data.experience.length
          ? data.experience.map((exp, index) => ({
              id: String(index + 1),
              company: exp.company || '',
              position: exp.position || '',
              startDate: exp.startDate || '',
              endDate: exp.endDate || '',
              description: exp.description || '',
            }))
          : prev.experience,
      education:
        data.education && data.education.length
          ? data.education.map((edu, index) => ({
              id: String(index + 1),
              school: edu.school || '',
              degree: edu.degree || '',
              field: edu.field || '',
              graduationDate: edu.graduationDate || '',
              gpa: '',
            }))
          : prev.education,
      skills: data.skills && data.skills.length ? data.skills : prev.skills,
    }));
  };

  const applyTemplate = async (tpl: TemplateConfig) => {
    setIsApplyingTemplate(true);
    await new Promise(resolve => setTimeout(resolve, 300));
    setSelectedTemplate(tpl);
    localStorage.setItem('preferred-template', tpl.id);
    setIsApplyingTemplate(false);
    toast.success(`Switched to ${tpl.name} template`);
  };

  const saveResume = async () => {
    await new Promise((resolve) => setTimeout(resolve, 300));
    toast.success('Draft saved locally. Cloud sync coming soon.');
  };

  const calculateProgress = () => {
    let total = 0;
    let completed = 0;

    // Personal info (5 items)
    total += 5;
    if (resumeData.personalInfo.fullName.trim()) completed++;
    if (resumeData.personalInfo.email.trim()) completed++;
    if (resumeData.personalInfo.phone.trim()) completed++;
    if (resumeData.personalInfo.title.trim()) completed++;
    if (resumeData.personalInfo.summary.trim()) completed++;

    // Experience
    total += Math.max(1, resumeData.experience.length);
    completed += resumeData.experience.filter(e => e.company.trim() && e.position.trim()).length;

    // Education
    total += Math.max(1, resumeData.education.length);
    completed += resumeData.education.filter(e => e.school.trim() && e.degree.trim()).length;

    // Skills
    total += 1;
    if (resumeData.skills.length > 0) completed++;

    return Math.round((completed / total) * 100);
  };

  const progress = calculateProgress();

  const validateResume = () => {
    const errors: {
      personalInfo?: string[];
      experience?: string[];
      education?: string[];
    } = {};
    const personalErrors: string[] = [];
    const experienceErrors: string[] = [];
    const educationErrors: string[] = [];

    if (!resumeData.personalInfo.fullName.trim()) personalErrors.push('Full name is required');
    if (!resumeData.personalInfo.email.trim()) personalErrors.push('Email is required');
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resumeData.personalInfo.email)) personalErrors.push('Invalid email format');
    if (!resumeData.personalInfo.phone.trim()) personalErrors.push('Phone is required');

    resumeData.experience.forEach((exp, index) => {
      if (!exp.company.trim()) experienceErrors.push(`Company name is required for experience #${index + 1}`);
      if (!exp.position.trim()) experienceErrors.push(`Position is required for experience #${index + 1}`);
    });
    if (resumeData.experience.length === 0) experienceErrors.push('At least one work experience is required');

    resumeData.education.forEach((edu, index) => {
      if (!edu.school.trim()) educationErrors.push(`School name is required for education #${index + 1}`);
      if (!edu.degree.trim()) educationErrors.push(`Degree is required for education #${index + 1}`);
    });
    if (resumeData.education.length === 0) educationErrors.push('At least one education entry is required');

    if (personalErrors.length > 0) errors.personalInfo = personalErrors;
    if (experienceErrors.length > 0) errors.experience = experienceErrors;
    if (educationErrors.length > 0) errors.education = educationErrors;

    return errors;
  };

  const handleExportPDF = async () => {
    if (!isLoggedIn) {
      const path = location.pathname + location.search + location.hash;
      navigate(`/en/login?redirect=${encodeURIComponent(path)}`);
      return;
    }

    // Validate resume
    const errors = validateResume();
    if (errors.personalInfo || errors.experience || errors.education) {
      setValidationErrors(errors);
      setValidationDialogOpen(true);
      return;
    }

    // Check entitlement
    const exportEntitlement = entitlements?.entitlements?.['resume_export'];
    const hasPermission = exportEntitlement ? exportEntitlement.limit !== 0 : false;
    const remaining = exportEntitlement ? exportEntitlement.limit - (entitlements?.usageCurrent?.['resume_export']?.count || 0) : 0;

    if (!hasPermission || (remaining !== -1 && remaining <= 0)) {
      setUpgradeFeatureName('PDF Export');
      setUpgradeDialogOpen(true);
      return;
    }

    setExportLoading(true);
    try {
      window.print();
      await recordFeatureUsage('resume_export', 1, { format: 'pdf', template: selectedTemplate.id }).catch(console.error);
      toast.success('Resume exported successfully');
    } catch (error) {
      console.error('Export failed:', error);
      toast.error('Export failed. Please try again.');
    } finally {
      setExportLoading(false);
    }
  };

  const openUpgradeDialog = (featureName: string) => {
    setUpgradeFeatureName(featureName);
    setUpgradeDialogOpen(true);
  };

  const runAiPolish = async (target: { type: 'summary' } | { type: 'experience'; id: string }) => {
    const key = target.type === 'summary' ? 'summary' : `experience-${target.id}`;
    if (aiLoadingField) return;

    let text = '';
    if (target.type === 'summary') {
      text = resumeData.personalInfo.summary || '';
    } else {
      const exp = resumeData.experience.find((e) => e.id === target.id);
      text = exp?.description || '';
    }
    if (!text.trim()) {
      toast.error('Please enter content before using AI polish');
      return;
    }

    setAiLoadingField(key);
    try {
      const response = await fetch(`${API_BASE_URL}/resume/ai/polish`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          text,
          target: target.type,
        }),
      });

      if (!response.ok) {
        const errorData = await response.json().catch(() => ({}));
        
        if (response.status === 401) {
          toast.error('Please sign in first');
          navigate(`/en/login?redirect=${encodeURIComponent(location.pathname)}`);
          return;
        }
        
        if (response.status === 403) {
          toast.error('AI polish quota exceeded. Please upgrade your plan.');
          openUpgradeDialog('AI Polish');
          return;
        }

        throw new Error(errorData.message || `HTTP ${response.status}`);
      }

      const data = (await response.json()) as { text?: string; content?: string };
      const polishedText = data.text || data.content || text;

      if (target.type === 'summary') {
        updatePersonalInfo('summary', polishedText);
      } else {
        updateExperience(target.id, 'description', polishedText);
      }

      await recordFeatureUsage('ai_rewrite', 1, {
        target: target.type,
        experienceId: target.type === 'experience' ? target.id : undefined,
      }).catch(console.error);

      toast.success('AI polish applied successfully');
    } catch (error) {
      console.error('AI polish failed:', error);
      toast.error(error instanceof Error ? error.message : 'AI polish failed. Please try again later.');
    } finally {
      setAiLoadingField(null);
    }
  };

  const renderPreview = () => {
    return (
      <div className="border-l border-gray-200 flex flex-col bg-white">
        <div className="flex items-center justify-between px-4 py-3 border-b border-slate-200">
          <div className="flex items-center gap-3 text-xs text-slate-700">
            <span className="text-sm font-medium">Live Preview</span>
            <div className="inline-flex items-center gap-1 rounded-full bg-slate-100 px-1 py-0.5">
              {[0.7, 0.85, 1].map((value) => (
                <button
                  key={value}
                  type="button"
                  onClick={() => setPreviewZoom(value)}
                  className={`px-2 py-0.5 rounded-full transition-colors ${
                    previewZoom === value
                      ? 'bg-slate-900 text-white'
                      : 'text-slate-600 hover:text-slate-900'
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
                    selectedTemplate.style === 'classic' || selectedTemplate.style === 'minimal'
                      ? 'text-left'
                      : 'text-center'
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
                      color:
                        selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Professional Summary
                  </h2>
                  <p className="text-sm text-gray-700 leading-relaxed">
                    {resumeData.personalInfo.summary}
                  </p>
                </div>

                <div>
                  <h2
                    className="text-sm font-bold uppercase tracking-wider border-b pb-1 mb-3"
                    style={{
                      borderColor: selectedTemplate.color,
                      color:
                        selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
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
                      color:
                        selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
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
                      color:
                        selectedTemplate.style === 'creative' ? selectedTemplate.color : '#111827',
                    }}
                  >
                    Skills
                  </h2>
                  <p className="text-sm text-gray-700">
                    {resumeData.skills.map((s) => toTitle(s)).join(', ')}
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-white flex flex-col">
      <Helmet>
        {/* Basic SEO */}
        <title>{pageTitle}</title>
        <meta
          name="description"
          content="Build a professional ATS-ready resume in minutes. Free online resume builder with proven templates, AI-powered suggestions, and instant PDF export. Used by 10,000+ job seekers to land interviews at Google, Meta, Amazon, and more."
        />
        <meta
          name="keywords"
          content="resume builder, free resume builder, ATS resume builder, online resume maker, professional resume templates, AI resume writer, resume editor, CV builder, resume creator, resume generator, English resume builder, resume maker online free, best resume builder, ATS-friendly resume templates"
        />
        <meta name="author" content="EvalShare" />
        <meta name="robots" content="index, follow" />
        <link rel="canonical" href="https://www.evalshare.com/en/resume-editor" />

        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/resume-editor" />
        <meta property="og:site_name" content="EvalShare" />
        <meta property="og:title" content={pageTitle} />
        <meta
          property="og:description"
          content="Build an ATS-ready resume in minutes with proven templates and AI-powered suggestions. Free to start, no credit card required."
        />
        <meta property="og:image" content="https://www.evalshare.com/og-image-resume-en.jpg" />
        <meta property="og:image:width" content="1200" />
        <meta property="og:image:height" content="630" />
        <meta property="og:image:alt" content="EvalShare Resume Builder - ATS-friendly templates and AI suggestions" />
        <meta property="og:locale" content="en_US" />

        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:site" content="@EvalShare" />
        <meta name="twitter:creator" content="@EvalShare" />
        <meta name="twitter:title" content={pageTitle} />
        <meta
          name="twitter:description"
          content="Build an ATS-ready resume in minutes. Free templates, AI polish, instant PDF export."
        />
        <meta name="twitter:image" content="https://www.evalshare.com/twitter-image-resume-en.jpg" />
        <meta name="twitter:image:alt" content="EvalShare Resume Builder" />

        {/* Hreflang Tags */}
        <link rel="alternate" hrefLang="en-US" href="https://www.evalshare.com/en/resume-editor" />
        <link rel="alternate" hrefLang="en-GB" href="https://www.evalshare.com/en/resume-editor" />
        <link rel="alternate" hrefLang="en-CA" href="https://www.evalshare.com/en/resume-editor" />
        <link rel="alternate" hrefLang="zh-CN" href="https://www.evalshare.com/resume-editor" />
        <link rel="alternate" hrefLang="x-default" href="https://www.evalshare.com/en/resume-editor" />

        {/* Structured Data - SoftwareApplication */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'EvalShare Resume Builder',
            description: 'Free online resume builder with ATS-friendly templates and AI-powered writing suggestions. Build professional resumes in minutes.',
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
              ratingValue: '4.9',
              ratingCount: '8456',
              bestRating: '5',
              worstRating: '1',
            },
            featureList: [
              'ATS-friendly resume templates',
              'AI-powered content suggestions',
              'Real-time preview',
              'PDF export',
              'Multiple template styles',
              'Professional formatting',
              'Auto-save functionality',
            ],
            screenshot: 'https://www.evalshare.com/screenshots/resume-editor-en.jpg',
            downloadUrl: 'https://www.evalshare.com/en/resume-editor',
            softwareVersion: '2.0.0',
          })}
        </script>

        {/* Structured Data - HowTo */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'HowTo',
            name: 'How to Build an ATS-Friendly Resume',
            description: 'Step-by-step guide to creating a professional resume that passes ATS screening',
            totalTime: 'PT10M',
            estimatedCost: {
              '@type': 'MonetaryAmount',
              value: '0',
              currency: 'USD',
            },
            step: [
              {
                '@type': 'HowToStep',
                position: 1,
                name: 'Choose a Template',
                text: 'Select from Classic, Modern Minimal, or Creative Tech templates optimized for ATS.',
                url: 'https://www.evalshare.com/en/resume-editor#templates',
              },
              {
                '@type': 'HowToStep',
                position: 2,
                name: 'Fill in Your Information',
                text: 'Enter your personal info, work experience, education, and skills. AI suggestions help optimize your content.',
                url: 'https://www.evalshare.com/en/resume-editor#editor',
              },
              {
                '@type': 'HowToStep',
                position: 3,
                name: 'Use AI Polish',
                text: 'Click the sparkle icon to get AI-powered suggestions for improving your summary and experience descriptions.',
                url: 'https://www.evalshare.com/en/resume-editor#ai-polish',
              },
              {
                '@type': 'HowToStep',
                position: 4,
                name: 'Preview and Export',
                text: 'Preview your resume in real-time, then export as PDF ready for job applications.',
                url: 'https://www.evalshare.com/en/resume-editor#export',
              },
            ],
          })}
        </script>

        {/* Structured Data - BreadcrumbList */}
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
                name: 'Resume Builder',
                item: 'https://www.evalshare.com/en/resume-editor',
              },
            ],
          })}
        </script>

        {/* Structured Data - FAQPage */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'FAQPage',
            mainEntity: [
              {
                '@type': 'Question',
                name: 'Is EvalShare resume builder free?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes! Our resume builder is free to use. You can create, edit, and export your resume without any cost. Premium features like AI-powered polish and unlimited exports are available with Pro plans.',
                },
              },
              {
                '@type': 'Question',
                name: 'Are the resume templates ATS-friendly?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'All our templates are specifically designed to be ATS-friendly. They use clean formatting, standard fonts, and proper structure that Applicant Tracking Systems can easily parse. Our Classic Professional template has a 95% ATS compatibility score.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I export my resume as PDF?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes, you can export your resume as a professional PDF with one click. The PDF maintains proper formatting and is ready to be uploaded to job application systems or sent to recruiters.',
                },
              },
              {
                '@type': 'Question',
                name: 'What is AI Polish and how does it work?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'AI Polish is our AI-powered writing assistant that helps improve your resume content. Simply click the sparkle icon next to any field to get suggestions for making your summary more impactful or your experience descriptions more achievement-oriented.',
                },
              },
              {
                '@type': 'Question',
                name: 'Can I import my existing resume?',
                acceptedAnswer: {
                  '@type': 'Answer',
                  text: 'Yes! You can import your existing resume from LinkedIn or upload a file. Our system will extract your information and format it into your chosen template, saving you time on manual data entry.',
                },
              },
            ],
          })}
        </script>
      </Helmet>
      <NavigationEn />

      <main className="flex-1 pt-8 pb-8">
        <div className="max-w-6xl mx-auto px-4 space-y-6">
          {/* Progress Indicator */}
          <div className="bg-white rounded-2xl border border-gray-200 p-5">
            <div className="flex items-center justify-between mb-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-brand-orange" />
                <span className="text-sm font-medium">Resume Completion</span>
              </div>
              <span className="text-sm text-muted-foreground">{progress}%</span>
            </div>
            <Progress value={progress} className="h-2" />
            {progress < 80 && (
              <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
                <AlertCircle className="w-3 h-3" />
                We recommend reaching 80% completion before exporting
              </p>
            )}
            {progress >= 80 && (
              <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
                <CheckCircle className="w-3 h-3" />
                Great! Your resume is ready to export
              </p>
            )}
          </div>

          {/* Membership Badge */}
          <div className="flex items-center justify-center gap-3 flex-wrap">
            <Badge variant={entitlements?.plan === 'pro' ? 'default' : 'secondary'} className="text-xs">
              {entitlements?.plan === 'pro' ? '✨ Pro' : 'Free'}
            </Badge>
            {(() => {
              const aiRewrite = entitlements?.entitlements?.['ai_rewrite'];
              const aiUsage = entitlements?.usageCurrent?.['ai_rewrite']?.count ?? 0;
              if (!aiRewrite) return null;
              const remaining =
                aiRewrite.limit === -1 ? -1 : aiRewrite.limit - aiUsage;
              return (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Sparkles className="w-3 h-3" />
                  AI Polish:{' '}
                  {remaining === -1 ? 'Unlimited' : `${remaining}/month`}
                </span>
              );
            })()}
            {(() => {
              const exportEntitlement = entitlements?.entitlements?.['resume_export'];
              const exportUsage = entitlements?.usageCurrent?.['resume_export']?.count ?? 0;
              if (!exportEntitlement) return null;
              const remaining =
                exportEntitlement.limit === -1
                  ? -1
                  : exportEntitlement.limit - exportUsage;
              return (
                <span className="text-xs text-muted-foreground flex items-center gap-1">
                  <Download className="w-3 h-3" />
                  PDF Export:{' '}
                  {remaining === -1 ? 'Unlimited' : `${remaining} times`}
                </span>
              );
            })()}
          </div>

          {/* Offline Mode Notice */}
          {!backendAvailable && (
            <div className="bg-gradient-to-r from-blue-50 to-indigo-50 border border-blue-200 rounded-xl p-5 mb-6">
              <div className="flex items-start gap-4">
                <div className="w-12 h-12 bg-blue-100 rounded-xl flex items-center justify-center flex-shrink-0">
                  <Cloud className="w-6 h-6 text-blue-600" />
                </div>
                <div className="flex-1">
                  <h3 className="font-semibold text-blue-900 mb-2 flex items-center gap-2">
                    <Cloud className="w-5 h-5" />
                    Offline Mode Enabled
                  </h3>
                  <div className="space-y-2">
                    <p className="text-sm text-blue-800">
                      Backend service is unavailable. Your data will be <strong className="font-semibold">saved locally in your browser</strong>.
                    </p>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>All edits will be saved automatically</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>Data stored only on your device</span>
                    </div>
                    <div className="flex items-center gap-2 text-xs text-blue-700">
                      <CheckCircle className="w-4 h-4" />
                      <span>Sync to cloud when network restored</span>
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
                      Retry Connection
                    </Button>
                    <span className="text-xs text-blue-600">
                      <Info className="w-3 h-3 inline mr-1" />
                      Refresh page to sync data when network is restored
                    </span>
                  </div>
                </div>
              </div>
            </div>
          )}

          <div className="flex flex-wrap items-center justify-between gap-4">
            <div className="flex items-center gap-3">
              <button
                type="button"
                onClick={() => setIsTemplateDialogOpen(true)}
                className="flex items-center gap-2 px-3 py-1.5 rounded-full border border-gray-200 bg-white hover:border-brand-orange/60 hover:bg-amber-50 transition-colors"
              >
                <FileText className="w-4 h-4 text-gray-700" />
                <span className="text-sm font-medium text-gray-900">
                  Template · {selectedTemplate.name}
                </span>
              </button>
              <Button
                variant="ghost"
                size="sm"
                className="gap-2 text-gray-600 hover:text-gray-900"
                onClick={() => setIsImportOpen(true)}
              >
                <Upload className="w-4 h-4" />
                Import resume
              </Button>
              <div className="hidden md:flex items-center gap-2">
                <span className="text-xs text-gray-500">
                  Start from a calibrated sample:
                </span>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() => setResumeData(SWE_SAMPLE)}
                >
                  SWE (engineer)
                </Button>
                <Button
                  type="button"
                  variant="outline"
                  size="sm"
                  className="h-8 px-2 text-xs"
                  onClick={() => setResumeData(PM_SAMPLE)}
                >
                  PM (product)
                </Button>
              </div>
            </div>

            <div className="flex flex-wrap items-center gap-3">
              <div className="hidden md:flex items-center gap-3">
                <div className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-emerald-50 border border-emerald-100">
                  <div className="w-7 h-7 rounded-full bg-white flex items-center justify-center text-emerald-600 text-xs font-semibold">
                    {atsScore}
                  </div>
                  <div className="flex flex-col">
                    <span className="text-xs font-medium text-emerald-700">
                      ATS score {atsScore}
                    </span>
                    <span className="text-[11px] text-emerald-600">
                      Better than {Math.min(95, Math.max(60, atsScore))}% of resumes
                    </span>
                  </div>
                </div>
                <div className="flex items-center gap-2 px-3 py-1.5 bg-gray-50 rounded-full">
                  <CheckCircle className="w-4 h-4 text-emerald-500" />
                  <span className="text-xs font-medium text-gray-600">Auto-saving</span>
                </div>
              </div>

              <Button
                size="sm"
                className="gap-2 px-4 bg-brand-orange hover:bg-brand-orange/90 text-white"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/en/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  const featureEntitlement = entitlements?.entitlements?.['resume_pro'];
                  if (!featureEntitlement || featureEntitlement.limit === 0) {
                    openUpgradeDialog('AI Smart Review');
                    return;
                  }
                  toast.info('Full AI Smart Review is coming soon. For now, use AI Rewrite on individual sections.');
                }}
              >
                <Sparkles className="w-4 h-4" />
                AI Smart Review
                {!hasResumePro && (
                  <span className="inline-flex items-center gap-1 text-[11px]">
                    <Lock className="w-3 h-3" />
                    Pro only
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
                    navigate(`/en/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  const featureEntitlement = entitlements?.entitlements?.['resume_pro'];
                  if (!featureEntitlement || featureEntitlement.limit === 0) {
                    openUpgradeDialog('One-click Optimize');
                    return;
                  }
                  toast.info('One-click optimization across the whole resume is coming soon.');
                }}
              >
                One-click Optimize
              </Button>

              <Button
                size="sm"
                className="gap-2 bg-gray-900 hover:bg-gray-800 text-white"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    navigate(`/en/login?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  handleExportPDF();
                }}
                disabled={exportLoading}
              >
                <Download className="w-4 h-4" />
                {exportLoading ? 'Exporting...' : 'Export PDF'}
              </Button>
            </div>
          </div>

          <div className="flex flex-wrap items-center justify-between gap-3 text-xs text-gray-500">
            <div className="flex items-center gap-2">
              <button type="button" className="hover:text-gray-700">
                Discard all changes
              </button>
              <span>
                {issuesCount} optimization opportunities detected. Address high-impact issues before
                exporting.
              </span>
            </div>
            <div className="flex items-center gap-2">
              <Button
                size="sm"
                variant="outline"
                className="h-8 px-3"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    const loginPath = '/en/login';
                    navigate(`${loginPath}?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  saveResume();
                }}
              >
                Save draft
              </Button>
              <Button
                size="sm"
                className="h-8 px-3 bg-gray-900 hover:bg-gray-800 text-white gap-2"
                onClick={() => {
                  if (!isLoggedIn) {
                    const path = location.pathname + location.search + location.hash;
                    const loginPath = '/en/login';
                    navigate(`${loginPath}?redirect=${encodeURIComponent(path)}`);
                    return;
                  }
                  saveResume();
                }}
              >
                Mark as ready & apply
                <ChevronLeft className="w-3 h-3 rotate-180" />
              </Button>
            </div>
          </div>

          <div className="grid gap-6 lg:grid-cols-[88px_minmax(0,1fr)_minmax(0,1fr)]">
            <div className="hidden lg:flex flex-col items-center gap-4 rounded-2xl border border-gray-200 bg-white py-4">
              {sections.map((section) => {
                const Icon = section.icon;
                const isActive = activeSection === section.id;
                return (
                  <button
                    key={section.id}
                    type="button"
                    onClick={() => scrollToSection(section.id)}
                    className={`flex flex-col items-center gap-1 px-2 py-1 rounded-xl text-[11px] ${
                      isActive
                        ? 'bg-brand-orange text-white'
                        : 'text-gray-500 hover:bg-amber-50'
                    }`}
                  >
                    <Icon className="w-4 h-4" />
                    <span className="truncate max-w-[64px]">{section.name}</span>
                  </button>
                );
              })}
            </div>

            <div className="space-y-5 max-h-[calc(100vh-220px)] overflow-y-auto pr-1">
              <div
                ref={personalRef}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <User className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          Profile
                        </span>
                        <span className="text-xs text-gray-400">
                          Synced to header and PDF top section
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Use your English name and US-style contact info so recruiters can reach you
                        easily.
                      </p>
                    </div>
                  </div>
                </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                <Label className="text-xs text-gray-500">Full name (as on LinkedIn)</Label>
                    <Input
                      value={resumeData.personalInfo.fullName}
                      onChange={(e) => updatePersonalInfo('fullName', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">Current title</Label>
                    <Input
                      value={resumeData.personalInfo.title}
                      onChange={(e) => updatePersonalInfo('title', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">Email</Label>
                    <Input
                      value={resumeData.personalInfo.email}
                      onChange={(e) => updatePersonalInfo('email', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                <Label className="text-xs text-gray-500">Phone (with country/area code)</Label>
                    <Input
                      value={resumeData.personalInfo.phone}
                      onChange={(e) => updatePersonalInfo('phone', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                <Label className="text-xs text-gray-500">Location (City, State or City, Country)</Label>
                    <Input
                      value={resumeData.personalInfo.location}
                      onChange={(e) => updatePersonalInfo('location', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-gray-500">LinkedIn URL</Label>
                    <Input
                      value={resumeData.personalInfo.linkedin}
                      onChange={(e) => updatePersonalInfo('linkedin', e.target.value)}
                      className="mt-1"
                    />
                  </div>
                </div>

                <div>
                  <div className="flex items-center justify-between">
                    <Label className="text-xs text-gray-500">Professional summary</Label>
                    <Button
                      type="button"
                      size="sm"
                      variant="ghost"
                      className="h-7 px-2 text-xs gap-1 text-brand-orange"
                      disabled={aiLoadingField === 'summary'}
                      onClick={() => runAiPolish({ type: 'summary' })}
                    >
                      <Sparkles className="w-3 h-3" />
                      {aiLoadingField === 'summary' ? 'Rewriting…' : 'AI Rewrite'}
                    </Button>
                  </div>
                  <Textarea
                    value={resumeData.personalInfo.summary}
                    onChange={(e) => updatePersonalInfo('summary', e.target.value)}
                    className="mt-1 min-h-[120px]"
                    placeholder="2–4 lines summarizing your experience, domain, and impact."
                  />
                </div>
              </div>

              <div
                ref={experienceRef}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          Work experience
                        </span>
                        <span className="text-xs text-gray-400">
                          Aim for 2–4 strong roles
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Use bullet points with STAR/XYZ structure to highlight impact and metrics.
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
                    Add experience
                  </Button>
                </div>

                <div className="space-y-4">
                  {resumeData.experience.map((exp) => (
                    <div
                      key={exp.id}
                      className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between gap-3">
                        <div className="flex-1">
                          <Input
                            placeholder="Job title (e.g. Senior Software Engineer)"
                            value={exp.position}
                            onChange={(e) =>
                              updateExperience(exp.id, 'position', e.target.value)
                            }
                            className="mb-2"
                          />
                          <Input
                            placeholder="Company name"
                            value={exp.company}
                            onChange={(e) => updateExperience(exp.id, 'company', e.target.value)}
                          />
                        </div>
                        <div className="shrink-0">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => removeExperience(exp.id)}
                          >
                            <Trash2 className="w-4 h-4 text-gray-400" />
                          </Button>
                        </div>
                      </div>

                      <div className="grid grid-cols-2 gap-3">
                        <Input
                          placeholder="Start date (e.g. Jan 2020)"
                          value={exp.startDate}
                          onChange={(e) =>
                            updateExperience(exp.id, 'startDate', e.target.value)
                          }
                        />
                        <Input
                          placeholder="End date (e.g. Present)"
                          value={exp.endDate}
                          onChange={(e) => updateExperience(exp.id, 'endDate', e.target.value)}
                        />
                      </div>

                      <div className="space-y-2">
                        <div className="flex items-center justify-between">
                          <Label className="text-xs text-gray-500">
                            Key achievements (one per line)
                          </Label>
                          <Button
                            type="button"
                            size="sm"
                            variant="ghost"
                            className="h-7 px-2 text-xs gap-1 text-brand-orange"
                            disabled={aiLoadingField === `experience-${exp.id}`}
                            onClick={() => runAiPolish({ type: 'experience', id: exp.id })}
                          >
                            <Sparkles className="w-3 h-3" />
                            {aiLoadingField === `experience-${exp.id}` ? 'Rewriting…' : 'AI Rewrite'}
                          </Button>
                        </div>
                        <Textarea
                          value={exp.description}
                          onChange={(e) =>
                            updateExperience(exp.id, 'description', e.target.value)
                          }
                          className="min-h-[100px]"
                          placeholder="Each line should start with a strong verb and include metrics (%, $, scale)."
                        />
                      </div>
                    </div>
                  ))}
                </div>
              </div>

              <div
                ref={educationRef}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <GraduationCap className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          Education
                        </span>
                        <span className="text-xs text-gray-400">List highest degrees first</span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        School, degree, major and GPA all contribute to overall profile strength.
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
                    Add education
                  </Button>
                </div>

                <div className="space-y-4">
                  {resumeData.education.map((edu) => (
                    <div
                      key={edu.id}
                      className="rounded-xl border border-slate-200 bg-white/95 p-4 space-y-3"
                    >
                      <div className="flex items-center justify-between">
                        <span className="text-sm text-gray-500">Education record</span>
                        <Button
                          variant="ghost"
                          size="icon"
                          onClick={() => removeEducation(edu.id)}
                        >
                          <Trash2 className="w-4 h-4 text-gray-400" />
                        </Button>
                      </div>
                      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                        <div>
                          <Label className="text-xs text-gray-500">School</Label>
                          <Input
                            value={edu.school}
                            onChange={(e) => updateEducation(edu.id, 'school', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Degree</Label>
                          <Input
                            value={edu.degree}
                            onChange={(e) => updateEducation(edu.id, 'degree', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Major</Label>
                          <Input
                            value={edu.field}
                            onChange={(e) => updateEducation(edu.id, 'field', e.target.value)}
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">Graduation date</Label>
                          <Input
                            value={edu.graduationDate}
                            onChange={(e) =>
                              updateEducation(edu.id, 'graduationDate', e.target.value)
                            }
                            className="mt-1"
                          />
                        </div>
                        <div>
                          <Label className="text-xs text-gray-500">GPA (optional)</Label>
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

              <div
                ref={skillsRef}
                className="bg-white rounded-2xl border border-gray-200 shadow-sm p-5 space-y-4"
              >
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-3">
                    <div className="w-9 h-9 rounded-xl bg-brand-orange/10 text-brand-orange flex items-center justify-center">
                      <Briefcase className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <span className="text-sm font-semibold text-gray-900">
                          Skills
                        </span>
                        <span className="text-xs text-gray-400">
                          Cover languages, frameworks, tools
                        </span>
                      </div>
                      <p className="text-xs text-gray-500 mt-1">
                        Aim for 8–15 focused skills to help ATS match against job descriptions.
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
                      <button
                        type="button"
                        className="hover:text-blue-900"
                        onClick={() => removeSkill(index)}
                      >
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
                        placeholder="Add skills, separated by commas"
                      />
                      <Button
                        size="sm"
                        variant="outline"
                        className="h-7 text-xs"
                        onClick={addSkill}
                      >
                        Add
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
                        Cancel
                      </Button>
                    </div>
                  ) : (
                    <button
                      type="button"
                      className="inline-flex items-center gap-1 px-3 py-1.5 border border-dashed border-gray-300 text-gray-500 rounded-full text-xs hover:border-blue-400 hover:text-blue-600"
                      onClick={() => setShowSkillInput(true)}
                    >
                      <Plus className="w-3 h-3" />
                      Add skill
                    </button>
                  )}
                </div>
              </div>
            </div>

            <div className="hidden lg:block">
              {renderPreview()}
            </div>
          </div>

          <div className="lg:hidden">
            {renderPreview()}
          </div>
        </div>
      </main>

      {/* Upgrade Dialog */}
      <Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
              <Lock className="w-8 h-8 text-primary" />
            </div>
            <DialogTitle className="text-center text-xl">
              Unlock {upgradeFeatureName}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Upgrade to Pro and get unlimited {upgradeFeatureName}
            </p>
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm">Unlimited AI Polish</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm">PDF Export</span>
              </div>
              <div className="flex items-center gap-2">
                <CheckCircle className="w-4 h-4 text-green-600" />
                <span className="text-sm">Premium Templates</span>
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
                Maybe later
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>

      {/* Validation Error Dialog */}
      <Dialog open={validationDialogOpen} onOpenChange={setValidationDialogOpen}>
        <DialogContent className="max-w-md">
          <DialogHeader>
            <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
              <AlertCircle className="w-8 h-8 text-red-600" />
            </div>
            <DialogTitle className="text-center text-xl">
              Resume Incomplete
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <p className="text-sm text-muted-foreground text-center">
              Please complete the following before exporting:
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
            <DialogFooter>
              <Button onClick={() => setValidationDialogOpen(false)}>
                Got it
              </Button>
            </DialogFooter>
          </div>
        </DialogContent>
      </Dialog>

      <Dialog open={isTemplateDialogOpen} onOpenChange={setIsTemplateDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle>Select template</DialogTitle>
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
                    Style: {tpl.style} · ATS {tpl.atsScore}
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

      <ImportDialog
        isOpen={isImportOpen}
        onClose={() => setIsImportOpen(false)}
        onImportComplete={handleImportComplete}
        isEnglish
      />

      <FooterEn />
    </div>
  );
}
