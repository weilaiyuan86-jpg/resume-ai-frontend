import { useEffect, useRef } from 'react';
import { ArrowRight, Sparkles, Shield, Clock, Users, Award, CheckCircle, FileText, Target, Briefcase } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';

const benefits = [
  { icon: Shield, text: '无需信用卡' },
  { icon: Clock, text: '30 秒出结果' },
  { icon: CheckCircle, text: '7 天无理由退款' },
];

const stats = [
  { value: '3,000+', label: '成功用户', icon: Users },
  { value: '4.9/5', label: '用户评分', icon: Award },
  { value: '217%', label: '面试率提升', icon: Sparkles },
];

const quickLinks = [
  { icon: FileText, label: '简历诊断', link: '/ats-checker' },
  { icon: Target, label: '编辑简历', link: '/resume-editor' },
  { icon: Briefcase, label: '投递追踪', link: '/job-tracker' },
];

export default function CTA() {
  const prefersReducedMotion = useReducedMotion();
  const sectionRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (prefersReducedMotion) return;
    
    let ctx: { revert: () => void } | undefined;
    
    const runAnimation = async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      
      ctx = gsap.context(() => {
        gsap.fromTo('.cta-container',
          { y: 60, opacity: 0, scale: 0.95 },
          {
            y: 0, opacity: 1, scale: 1, duration: 0.8,
            scrollTrigger: { trigger: '.cta-container', start: 'top 85%' }
          }
        );
        
        gsap.fromTo('.cta-stat',
          { y: 20, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.5, stagger: 0.1,
            scrollTrigger: { trigger: '.cta-stats', start: 'top 90%' }
          }
        );
        
        gsap.fromTo('.cta-quick-links',
          { y: 30, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.6,
            scrollTrigger: { trigger: '.cta-quick-links', start: 'top 95%' }
          }
        );
      }, sectionRef);
    };
    
    runAnimation();
    return () => ctx?.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-white">
      <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="cta-container relative bg-gradient-to-br from-gray-900 via-gray-800 to-gray-900 rounded-[2.5rem] p-8 md:p-16 text-center overflow-hidden">
          {/* 背景装饰 */}
          <div className="absolute inset-0 pointer-events-none">
            <div className="absolute top-0 left-1/4 w-96 h-96 bg-brand-orange/20 rounded-full blur-3xl" />
            <div className="absolute bottom-0 right-1/4 w-96 h-96 bg-blue-500/10 rounded-full blur-3xl" />
            <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-full h-full bg-[radial-gradient(circle_at_center,rgba(255,107,53,0.1)_0%,transparent_70%)]" />
          </div>
          
          {/* 内容 */}
          <div className="relative z-10">
            {/* Badge */}
            <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm border border-white/10 text-white/90 rounded-full px-5 py-2 mb-8">
              <Sparkles className="w-4 h-4 text-brand-orange" />
              <span className="text-sm font-medium">加入 3,000+ 成功上岸的用户</span>
            </div>
            
            {/* 标题 */}
            <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-white mb-6 leading-tight">
              准备好让你的简历
              <br />
              <span className="text-transparent bg-clip-text bg-gradient-to-r from-brand-orange to-orange-300">
                脱颖而出了吗？
              </span>
            </h2>
            
            {/* 副标题 */}
            <p className="text-lg md:text-xl text-gray-400 mb-4 max-w-2xl mx-auto">
              几分钟发现简历问题，开启求职成功之路
            </p>
            <p className="text-gray-500 mb-10">
              无需注册 · 免费试用 · 即刻获得专业诊断报告
            </p>
            
            {/* CTA 按钮 */}
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4 mb-10">
              <Link to="/ats-checker">
                <Button
                  size="lg"
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white px-10 py-7 text-lg rounded-xl shadow-lg shadow-brand-orange/25 group"
                >
                  免费诊断我的简历
                  <ArrowRight className="w-5 h-5 ml-2 group-hover:translate-x-1 transition-transform" />
                </Button>
              </Link>
              <Link to="/templates">
                <Button
                  variant="outline"
                  size="lg"
                  className="bg-white/10 border-white text-white hover:bg-white hover:text-gray-900 px-8 py-7 text-lg rounded-xl transition-all"
                >
                  浏览简历模板
                </Button>
              </Link>
            </div>
            
            {/* 快速链接 */}
            <div className="cta-quick-links flex flex-wrap items-center justify-center gap-4 mb-8">
              {quickLinks.map((item, index) => (
                <Link 
                  key={index} 
                  to={item.link}
                  className="flex items-center gap-2 bg-white/5 hover:bg-white/10 rounded-full px-4 py-2 text-sm text-gray-300 transition-colors"
                >
                  <item.icon className="w-4 h-4" />
                  {item.label}
                </Link>
              ))}
            </div>
            
            {/* 信任指标 */}
            <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-gray-400 mb-12">
              {benefits.map((item, index) => (
                <div key={index} className="flex items-center gap-2">
                  <item.icon className="w-4 h-4 text-brand-orange" />
                  <span>{item.text}</span>
                </div>
              ))}
            </div>

            {/* 统计数据 */}
            <div className="cta-stats grid grid-cols-3 gap-8 max-w-lg mx-auto pt-10 border-t border-white/10">
              {stats.map((stat, index) => (
                <div key={index} className="cta-stat text-center">
                  <div className="flex items-center justify-center gap-2 mb-1">
                    <stat.icon className="w-4 h-4 text-brand-orange" />
                    <span className="text-2xl md:text-3xl font-bold text-white">{stat.value}</span>
                  </div>
                  <span className="text-sm text-gray-500">{stat.label}</span>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* 底部额外信息 */}
        <div className="mt-8 text-center">
          <p className="text-sm text-gray-500 mb-4">
            支持 PDF、DOCX 格式 · 企业级数据安全 · 分析后自动删除原文件
          </p>
          
          {/* 完整用户旅程 */}
          <div className="inline-flex items-center gap-2 bg-gray-50 rounded-full px-6 py-3">
            <span className="text-sm text-gray-600">完整求职流程：</span>
            <div className="flex items-center gap-1">
              <Link to="/ats-checker" className="text-sm text-brand-orange hover:underline">检测</Link>
              <ArrowRight className="w-3 h-3 text-gray-400" />
              <Link to="/resume-editor" className="text-sm text-brand-orange hover:underline">编辑</Link>
              <ArrowRight className="w-3 h-3 text-gray-400" />
              <Link to="/job-tracker" className="text-sm text-brand-orange hover:underline">追踪</Link>
              <ArrowRight className="w-3 h-3 text-gray-400" />
              <Link to="/ai-interview" className="text-sm text-brand-orange hover:underline">面试</Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
