import { useEffect, useRef, useState } from 'react';
import { ChevronDown, MessageCircle, Mail, HelpCircle, Search } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';

const faqs = [
  {
    category: '基础问题',
    question: 'EvalShare 是什么？它能帮我解决什么问题？',
    answer: 'EvalShare 是专业的 AI 简历评估诊断平台，专为留学生和求职者设计。我们帮助你解决三大核心问题：1）简历被 ATS 系统自动过滤；2）项目描述不够专业，无法打动 HR；3）不知道如何针对性优化简历。通过 AI 深度诊断，你可以快速发现简历问题，获得具体改进建议。',
  },
  {
    category: '基础问题',
    question: '使用 EvalShare 需要付费吗？',
    answer: 'EvalShare 提供免费版本，包含基础 ATS 检测、简历综合评分、3 份简历存储空间。专业版解锁全部功能：深度诊断报告、AI 智能改写、无限简历存储、求职追踪看板等。免费版完全够用，专业版适合有明确求职目标、希望快速提升的用户。',
  },
  {
    category: '安全隐私',
    question: '我的简历数据安全吗？',
    answer: '绝对安全。我们采用企业级 AES-256 加密技术存储和传输简历数据。分析完成后，原始简历文件会自动删除，仅保留匿名化的诊断报告。我们严格遵守 GDPR 和《个人信息保护法》，绝不会将你的简历或个人信息出售、共享给任何第三方。',
  },
  {
    category: '功能使用',
    question: '什么是 ATS 检测？为什么重要？',
    answer: 'ATS（Applicant Tracking System）是超过 90% 的大公司使用的自动简历筛选系统。ATS 会在简历到达 HR 之前自动解析、评分、过滤简历。常见问题包括：PDF 解析失败、缺少关键词、格式错误等。如果你的简历 ATS 兼容性差，即使能力再强，HR 也看不到你的简历。',
  },
  {
    category: '功能使用',
    question: '支持哪些文件格式？',
    answer: '目前支持 PDF 和 DOCX（Microsoft Word）格式。建议选择 PDF 格式上传，因为 PDF 能最好地保持格式一致性，且被所有 ATS 系统支持。文件大小限制为 10MB。',
  },
  {
    category: '售后支持',
    question: '如果对服务不满意，可以退款吗？',
    answer: '当然可以。我们提供 7 天无理由退款保证。如果你在购买专业版后 7 天内对服务不满意，只需联系客服（微信：evalshare 或邮箱：support@evalshare.com），我们会全额退款。退款将在 3-5 个工作日内原路返回。',
  },
];

const categories = [...new Set(faqs.map(f => f.category))];

function FAQItem({
  question,
  answer,
  isOpen,
  onClick,
  supportEmail
}: {
  question: string;
  answer: string;
  isOpen: boolean;
  onClick: () => void;
  supportEmail: string;
}) {
  return (
    <div className="border border-gray-200 rounded-xl overflow-hidden bg-white hover:border-brand-orange/30 transition-colors">
      <button
        className="w-full px-6 py-5 flex items-center justify-between text-left gap-4"
        onClick={onClick}
      >
        <span className="font-semibold text-gray-900 pr-4">{question}</span>
        <ChevronDown
          className={`w-5 h-5 text-gray-400 flex-shrink-0 transition-transform duration-300 ${isOpen ? 'rotate-180' : ''}`}
        />
      </button>
      <div
        className={`overflow-hidden transition-all duration-300 ease-out ${
          isOpen ? 'max-h-[320px]' : 'max-h-0'
        }`}
      >
        <div className="px-6 pb-5">
          <p className="text-gray-600 leading-relaxed">
            {answer.replace(/support@evalshare\.com/g, supportEmail)}
          </p>
        </div>
      </div>
    </div>
  );
}

export default function FAQAccordion() {
  const prefersReducedMotion = useReducedMotion();
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  const sectionRef = useRef<HTMLDivElement>(null);
  const [openIndex, setOpenIndex] = useState<number | null>(0);
  const [activeCategory, setActiveCategory] = useState<string>('全部');
  const [searchQuery, setSearchQuery] = useState('');

  const filteredFaqs = faqs.filter(faq => {
    const matchesCategory = activeCategory === '全部' || faq.category === activeCategory;
    const matchesSearch = searchQuery === '' || 
      faq.question.toLowerCase().includes(searchQuery.toLowerCase()) ||
      faq.answer.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesCategory && matchesSearch;
  });

  useEffect(() => {
    if (prefersReducedMotion) return;
    
    let ctx: { revert: () => void } | undefined;
    
    const runAnimation = async () => {
      const gsap = (await import('gsap')).default;
      const { ScrollTrigger } = await import('gsap/ScrollTrigger');
      gsap.registerPlugin(ScrollTrigger);
      
      ctx = gsap.context(() => {
        gsap.fromTo('.faq-header',
          { y: 30, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.6,
            scrollTrigger: { trigger: '.faq-header', start: 'top 85%' }
          }
        );
        
        gsap.fromTo('.faq-item',
          { y: 30, opacity: 0 },
          {
            y: 0, opacity: 1, duration: 0.5, stagger: 0.1,
            scrollTrigger: { trigger: '.faq-list', start: 'top 80%' }
          }
        );
      }, sectionRef);
    };
    
    runAnimation();
    return () => ctx?.revert();
  }, [prefersReducedMotion]);

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-gray-50">
      <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="faq-header text-center mb-12">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider uppercase mb-3">
            帮助中心
          </span>
          <h2 className="text-3xl md:text-4xl lg:text-5xl font-bold text-gray-900 mb-6">
            常见问题解答
          </h2>
          <p className="text-gray-600 text-lg">
            找不到答案？随时联系我们的客服团队
          </p>
        </div>

        {/* 搜索框 */}
        <div className="relative mb-8">
          <Search className="absolute left-4 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
          <input
            type="text"
            placeholder="搜索问题..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-12 pr-4 py-3 bg-white border border-gray-200 rounded-xl focus:outline-none focus:border-brand-orange focus:ring-2 focus:ring-brand-orange/20 transition-all"
          />
        </div>

        {/* 分类筛选 */}
        <div className="flex flex-wrap gap-2 mb-8 justify-center">
          {['全部', ...categories].map((cat) => (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`px-4 py-2 rounded-full text-sm font-medium transition-all ${
                activeCategory === cat
                  ? 'bg-brand-orange text-white'
                  : 'bg-white text-gray-600 hover:bg-gray-100'
              }`}
            >
              {cat}
            </button>
          ))}
        </div>

        {/* FAQ 列表 */}
        <div className="faq-list space-y-4">
          {filteredFaqs.map((faq, index) => (
            <div key={index} className="faq-item">
              <FAQItem
                question={faq.question}
                answer={faq.answer}
                isOpen={openIndex === index}
                onClick={() => setOpenIndex(openIndex === index ? null : index)}
                supportEmail={supportEmail}
              />
            </div>
          ))}
        </div>

        {/* 没有找到答案 */}
        <div className="mt-12 bg-white rounded-2xl p-8 border border-gray-200">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-14 h-14 bg-brand-orange/10 rounded-xl flex items-center justify-center">
                <HelpCircle className="w-7 h-7 text-brand-orange" />
              </div>
              <div>
                <h3 className="font-semibold text-gray-900 text-lg">还有其他问题？</h3>
                <p className="text-gray-500">我们的客服团队随时为你解答</p>
              </div>
            </div>
            <div className="flex gap-3">
              <Button variant="outline" className="gap-2">
                <Mail className="w-4 h-4" />
                发送邮件
              </Button>
              <Button className="bg-brand-orange hover:bg-brand-orange/90 gap-2">
                <MessageCircle className="w-4 h-4" />
                微信咨询
              </Button>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
