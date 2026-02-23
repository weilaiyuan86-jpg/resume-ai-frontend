import { useEffect, useRef, useState } from 'react';
import { ChevronDown } from 'lucide-react';
import gsap from 'gsap';
import { ScrollTrigger } from 'gsap/ScrollTrigger';
import { useReducedMotion } from '@/hooks/useReducedMotion';

gsap.registerPlugin(ScrollTrigger);

interface FAQItem {
  question: string;
  answer: string;
}

export default function FAQ() {
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(null);
  const prefersReducedMotion = useReducedMotion();

  const faqs: FAQItem[] = [
    {
      question: 'EvalShare 如何帮助我的求职？',
      answer: 'EvalShare 使用先进的 AI 技术分析你的经历和目标岗位，提供个性化的简历优化建议。我们的 ATS 检查确保你的简历能通过招聘系统的筛选，提高获得面试的几率。',
    },
    {
      question: '免费版和专业版有什么区别？',
      answer: '免费版可以创建最多 3 份简历，使用基础模板。专业版提供无限简历、所有高级模板、AI 内容建议、ATS 优化和优先支持，帮助你获得更好的求职结果。',
    },
    {
      question: '我的数据安全吗？',
      answer: '绝对安全。我们使用企业级加密保护你的个人信息。你的数据存储在安全服务器上，永远不会分享给第三方。你可以随时导出或删除你的数据。',
    },
    {
      question: '如何取消订阅？',
      answer: '你可以在账户设置中随时取消订阅，无需任何理由。取消后，你仍可使用服务直到当前计费周期结束。不收取任何取消费用。',
    },
    {
      question: 'EvalShare 支持哪些文件格式？',
      answer: '我们支持 PDF 和 Word (.docx) 格式导出。PDF 推荐用于在线申请，Word 可以进一步编辑。所有格式都经过 ATS 优化。',
    },
    {
      question: '可以退款吗？',
      answer: '我们提供 7 天无理由退款保证。如果你对服务不满意，可以在购买后 7 天内申请全额退款。',
    },
  ];

  const toggleFAQ = (index: number) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  useEffect(() => {
    if (prefersReducedMotion) return;

    const ctx = gsap.context(() => {
      const items = sectionRef.current?.querySelectorAll('.faq-item');
      if (items?.length) {
        gsap.fromTo(
          items,
          { y: 30, opacity: 0 },
          {
            y: 0,
            opacity: 1,
            duration: 0.6,
            stagger: 0.1,
            ease: 'expo.out',
            scrollTrigger: {
              trigger: sectionRef.current,
              start: 'top 75%',
              once: true,
            },
          }
        );
      }
    }, sectionRef);

    return () => ctx.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 px-4 sm:px-6 lg:px-8 bg-muted/30">
      <div className="max-w-3xl mx-auto">
        <div className="text-center mb-10 md:mb-14">
          <h2 className="text-2xl md:text-3xl lg:text-4xl font-bold text-foreground mb-3 md:mb-4 tracking-tight">
            常见问题
          </h2>
          <p className="text-sm md:text-base text-muted-foreground">
            没有找到答案？随时联系我们的支持团队。
          </p>
        </div>

          <div className="space-y-3.5 md:space-y-4">
          {faqs.map((faq, index) => (
            <div
              key={index}
              className="faq-item bg-card rounded-xl overflow-hidden shadow-sm hover:shadow-md transition-all duration-300"
            >
              <button
                className="w-full px-4 md:px-6 py-3.5 md:py-4 flex items-center justify-between text-left hover:bg-muted/50 transition-colors"
                onClick={() => toggleFAQ(index)}
                aria-expanded={openIndex === index}
              >
                <span className="font-semibold text-sm md:text-base text-foreground pr-4">{faq.question}</span>
                <ChevronDown
                  className={`w-5 h-5 text-muted-foreground transition-transform duration-300 shrink-0 ${
                    openIndex === index ? 'rotate-180' : ''
                  }`}
                />
              </button>
              <div
                className={`overflow-hidden transition-all duration-300 ease-expo-out ${
                  openIndex === index ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                }`}
              >
                <div className="px-4 md:px-6 pb-3.5 md:pb-4 text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                  {faq.answer}
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
