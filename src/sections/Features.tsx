import { useEffect, useMemo, useRef } from 'react';
import { Layout, Target, FileSearch, Sparkles } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

// 功能图标映射
const featureIcons: Record<string, React.ReactNode> = {
  '结构排版诊断': <Layout className="w-6 h-6 text-brand-orange" />,
  'ATS 匹配度评估': <Target className="w-6 h-6 text-brand-orange" />,
  '关键词覆盖分析': <FileSearch className="w-6 h-6 text-brand-orange" />,
  '语言表达打磨': <Sparkles className="w-6 h-6 text-brand-orange" />,
};

export default function Features() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const { config } = useSiteConfig();
  const prefersReducedMotion = useReducedMotion();

  const homepageFeatures = config.homepage?.features;
  const features = useMemo(
    () =>
      homepageFeatures && homepageFeatures.length > 0
        ? homepageFeatures
        : [
            { title: '结构排版诊断', description: '识别影响 ATS 解析和阅读体验的版式问题' },
            { title: 'ATS 匹配度评估', description: '评估与目标 JD 的匹配度和通过概率' },
            { title: '关键词覆盖分析', description: '找出职位要求但简历中缺失的关键能力词' },
            { title: '语言表达打磨', description: '用数据和结果重新包装你的经历亮点' },
          ],
    [homepageFeatures]
  );

  useEffect(() => {
    // 如果用户偏好减少动画，跳过 GSAP 动画
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      // 使用 ScrollTrigger.batch 批量处理动画，减少性能开销
      const titles = sectionRef.current?.querySelectorAll('.feature-title');
      const items = sectionRef.current?.querySelectorAll('.feature-item');

      if (titles?.length) {
        ScrollTrigger.batch(titles, {
          onEnter: (elements) => {
            gsap.fromTo(
              elements,
              { clipPath: 'inset(0 100% 0 0)', opacity: 0 },
              {
                clipPath: 'inset(0 0% 0 0)',
                opacity: 1,
                duration: 0.7,
                stagger: 0.1,
                ease: 'expo.out',
              }
            );
          },
          start: 'top 75%',
          once: true,
        });
      }

      if (items?.length) {
        ScrollTrigger.batch(items, {
          onEnter: (elements) => {
            gsap.fromTo(
              elements,
              { y: 30, opacity: 0 },
              {
                y: 0,
                opacity: 1,
                duration: 0.7,
                stagger: 0.15,
                ease: 'expo.out',
              }
            );
          },
          start: 'top 80%',
          once: true,
        });
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-7xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="feature-title text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-3 md:mb-4 tracking-tight">
            四维简历诊断
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            从结构排版、关键词覆盖、语言表达、ATS 兼容性四个维度，一次性发现所有问题，并提供针对性优化方案。
          </p>
        </div>

        {/* 核心功能 - 全宽突出展示 */}
        <div className="mb-10 md:mb-14">
          <div className="bg-gradient-to-r from-brand-orange/10 to-orange-50 rounded-3xl p-8 md:p-12 shadow-sm">
            <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 md:gap-12 items-center">
              <div className="space-y-4 md:space-y-6">
                <div className="w-14 h-14 rounded-2xl bg-brand-orange/20 flex items-center justify-center">
                  <Target className="w-7 h-7 text-brand-orange" />
                </div>
                <div>
                  <h3 className="text-2xl md:text-3xl font-bold text-foreground mb-3">
                    ATS 匹配度评估
                  </h3>
                  <p className="text-base md:text-lg text-muted-foreground leading-relaxed mb-6">
                    基于 10 万 + 大厂录取简历数据，精准评估你的简历与目标职位的匹配度，提前发现被机器筛掉的风险。
                  </p>
                  <div className="flex flex-wrap gap-3">
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>98% 准确率</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>30 秒出结果</span>
                    </div>
                    <div className="flex items-center gap-2 text-sm text-gray-600">
                      <div className="w-2 h-2 rounded-full bg-green-500" />
                      <span>免费试用</span>
                    </div>
                  </div>
                </div>
              </div>
              <div className="relative hidden lg:block">
                <div className="absolute -inset-4 bg-gradient-to-r from-brand-orange/20 to-transparent rounded-3xl blur-2xl" />
                <div className="relative bg-white rounded-2xl shadow-xl p-6">
                  <div className="space-y-4">
                    <div className="flex items-center justify-between">
                      <span className="text-sm font-medium text-gray-600">ATS 评分</span>
                      <span className="text-2xl font-bold text-brand-orange">85/100</span>
                    </div>
                    <div className="h-3 bg-gray-100 rounded-full overflow-hidden">
                      <div className="h-full w-[85%] bg-gradient-to-r from-brand-orange to-orange-500 rounded-full" />
                    </div>
                    <div className="space-y-2">
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm text-gray-600">关键词匹配度优秀</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-yellow-500" />
                        <span className="text-sm text-gray-600">格式需优化</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <div className="w-2 h-2 rounded-full bg-green-500" />
                        <span className="text-sm text-gray-600">内容质量良好</span>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>

        {/* 其他功能 - 3 列布局 */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {features.slice(0, 3).map((feature, index) => (
            <div
              key={index}
              className="feature-item bg-card rounded-2xl p-6 shadow-sm hover:shadow-md transition-shadow duration-300"
            >
              <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                {featureIcons[feature.title] || <Sparkles className="w-6 h-6 text-brand-orange" />}
              </div>
              <h3 className="text-base md:text-lg font-semibold text-foreground mb-1.5 md:mb-2">
                {feature.title}
              </h3>
              <p className="text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                {feature.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
