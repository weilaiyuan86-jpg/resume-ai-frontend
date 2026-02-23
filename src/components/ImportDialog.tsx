import { useState } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Progress } from '@/components/ui/progress';
import {
  Linkedin,
  FileText,
  CheckCircle2,
  Loader2,
  ChevronRight,
  Shield,
  ChevronLeft,
} from 'lucide-react';

interface ImportDialogProps {
  isOpen: boolean;
  onClose: () => void;
  onImportComplete: (data: {
    personalInfo: {
      fullName: string;
      email: string;
      phone: string;
      location: string;
    };
    experience: Array<{
      company: string;
      position: string;
      startDate: string;
      endDate: string;
      description: string;
    }>;
    education: Array<{
      school: string;
      degree: string;
      field: string;
      graduationDate: string;
    }>;
    skills: string[];
  }) => void;
  isEnglish?: boolean;
}

type ImportSource = 'linkedin' | 'pdf' | 'word' | null;
type ImportStep = 'select' | 'connect' | 'sync' | 'optimize' | 'complete';

export default function ImportDialog({
  isOpen,
  onClose,
  onImportComplete,
  isEnglish,
}: ImportDialogProps) {
  const [selectedSource, setSelectedSource] = useState<ImportSource>(null);
  const [currentStep, setCurrentStep] = useState<ImportStep>('select');
  const [progress, setProgress] = useState(0);

  const handleSourceSelect = (source: ImportSource) => {
    setSelectedSource(source);
    setCurrentStep('connect');
  };

  const handleConnect = () => {
    setCurrentStep('sync');
    setProgress(33);
    
    // Simulate sync process
    setTimeout(() => {
      setCurrentStep('optimize');
      setProgress(66);
      
      setTimeout(() => {
        setCurrentStep('complete');
        setProgress(100);
        
        setTimeout(() => {
          onImportComplete({
            personalInfo: {
              fullName: 'Alexander Sterling',
              email: 'alexander.sterling@example.com',
              phone: '(555) 123-4567',
              location: 'San Francisco, CA',
            },
            experience: [
              {
                company: 'TechGlobal Solutions Inc.',
                position: 'Senior Software Engineer',
                startDate: 'Jan 2020',
                endDate: 'Present',
                description: 'Led a cross-functional team of 10 to deliver a distributed cloud platform.',
              },
            ],
            education: [
              {
                school: 'University of California, Berkeley',
                degree: 'Bachelor of Science',
                field: 'Computer Science',
                graduationDate: '2017',
              },
            ],
            skills: ['TypeScript', 'Python', 'React.js', 'AWS', 'Docker', 'Microservices'],
          });
          onClose();
          setCurrentStep('select');
          setSelectedSource(null);
          setProgress(0);
        }, 1500);
      }, 2000);
    }, 2000);
  };

  const renderStepIndicator = () => {
    const steps = [
      { key: 'connect', label: '连接 (Connect)' },
      { key: 'sync', label: '同步 (Sync)' },
      { key: 'optimize', label: '优化 (Optimize)' },
    ];
    const currentIndex = steps.findIndex(s => s.key === currentStep);

    return (
      <div className="flex items-center justify-center gap-4 mb-8">
        {steps.map((step, index) => (
          <div key={step.key} className="flex items-center gap-2">
            <div className={`w-8 h-8 rounded-full flex items-center justify-center text-sm font-bold ${
              index <= currentIndex ? 'bg-brand-orange text-white' : 'bg-gray-200 text-gray-500'
            }`}>
              {index < currentIndex ? <CheckCircle2 className="w-5 h-5" /> : index + 1}
            </div>
            <span className={`text-sm ${index <= currentIndex ? 'text-brand-orange font-medium' : 'text-gray-400'}`}>
              {step.label}
            </span>
            {index < steps.length - 1 && (
              <div className={`w-12 h-0.5 mx-2 ${index < currentIndex ? 'bg-brand-orange' : 'bg-gray-200'}`} />
            )}
          </div>
        ))}
      </div>
    );
  };

  const renderContent = () => {
    switch (currentStep) {
      case 'select': {
        const sources: {
          id: ImportSource;
          name: string;
          description: string;
          icon: typeof Linkedin;
          color: string;
          features: string[];
        }[] = [
          {
            id: 'linkedin',
            name: 'LinkedIn',
            description: isEnglish ? 'Sync your LinkedIn profile in one click' : '授权同步您的LinkedIn职业信息',
            icon: Linkedin,
            color: 'bg-[#0A66C2]',
            features: isEnglish
              ? ['Basic profile', 'Experience & education', 'Skills & keywords']
              : ['基本资料', '经历与教育', '技能关键词'],
          },
          {
            id: 'pdf',
            name: isEnglish ? 'PDF resume' : 'PDF简历',
            description: isEnglish
              ? 'Upload your PDF resume and let us parse it automatically'
              : '上传PDF格式简历自动解析',
            icon: FileText,
            color: 'bg-red-500',
            features: isEnglish
              ? ['Smart parsing', 'Auto-fill fields', 'Keep layout']
              : ['智能识别', '自动填充', '格式保留'],
          },
          {
            id: 'word',
            name: isEnglish ? 'Word resume' : 'Word文档',
            description: isEnglish
              ? 'Upload your Word resume and let us parse it automatically'
              : '上传Word格式简历自动解析',
            icon: FileText,
            color: 'bg-blue-500',
            features: isEnglish
              ? ['Smart parsing', 'Auto-fill fields', 'Keep layout']
              : ['智能识别', '自动填充', '格式保留'],
          },
        ];

        return (
          <div className="space-y-6">
            <div className="rounded-2xl bg-amber-50 border border-amber-100 px-4 py-3 flex items-center gap-3">
              <div className="w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center">
                <FileText className="w-4 h-4" />
              </div>
              <div className="flex-1">
                <p className="text-sm font-medium text-gray-900">
                  {isEnglish ? 'Import your existing resume or LinkedIn profile in one click' : '一键导入现有简历或 LinkedIn 数据'}
                </p>
                <p className="text-xs text-amber-700 mt-0.5">
                  {isEnglish
                    ? 'We never store your account password. All operations rely on official OAuth APIs and follow privacy-compliance requirements.'
                    : '我们不会保存您的账号密码，所有操作基于官方授权接口，符合隐私合规要求。'}
                </p>
              </div>
            </div>

            <p className="text-center text-gray-600 text-sm">
              {isEnglish ? 'Choose a data source to import your resume details' : '选择数据来源导入您的简历信息'}
            </p>

            <div className="space-y-3">
              {sources.map((source) => (
                <button
                  key={source.id}
                  onClick={() => handleSourceSelect(source.id)}
                  className="w-full flex items-center gap-4 p-4 rounded-2xl border border-gray-100 hover:border-brand-orange hover:bg-brand-orange/5 transition-all text-left shadow-sm hover:shadow-md"
                >
                  <div
                    className={`w-12 h-12 rounded-xl ${source.color} flex items-center justify-center text-white`}
                  >
                    <source.icon className="w-6 h-6" />
                  </div>
                  <div className="flex-1">
                    <h4 className="font-semibold text-gray-900">{source.name}</h4>
                    <p className="text-sm text-gray-500">{source.description}</p>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {source.features.map((feature, i) => (
                        <span
                          key={i}
                          className="text-xs px-2 py-1 rounded-full bg-amber-50 text-amber-700"
                        >
                          {feature}
                        </span>
                      ))}
                    </div>
                  </div>
                  <ChevronRight className="w-5 h-5 text-gray-300" />
                </button>
              ))}
            </div>
          </div>
        );
      }

      case 'connect':
        if (selectedSource === 'linkedin' || !selectedSource) {
          return (
            <div className="text-center">
              <button
                type="button"
                onClick={() => setCurrentStep('select')}
                className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mb-3"
              >
                <ChevronLeft className="w-4 h-4" />
                {isEnglish ? 'Back' : '返回'}
              </button>
              {renderStepIndicator()}
              <div className="mb-6">
                <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-brand-orange/10 flex items-center justify-center">
                  <Linkedin className="w-10 h-10 text-brand-orange" />
                </div>
                <h3 className="text-xl font-bold text-gray-900 mb-2">
                  {isEnglish ? 'Authorize your LinkedIn data' : '授权您的 LinkedIn 数据'}
                </h3>
                <p className="text-gray-500">
                  {isEnglish ? 'We use the official API to securely sync your professional information' : '我们使用官方 API 安全地同步您的职业信息'}
                </p>
              </div>

              <div className="space-y-3 mb-6 text-left max-w-md mx-auto">
                {[
                  {
                    title: isEnglish ? 'Basic profile' : '基本资料 (Basic Profile)',
                    desc: isEnglish
                      ? 'Used to generate your resume header, name and contact info.'
                      : '用于生成简历头像、姓名和联系方式。',
                  },
                  {
                    title: isEnglish ? 'Experience & education' : '经历与教育 (Experience & Education)',
                    desc: isEnglish
                      ? 'Used to help AI generate ATS-friendly bullet points that fit US market standards.'
                      : '用于 AI 生成符合美国市场标准的 ATS 优化职场描述。',
                  },
                  {
                    title: isEnglish ? 'Skills & endorsements' : '技能关键词 (Skills & Endorsements)',
                    desc: isEnglish
                      ? 'Used to match target roles more accurately and highlight your strengths.'
                      : '用于精准匹配目标职位并突出核心竞争优势。',
                  },
                ].map((item, i) => (
                  <div key={i} className="flex items-start gap-3 p-2.5 bg-gray-50 rounded-lg">
                    <CheckCircle2 className="w-5 h-5 text-green-500 mt-0.5 flex-shrink-0" />
                    <div>
                      <p className="font-medium text-gray-900">{item.title}</p>
                      <p className="text-sm text-gray-500">{item.desc}</p>
                    </div>
                  </div>
                ))}
              </div>

              <Button
                onClick={handleConnect}
                className="w-full max-w-md bg-brand-orange hover:bg-brand-orange/90 text-white h-11"
              >
                <Linkedin className="w-5 h-5 mr-2" />
                {isEnglish ? 'Continue with LinkedIn' : '通过 LinkedIn 授权登录'}
              </Button>
              <button
                onClick={() => setCurrentStep('select')}
                className="mt-3 text-gray-400 hover:text-gray-600 text-sm"
              >
                {isEnglish ? 'Skip for now' : '以后再说 (Skip for now)'}
              </button>

              <div className="mt-6 pt-4 border-t flex items-center justify-between text-xs text-gray-400">
                <div className="flex items-center gap-4">
                  <a href="#" className="hover:text-gray-600">
                    {isEnglish ? 'Terms of Service' : '服务条款'}
                  </a>
                  <a href="#" className="hover:text-gray-600">
                    {isEnglish ? 'Privacy Policy' : '隐私政策'}
                  </a>
                </div>
                <div className="flex items-center gap-1">
                  <Shield className="w-4 h-4" />
                  OFFICIAL API PARTNER
                </div>
              </div>
            </div>
          );
        }

        return (
          <div className="text-center">
            <button
              type="button"
              onClick={() => setCurrentStep('select')}
              className="inline-flex items-center gap-1 text-xs text-gray-400 hover:text-gray-600 mb-3"
            >
              <ChevronLeft className="w-4 h-4" />
              {isEnglish ? 'Back' : '返回'}
            </button>
            {renderStepIndicator()}
            <div className="mb-6">
              <div className="w-20 h-20 mx-auto mb-4 rounded-full bg-brand-orange/10 flex items-center justify-center">
                <FileText className="w-10 h-10 text-brand-orange" />
              </div>
              <h3 className="text-xl font-bold text-gray-900 mb-2">
                {isEnglish
                  ? `Upload ${selectedSource === 'pdf' ? 'PDF resume file' : 'Word resume file'}`
                  : `上传 ${selectedSource === 'pdf' ? 'PDF 简历文件' : 'Word 简历文件'}`}
              </h3>
              <p className="text-gray-500">
                {isEnglish
                  ? 'We will parse the file content to auto-fill fields in your resume editor.'
                  : '我们将解析文件内容，用于自动填充您的简历编辑器字段。'}
              </p>
            </div>

            <div className="space-y-2 mb-6 text-left max-w-md mx-auto">
              {[
                isEnglish
                  ? 'Only text content is extracted; your original file will not be modified.'
                  : '仅提取文本内容，不会修改原文件。',
                isEnglish
                  ? 'The parser detects personal info, work experience, education and key skills.'
                  : '解析逻辑会识别个人信息、工作经历、教育背景与技能关键词。',
                isEnglish
                  ? 'This is a demo environment; clicking the button will simulate a completed parse.'
                  : '当前为演示环境，点击下方按钮会直接模拟解析完成。',
              ].map((text, i) => (
                <div key={i} className="flex items-start gap-2 text-sm text-gray-500">
                  <span className="mt-1 text-brand-orange">•</span>
                  <p>{text}</p>
                </div>
              ))}
            </div>

            <Button
              onClick={handleConnect}
              className="w-full max-w-md bg-brand-orange hover:bg-brand-orange/90 text-white h-11"
            >
              {isEnglish ? 'Choose file and start parsing' : '选择文件并开始解析'}
            </Button>
            <p className="mt-2 text-xs text-gray-400">
              {isEnglish
                ? 'This is a demo; real PDF / Word parsing services can be connected later.'
                : '当前为 Demo，后续可接入真实 PDF / Word 解析服务。'}
            </p>
          </div>
        );

      case 'sync':
      case 'optimize':
        return (
          <div className="text-center py-8">
            {renderStepIndicator()}
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-brand-orange/10 flex items-center justify-center">
              <Loader2 className="w-8 h-8 text-brand-orange animate-spin" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {currentStep === 'sync'
                ? isEnglish
                  ? 'Syncing your data...'
                  : '正在同步数据...'
                : isEnglish
                ? 'AI is optimizing your resume...'
                : 'AI 正在优化您的简历...'}
            </h3>
            <p className="text-gray-500 mb-8">
              {currentStep === 'sync'
                ? selectedSource === 'linkedin'
                  ? isEnglish
                    ? 'Please wait while we fetch your information from LinkedIn.'
                    : '请稍候，我们正在从 LinkedIn 获取您的职业信息'
                  : isEnglish
                  ? 'Please wait while we parse your uploaded resume file.'
                  : '请稍候，我们正在解析您上传的简历文件'
                : isEnglish
                ? 'Analyzing and improving your bullet points.'
                : '正在分析并优化您的经历描述'}
            </p>
            <div className="max-w-md mx-auto">
              <Progress value={progress} className="h-2" />
              <p className="text-sm text-gray-400 mt-2">
                {progress}%
                {isEnglish ? ' completed' : ' 完成'}
              </p>
            </div>
          </div>
        );

      case 'complete':
        return (
          <div className="text-center py-10">
            {renderStepIndicator()}
            <div className="w-16 h-16 mx-auto mb-6 rounded-full bg-emerald-50 flex items-center justify-center">
              <CheckCircle2 className="w-8 h-8 text-emerald-500" />
            </div>
            <h3 className="text-xl font-bold text-gray-900 mb-2">
              {isEnglish ? 'Import completed!' : '导入成功！'}
            </h3>
            <p className="text-gray-500 mb-6">
              {isEnglish
                ? 'Your resume information has been imported and lightly optimized.'
                : '您的简历信息已成功导入并优化'}
            </p>
            <Button
              className="bg-brand-orange hover:bg-brand-orange/90 text-white px-6"
              onClick={onClose}
            >
              {isEnglish ? 'Back to editor' : '返回编辑器查看结果'}
            </Button>
          </div>
        );
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={onClose}>
      <DialogContent className="max-w-xl max-h-[90vh] overflow-auto border-none shadow-2xl">
        <DialogHeader>
          <DialogTitle>
            <p className="text-xs uppercase tracking-wide text-amber-600 mb-1">
              {isEnglish ? 'Import resume' : 'Import Resume'}
            </p>
            <p className="text-lg font-semibold text-gray-900">
              {isEnglish ? 'Import your existing resume' : '导入现有简历信息'}
            </p>
          </DialogTitle>
        </DialogHeader>
        {renderContent()}
      </DialogContent>
    </Dialog>
  );
}
