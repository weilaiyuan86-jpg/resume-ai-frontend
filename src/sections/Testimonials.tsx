import { useEffect, useRef } from 'react';
import { Quote } from 'lucide-react';
import gsap from 'gsap';
import { useReducedMotion } from '@/hooks/useReducedMotion';

const testimonials = [
  {
    content: '改完简历一周内就多了 6 个面试邀请，其中包括两家湾区独角兽。',
    author: 'Z. Li',
    role: '软件工程师 · 加州大学伯克利分校',
  },
  {
    content: '原本海投 0 回复，调整完 ATS 结构后，同一份简历顺利拿到纽约咨询公司的面试机会。',
    author: 'Y. Wang',
    role: '咨询顾问 · 哥伦比亚大学',
  },
  {
    content: '作为转专业选手，最怕经历讲不清。EvalShare 帮我把项目拆成亮点，最后拿到了金融科技岗 Offer。',
    author: 'L. Chen',
    role: '数据分析师 · 波士顿',
  },
  {
    content: '把 JD 贴进去，一眼就能看到缺什么。照着补充项目和关键词后，内推通过率肉眼可见提升。',
    author: 'J. Zhang',
    role: '产品经理 · 斯坦福大学',
  },
  {
    content: '第一次知道 HR 看的是哪些维度，简历从“像流水账”到“有故事感”，导师也说专业很多。',
    author: 'H. Xu',
    role: '在读硕士 · 清华大学',
  },
  {
    content: '之前以为是运气不好，后来才发现很多格式问题导致 ATS 读不出来。修完后 LinkedIn 回复率翻倍。',
    author: 'M. Liu',
    role: '前端工程师 · 西雅图',
  },
];

gsap.registerPlugin();

export default function Testimonials() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const prefersReducedMotion = useReducedMotion();

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const track = sectionRef.current?.querySelector('.testimonial-track');
      if (track) {
        gsap.fromTo(
          track,
          { x: 0 },
          {
            x: '-50%',
            duration: 40,
            ease: 'none',
            repeat: -1,
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-gradient-to-b from-background to-muted/30">
      <div className="max-w-6xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-3 md:mb-4 tracking-tight">
            用户成功案例
          </h2>
          <p className="text-sm md:text-base text-muted-foreground max-w-2xl mx-auto leading-relaxed">
            看看 EvalShare 如何帮助留学生拿到梦想 Offer
          </p>
        </div>

        <div className="relative overflow-hidden">
          <div className="testimonial-track flex gap-6 md:gap-8">
            {[...testimonials, ...testimonials].map((testimonial, index) => (
              <div
                key={`${testimonial.author}-${index}`}
                className="testimonial-card bg-card rounded-2xl p-6 md:p-8 shadow-sm hover:shadow-md transition-all duration-300 min-w-[260px] md:min-w-[320px] max-w-sm"
              >
                <Quote className="w-10 h-10 text-brand-orange/20 mb-4" />
                <p className="text-sm md:text-[15px] text-foreground leading-relaxed mb-5 md:mb-6">
                  "{testimonial.content}"
                </p>
                <div className="flex items-center gap-4">
                  <div className="w-12 h-12 rounded-full bg-brand-orange/20 flex items-center justify-center">
                    <span className="text-brand-orange font-semibold">
                      {testimonial.author.charAt(0)}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">{testimonial.author}</p>
                    <p className="text-sm text-muted-foreground">{testimonial.role}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>
          <div className="pointer-events-none absolute inset-y-0 left-0 w-12 bg-gradient-to-r from-background to-transparent" />
          <div className="pointer-events-none absolute inset-y-0 right-0 w-12 bg-gradient-to-l from-background to-transparent" />
        </div>
      </div>
    </section>
  );
}
