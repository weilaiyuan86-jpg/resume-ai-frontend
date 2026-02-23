import { useEffect, useRef, useState } from 'react';
import { CheckCircle, AlertCircle, XCircle, ChevronDown, ChevronUp, FileText, Zap, Target, TrendingUp } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Button } from '@/components/ui/button';

// 模拟报告数据
const reportData = {
  score: 62,
  maxScore: 100,
  grade: 'C',
  dimensions: [
    { name: 'ATS 兼容性', score: 58, status: 'warning', icon: Target },
    { name: '关键词匹配', score: 45, status: 'error', icon: Zap },
    { name: '格式规范', score: 78, status: 'good', icon: CheckCircle },
    { name: '内容质量', score: 65, status: 'warning', icon: FileText },
    { name: '量化成果', score: 42, status: 'error', icon: TrendingUp },
  ],
  issues: [
    {
      type: 'error',
      priority: '高',
      icon: XCircle,
      title: '缺少关键词匹配',
      impact: '可能导致 70% 的 ATS 系统无法识别你的技能',
      description: '职位描述中明确要求 React、TypeScript、性能优化等技能，但你的简历中未突出展示这些关键词。',
      suggestion: '在技能栏添加 React、TypeScript，并在项目经历中提及性能优化相关经验，使用具体的量化数据。',
    },
    {
      type: 'warning',
      priority: '中',
      icon: AlertCircle,
      title: '格式不兼容 ATS',
      impact: '可能导致解析错误或信息丢失',
      description: '简历中使用了表格布局，部分 ATS 系统无法正确解析表格内容，导致关键信息丢失。',
      suggestion: '使用纯文本布局，避免使用表格、图片、多列等复杂格式。推荐使用标准的一栏布局。',
    },
    {
      type: 'warning',
      priority: '中',
      icon: AlertCircle,
      title: '项目描述过于笼统',
      impact: 'HR 无法评估你的实际能力和贡献',
      description: '项目描述缺乏量化成果，使用了大量空泛的词汇如"负责"、"参与"，没有展示具体成果。',
      suggestion: '使用 STAR 法则重写：情境(Situation)、任务(Task)、行动(Action)、结果(Result)。添加具体数据如"提升性能 40%"、"服务 10 万+ 用户"。',
    },
    {
      type: 'warning',
      priority: '低',
      icon: AlertCircle,
      title: '缺少量化成果',
      impact: '难以体现个人价值和影响力',
      description: '5 个项目经历中，只有 1 个包含量化数据。HR 更喜欢看到具体的数字和成果。',
      suggestion: '为每个项目添加至少 1-2 个量化指标：用户量、性能提升百分比、营收贡献、开发效率提升等。',
    },
  ],
  goodPoints: [
    { title: '教育背景清晰完整', detail: '学校、专业、GPA、相关课程一目了然' },
    { title: '联系方式格式正确', detail: '邮箱、电话、LinkedIn 均符合标准格式' },
    { title: '工作经历时间线连贯', detail: '无空档期，时间顺序清晰' },
    { title: '技术栈描述具体', detail: '列出了具体使用的框架和工具' },
  ],
  suggestions: [
    '优先修复关键词匹配问题，这是影响最大的因素',
    '参考我们提供的模板重写项目描述',
    '使用 AI 改写功能快速优化表述',
    '针对目标职位调整关键词侧重点',
  ],
};

// 进度条动画组件
function AnimatedProgress({ value, color, delay = 0 }: { value: number; color: string; delay?: number }) {
  const [width, setWidth] = useState(0);
  
  useEffect(() => {
    const timer = setTimeout(() => setWidth(value), delay);
    return () => clearTimeout(timer);
  }, [value, delay]);
  
  return (
    <div className="h-2 bg-gray-100 rounded-full overflow-hidden">
      <div 
        className={`h-full ${color} rounded-full transition-all duration-1000 ease-out`}
        style={{ width: `${width}%` }}
      />
    </div>
  );
}

export default function ReportDemo() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);
  const [expandedIssue, setExpandedIssue] = useState<number | null>(0);
  const [animatedScore, setAnimatedScore] = useState(0);

  useEffect(() => {
    if (prefersReducedMotion) return;
    
    const duration = 1500;
    const steps = 60;
    const increment = reportData.score / steps;
    let current = 0;
    
    const timer = setInterval(() => {
      current += increment;
      if (current >= reportData.score) {
        setAnimatedScore(reportData.score);
        clearInterval(timer);
      } else {
        setAnimatedScore(Math.floor(current));
      }
    }, duration / steps);
    
    return () => clearInterval(timer);
  }, [prefersReducedMotion]);

  useEffect(() => {
    if (prefersReducedMotion) return;
    
    let ctx: { revert: () => void } | undefined;
    
    const runAnimation = async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      
      ctx = gsap.context(() => {
        gsap.fromTo('.report-header',
          { y: 30, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.6,
            scrollTrigger: { trigger: '.report-header', start: 'top 85%' }
          }
        );
        
        gsap.fromTo('.report-card',
          { y: 50, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.8,
            scrollTrigger: { trigger: '.report-card', start: 'top 75%' }
          }
        );
      }, sectionRef);
    };
    
    runAnimation();
    return () => ctx?.revert();
  }, [prefersReducedMotion]);

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-500';
    if (score >= 60) return 'text-yellow-500';
    return 'text-red-500';
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case 'good': return 'text-green-500 bg-green-50';
      case 'warning': return 'text-yellow-500 bg-yellow-50';
      case 'error': return 'text-red-500 bg-red-50';
      default: return 'text-gray-500 bg-gray-50';
    }
  };

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-gray-900 text-white">
      <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="report-header text-center mb-16">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider uppercase mb-3">
            诊断报告示例
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold mb-6">
            这是你将会收到的专业诊断报告
          </h2>
          <p className="text-gray-400 text-lg max-w-2xl mx-auto">
            详细的评分、具体的问题定位、可执行的改进建议，让你的简历焕然一新
          </p>
        </div>

        {/* 报告卡片 */}
        <div className="report-card bg-white rounded-3xl overflow-hidden shadow-2xl">
          {/* 报告头部 */}
          <div className="bg-gradient-to-r from-gray-50 to-white px-8 py-6 border-b border-gray-100">
            <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
              <div className="flex items-center gap-4">
                <div className="w-12 h-12 bg-brand-orange/10 rounded-xl flex items-center justify-center">
                  <FileText className="w-6 h-6 text-brand-orange" />
                </div>
                <div>
                  <h3 className="font-bold text-gray-900 text-lg">简历诊断报告</h3>
                  <p className="text-sm text-gray-500">zhang_resume.pdf · 2024.01.15</p>
                </div>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-right">
                  <div className={`text-4xl font-bold ${getScoreColor(animatedScore)}`}>
                    {animatedScore}
                    <span className="text-xl text-gray-400">/100</span>
                  </div>
                  <p className="text-sm text-gray-500">综合评分 · 等级 {reportData.grade}</p>
                </div>
              </div>
            </div>
          </div>

          {/* 报告内容 */}
          <div className="p-8">
            {/* 各项维度评分 */}
            <div className="mb-10">
              <h4 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                <Target className="w-5 h-5 text-brand-orange" />
                各维度评分
              </h4>
              <div className="grid md:grid-cols-2 gap-6">
                {reportData.dimensions.map((dim, index) => (
                  <div key={index} className="flex items-center gap-4">
                    <div className={`w-10 h-10 rounded-lg flex items-center justify-center ${getStatusColor(dim.status)}`}>
                      <dim.icon className="w-5 h-5" />
                    </div>
                    <div className="flex-1">
                      <div className="flex justify-between mb-1">
                        <span className="text-sm font-medium text-gray-700">{dim.name}</span>
                        <span className={`text-sm font-bold ${getScoreColor(dim.score)}`}>{dim.score}%</span>
                      </div>
                      <AnimatedProgress 
                        value={dim.score} 
                        color={dim.score >= 80 ? 'bg-green-500' : dim.score >= 60 ? 'bg-yellow-500' : 'bg-red-500'}
                        delay={index * 100}
                      />
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 关键问题 */}
            <div className="mb-10">
              <h4 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-amber-500" />
                关键问题 ({reportData.issues.length} 项)
              </h4>
              
              <div className="space-y-4">
                {reportData.issues.map((issue, index) => (
                  <div 
                    key={index}
                    className="border border-gray-200 rounded-xl overflow-hidden hover:border-brand-orange/30 transition-colors"
                  >
                    <button
                      className="w-full px-5 py-4 flex items-center gap-4 hover:bg-gray-50 transition-colors text-left"
                      onClick={() => setExpandedIssue(expandedIssue === index ? null : index)}
                    >
                      <issue.icon className={`w-5 h-5 flex-shrink-0 ${issue.type === 'error' ? 'text-red-500' : 'text-amber-500'}`} />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <span className="font-semibold text-gray-900">{issue.title}</span>
                          <span className={`text-xs px-2 py-0.5 rounded-full ${issue.priority === '高' ? 'bg-red-100 text-red-600' : 'bg-yellow-100 text-yellow-600'}`}>
                            {issue.priority}优先级
                          </span>
                        </div>
                        <p className="text-sm text-red-500 mt-0.5">影响：{issue.impact}</p>
                      </div>
                      {expandedIssue === index ? (
                        <ChevronUp className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-400 flex-shrink-0" />
                      )}
                    </button>
                    {expandedIssue === index && (
                      <div className="px-5 pb-5 pl-14 bg-gray-50">
                        <p className="text-gray-600 mb-3">{issue.description}</p>
                        <div className="bg-green-50 border border-green-100 rounded-lg p-4">
                          <p className="text-sm text-green-800">
                            <span className="font-bold">💡 改进建议：</span>{issue.suggestion}
                          </p>
                        </div>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </div>

            {/* 优势亮点 */}
            <div className="mb-10">
              <h4 className="font-bold text-gray-900 mb-6 flex items-center gap-2">
                <CheckCircle className="w-5 h-5 text-green-500" />
                优势亮点 ({reportData.goodPoints.length} 项)
              </h4>
              <div className="grid md:grid-cols-2 gap-4">
                {reportData.goodPoints.map((point, index) => (
                  <div key={index} className="flex items-start gap-3 bg-green-50 rounded-lg p-4">
                    <span className="text-green-500 mt-0.5">✓</span>
                    <div>
                      <p className="font-medium text-gray-900">{point.title}</p>
                      <p className="text-sm text-gray-500">{point.detail}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            {/* 优化建议清单 */}
            <div className="bg-brand-orange/5 border border-brand-orange/20 rounded-xl p-6 mb-8">
              <h4 className="font-bold text-gray-900 mb-4">🎯 优化行动清单</h4>
              <ol className="space-y-2">
                {reportData.suggestions.map((suggestion, index) => (
                  <li key={index} className="flex items-start gap-3 text-gray-700">
                    <span className="w-6 h-6 bg-brand-orange text-white rounded-full flex items-center justify-center text-sm font-bold flex-shrink-0">
                      {index + 1}
                    </span>
                    {suggestion}
                  </li>
                ))}
              </ol>
            </div>
          </div>

          {/* 底部 CTA */}
          <div className="bg-gray-50 px-8 py-6 border-t border-gray-100 text-center">
            <p className="text-gray-600 mb-4">上传你的简历，获取同样详细的诊断报告</p>
            <Button
              onClick={() => window.scrollTo({ top: 0, behavior: 'smooth' })}
              size="lg"
              className="bg-brand-orange hover:bg-brand-orange/90 text-white px-10"
            >
              免费获取我的诊断报告
            </Button>
          </div>
        </div>
      </div>
    </section>
  );
}
