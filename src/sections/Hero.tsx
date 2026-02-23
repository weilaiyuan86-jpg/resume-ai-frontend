import { useEffect, useRef, useState, useCallback } from 'react';
import { Link, useNavigate } from 'react-router-dom';
import { 
  ArrowRight, 
  Upload, 
  FileText, 
  CheckCircle, 
  Sparkles,
  Star,
  Shield,
  Search,
  Edit3,
  ListTodo,
  MessageSquare,
  Loader2,
} from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { toast } from 'sonner';

// 上传区域组件
function UploadZone({ 
  onUpload, 
  isUploading 
}: { 
  onUpload: (file: File) => void;
  isUploading: boolean;
}) {
  const [isDragging, setIsDragging] = useState(false);
  const inputRef = useRef<HTMLInputElement>(null);
  
  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);
  
  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);
  
  const handleDrop = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    
    const files = e.dataTransfer.files;
    if (files.length > 0) {
      const file = files[0];
      if (file.type === 'application/pdf' || 
          file.type === 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' ||
          file.name.endsWith('.docx')) {
        onUpload(file);
      } else {
        toast.error('请上传 PDF 或 DOCX 格式的简历');
      }
    }
  }, [onUpload]);
  
  const handleFileSelect = useCallback((e: React.ChangeEvent<HTMLInputElement>) => {
    const files = e.target.files;
    if (files && files.length > 0) {
      onUpload(files[0]);
    }
  }, [onUpload]);

  return (
    <div 
      className={`
        relative border-2 border-dashed rounded-2xl p-8 text-center transition-all cursor-pointer
        ${isDragging 
          ? 'border-brand-orange bg-brand-orange/5' 
          : 'border-gray-300 hover:border-brand-orange hover:bg-gray-50'
        }
      `}
      onDragOver={handleDragOver}
      onDragLeave={handleDragLeave}
      onDrop={handleDrop}
      onClick={() => inputRef.current?.click()}
    >
      <input 
        ref={inputRef}
        type="file" 
        accept=".pdf,.docx,application/pdf,application/vnd.openxmlformats-officedocument.wordprocessingml.document"
        className="hidden"
        onChange={handleFileSelect}
      />
      
      {isUploading ? (
        <div className="py-4">
          <Loader2 className="w-10 h-10 text-brand-orange animate-spin mx-auto mb-3" />
          <p className="text-gray-600 font-medium">正在分析简历...</p>
          <p className="text-sm text-gray-400 mt-1">预计需要 30 秒</p>
        </div>
      ) : (
        <>
          <div className="w-16 h-16 bg-brand-orange/10 rounded-full flex items-center justify-center mx-auto mb-4">
            <Upload className="w-8 h-8 text-brand-orange" />
          </div>
          <p className="text-lg font-semibold text-gray-900 mb-2">
            拖拽简历到此处
          </p>
          <p className="text-gray-500 mb-4">
            或点击上传文件
          </p>
          <div className="flex items-center justify-center gap-4 text-sm text-gray-400">
            <span className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              PDF
            </span>
            <span className="flex items-center gap-1">
              <FileText className="w-4 h-4" />
              DOCX
            </span>
          </div>
        </>
      )}
    </div>
  );
}

export default function Hero() {
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [showResult, setShowResult] = useState(false);
  const navigate = useNavigate();
  const prefersReducedMotion = useReducedMotion();
  const heroRef = useRef<HTMLDivElement>(null);
  
  // GSAP 动画
  useEffect(() => {
    if (prefersReducedMotion) return;
    
    let ctx: { revert: () => void } | undefined;
    
    const runAnimation = async () => {
      const gsap = (await import('gsap')).default;
      
      ctx = gsap.context(() => {
        const tl = gsap.timeline({ defaults: { ease: 'power3.out' } });
        
        tl.fromTo('.hero-badge', 
          { y: 20, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.6 }
        )
        .fromTo('.hero-title', 
          { y: 30, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.8 }, 
          '-=0.3'
        )
        .fromTo('.hero-subtitle', 
          { y: 20, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.6 }, 
          '-=0.4'
        )
        .fromTo('.hero-upload', 
          { y: 30, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.7 }, 
          '-=0.3'
        )
        .fromTo('.hero-trust', 
          { y: 20, opacity: 0 }, 
          { y: 0, opacity: 1, duration: 0.6 }, 
          '-=0.3'
        )
        .fromTo('.hero-card', 
          { x: 50, opacity: 0 }, 
          { x: 0, opacity: 1, duration: 0.8 }, 
          '-=0.6'
        );
      }, heroRef);
    };
    
    runAnimation();
    
    return () => ctx?.revert();
  }, [prefersReducedMotion]);
  
  // 处理文件上传
  const handleUpload = useCallback((file: File) => {
    setUploadedFile(file);
    setIsAnalyzing(true);
    
    // 模拟分析过程
    setTimeout(() => {
      setIsAnalyzing(false);
      setShowResult(true);
    }, 2000);
  }, []);
  
  // 查看完整报告
  const handleViewReport = useCallback(() => {
    navigate('/ats-checker');
  }, [navigate]);

  return (
    <section 
      ref={heroRef} 
      className="relative pt-24 pb-16 md:pt-32 md:pb-24 overflow-hidden bg-white"
    >
      {/* 背景装饰 */}
      <div className="absolute inset-0 pointer-events-none">
        <div className="absolute top-20 left-10 w-72 h-72 bg-brand-orange/5 rounded-full blur-3xl" />
        <div className="absolute bottom-20 right-10 w-96 h-96 bg-blue-50 rounded-full blur-3xl" />
      </div>
      
      <div className="relative max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="grid lg:grid-cols-2 gap-12 lg:gap-16 items-center">
          
          {/* 左侧内容 */}
          <div className="max-w-xl">
            {/* Badge */}
            <div className="hero-badge inline-flex items-center gap-2 bg-brand-orange/10 text-brand-orange rounded-full px-4 py-1.5 mb-6">
              <Sparkles className="w-4 h-4" />
              <span className="text-sm font-medium">AI 驱动的简历优化平台</span>
            </div>
            
            {/* 标题 */}
            <h1 className="hero-title text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 leading-tight mb-6">
              AI 简历诊断，
              <span className="text-brand-orange">让机会不再错过</span>
            </h1>
            
            {/* 副标题 */}
            <p className="hero-subtitle text-lg md:text-xl text-gray-600 leading-relaxed mb-8">
              精准定位 ATS 筛选问题，优化简历关键词匹配，提升面试邀约率。
            </p>
            
            {/* 上传区域 */}
            <div className="hero-upload mb-8">
              {showResult ? (
                <div className="bg-white rounded-2xl shadow-lg border border-gray-100 p-4">
                  <div className="flex items-center gap-3 mb-4">
                    <div className="w-10 h-10 bg-green-100 rounded-lg flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-green-600" />
                    </div>
                    <div className="flex-1 min-w-0">
                      <p className="text-sm font-medium text-gray-900 truncate">
                        {uploadedFile?.name}
                      </p>
                      <p className="text-xs text-gray-500">上传成功</p>
                    </div>
                  </div>
                  <button 
                    onClick={handleViewReport}
                    className="w-full bg-brand-orange text-white py-3 rounded-xl font-medium hover:bg-brand-orange/90 transition-colors flex items-center justify-center gap-2"
                  >
                    查看完整诊断报告
                    <ArrowRight className="w-4 h-4" />
                  </button>
                </div>
              ) : (
                <UploadZone onUpload={handleUpload} isUploading={isAnalyzing} />
              )}
            </div>
            
            {/* 信任指标 */}
            <div className="hero-trust flex flex-wrap items-center gap-6">
              <div className="flex items-center gap-2">
                <Shield className="w-5 h-5 text-green-500" />
                <span className="text-sm text-gray-600">企业级数据安全</span>
              </div>
              <div className="flex items-center gap-2">
                <Star className="w-5 h-5 text-amber-400 fill-amber-400" />
                <span className="text-sm text-gray-600">
                  <span className="font-semibold text-gray-900">4.9</span> 分用户好评
                </span>
              </div>
            </div>
          </div>
          
          {/* 右侧产品展示 */}
          <div className="hero-card relative lg:pl-8">
            {/* 装饰背景 */}
            <div className="absolute -inset-4 bg-gradient-to-br from-brand-orange/10 to-blue-50 rounded-3xl blur-2xl" />
            
            {/* 主卡片 - 简化版 */}
            <div className="relative bg-white rounded-2xl shadow-xl border border-gray-100 p-6">
              {/* 头部 */}
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-semibold text-gray-900">简历诊断报告</h3>
                  <p className="text-sm text-gray-500">示例报告预览</p>
                </div>
                <div className="w-12 h-12 bg-gradient-to-br from-brand-orange to-orange-400 rounded-xl flex items-center justify-center">
                  <span className="text-white font-bold text-lg">72</span>
                </div>
              </div>
              
              {/* 评分项 */}
              <div className="space-y-4">
                {[
                  { name: 'ATS 兼容性', score: 65, color: 'bg-yellow-500' },
                  { name: '关键词匹配', score: 58, color: 'bg-red-500' },
                  { name: '格式规范', score: 82, color: 'bg-green-500' },
                ].map((item) => (
                  <div key={item.name}>
                    <div className="flex justify-between text-sm mb-1">
                      <span className="text-gray-600">{item.name}</span>
                      <span className="font-medium text-gray-900">{item.score}%</span>
                    </div>
                    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
                      <div className={`h-full ${item.color} rounded-full`} style={{ width: `${item.score}%` }} />
                    </div>
                  </div>
                ))}
              </div>
              
              {/* 问题提示 */}
              <div className="mt-6 p-3 bg-amber-50 rounded-lg border border-amber-100">
                <p className="text-sm text-amber-700">
                  <span className="font-medium">发现 3 个关键问题</span>
                  <br />
                  <span className="text-amber-600">上传你的简历，获取详细报告</span>
                </p>
              </div>
              
              {/* CTA */}
              <button 
                onClick={() => document.querySelector('.hero-upload')?.scrollIntoView({ behavior: 'smooth' })}
                className="w-full mt-4 bg-brand-orange text-white py-2.5 rounded-xl font-medium hover:bg-brand-orange/90 transition-colors"
              >
                免费获取我的报告
              </button>
            </div>
            
            {/* 悬浮小卡片 - 今日统计 */}
            <div className="absolute -bottom-4 -right-4 bg-white rounded-xl shadow-lg p-3 border border-gray-100 hidden lg:block">
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                  <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
                </div>
                <div className="text-xs">
                  <p className="font-medium text-gray-900">今日活跃用户</p>
                  <p className="text-gray-500">128+ 人</p>
                </div>
              </div>
            </div>
          </div>
          
        </div>
        
        {/* 用户旅程引导 - 完整求职流程 */}
        <div className="mt-16 lg:mt-20">
          <div className="bg-white rounded-2xl p-6 lg:p-8 shadow-sm border border-gray-100">
            <p className="text-center text-gray-500 text-sm mb-6">完整的求职优化流程</p>
            <div className="flex flex-wrap items-center justify-center gap-4 lg:gap-8">
              {[
                { icon: Search, name: '简历检测', path: '/ats-checker', color: 'bg-blue-500', desc: '发现问题' },
                { icon: Edit3, name: '简历编辑', path: '/resume-editor', color: 'bg-brand-orange', desc: '一键优化' },
                { icon: FileText, name: '选择模板', path: '/templates', color: 'bg-purple-500', desc: '美化样式' },
                { icon: ListTodo, name: '投递追踪', path: '/job-tracker', color: 'bg-green-500', desc: '管理进度' },
                { icon: MessageSquare, name: '模拟面试', path: '/ai-interview', color: 'bg-indigo-500', desc: '准备面试' },
              ].map((step, index, arr) => (
                <div key={step.name} className="flex items-center gap-4">
                  <Link to={step.path} className="flex flex-col items-center group">
                    <div className={`w-12 h-12 ${step.color} rounded-xl flex items-center justify-center mb-2 group-hover:scale-110 transition-transform shadow-lg shadow-gray-200`}>
                      <step.icon className="w-5 h-5 text-white" />
                    </div>
                    <span className="font-medium text-gray-900 text-sm">{step.name}</span>
                    <span className="text-xs text-gray-500">{step.desc}</span>
                  </Link>
                  {index < arr.length - 1 && (
                    <ArrowRight className="w-5 h-5 text-gray-300 hidden lg:block" />
                  )}
                </div>
              ))}
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
