import { useEffect, useRef } from 'react';
import { CheckCircle } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

export default function HowItWorks() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  const steps = [
    {
      title: 'ATS 兼容性优化',
      description: '精准识别关键词缺失和格式问题，确保你的简历能顺利通过 ATS 筛选，进入 HR 视野。',
      number: 1,
    },
    {
      title: '内容亮点提炼',
      description: '将平铺直叙的经历转化为量化成果展示，用数据和亮点抓住 HR 注意力，提升简历记忆点。',
      number: 2,
    },
    {
      title: '专业规范调整',
      description: '去除照片、年龄等不适合欧美职场的信息，采用国际化标准格式，展现专业职业形象。',
      number: 3,
    },
  ];

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const cards = sectionRef.current?.querySelectorAll('.step-card');
      if (cards?.length) {
        gsap.fromTo(
          cards,
          { y: 50, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.8,
            stagger: 0.2,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 70%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-muted/30 to-background">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-3 md:mb-4 tracking-tight">
            三步提升简历竞争力
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            系统优化，让你的简历脱颖而出
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 md:gap-8">
          {steps.map((step) => (
            <div
              key={step.number}
              className="step-card relative bg-card rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-md transition-all duration-300"
            >
              <div className="w-16 h-16 rounded-full bg-brand-orange/10 flex items-center justify-center mb-6">
                <span className="text-2xl font-bold text-brand-orange">{step.number}</span>
              </div>
              
              <div className="flex items-center gap-3 mb-4">
                <CheckCircle className="w-5 h-5 text-brand-orange" />
                <h3 className="text-lg md:text-xl font-semibold text-foreground">{step.title}</h3>
              </div>
              
              <p className="text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                {step.description}
              </p>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
