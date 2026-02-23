import { useEffect, useRef } from 'react';
import { Star, Quote } from 'lucide-react';
import { useReducedMotion } from '@/hooks/useReducedMotion';
import { useSimpleScrollAnimation } from '@/hooks/useScrollAnimation';
import { PLATFORM_STATS } from '@/constants/homepageData';
import { ensureGSAP } from '@/lib/gsap';

// 多样化求职成功评价
const testimonials = [
  // 大厂案例（保留4个）
  {
    content: '用了 EvalShare 优化简历后，2 周内收到 Google、Meta、Amazon 的面试邀请！原来我的简历 ATS 兼容性只有 42%，优化后涨到 91%。',
    author: 'Alex Chen',
    role: 'Software Engineer',
    company: 'Google',
    avatar: 'AC',
    rating: 5,
    color: 'bg-blue-500',
    highlight: 'Google L4 Offer',
  },
  {
    content: '作为 new grad，最怕简历过不了 ATS。EvalShare 帮我发现缺少太多 keywords，优化后一周内拿到 5 个 OA！',
    author: 'Emily Zhang',
    role: 'New Grad',
    company: 'Apple',
    avatar: 'EZ',
    rating: 5,
    color: 'bg-gray-600',
    highlight: 'Apple NCG',
  },
  {
    content: '转码选手最怕写不出 impact。AI 帮我挖掘了很多有价值的 details，终于拿到第一个大厂面试！',
    author: 'Ryan Li',
    role: 'Software Engineer',
    company: 'Uber',
    avatar: 'RL',
    rating: 5,
    color: 'bg-green-500',
    highlight: 'Uber SWE II',
  },
  {
    content: '毕业投了 200+ 份简历都没结果，差点放弃。用 EvalShare 发现是 format 问题导致系统解析失败，改完后终于拿到面试！',
    author: 'Rachel Zhao',
    role: 'New Grad',
    company: 'Salesforce',
    avatar: 'RZ',
    rating: 5,
    color: 'bg-cyan-600',
    highlight: 'Salesforce AMTS',
  },
  
  // 中小型/创业公司（新增）
  {
    content: '不是只有大厂才需要好简历！投了 10 家 startup，8 家回复，最后选了最符合我职业规划的 Series B 公司。',
    author: 'Mark Zhang',
    role: 'Full Stack Engineer',
    company: 'Notion',
    avatar: 'MZ',
    rating: 5,
    color: 'bg-slate-600',
    highlight: 'Notion Engineer',
  },
  {
    content: '从金融转行 tech，完全不知道怎么写技术简历。EvalShare 的 AI 改写帮我把过去的项目经历转换成 tech 友好的表述。',
    author: 'Lisa Wang',
    role: 'Data Analyst',
    company: 'Databricks',
    avatar: 'LW',
    rating: 5,
    color: 'bg-red-500',
    highlight: '转行成功',
  },
  {
    content: '在国内求职，用 EvalShare 优化中文简历。发现原来中文简历也有 ATS 系统，改完后字节、阿里都给了面试。',
    author: '张伟',
    role: '后端工程师',
    company: '字节跳动',
    avatar: 'ZW',
    rating: 5,
    color: 'bg-blue-500',
    highlight: '字节跳动 Offer',
  },
  {
    content: '自由职业者想回公司上班，简历空窗期不知道怎么写。诊断报告给了很实用的建议，成功拿到 Fintech 公司 offer。',
    author: 'Jennifer Liu',
    role: 'Product Designer',
    company: 'Robinhood',
    avatar: 'JL',
    rating: 5,
    color: 'bg-green-600',
    highlight: '重返职场',
  },
  
  // 非技术岗位（新增）
  {
    content: '产品经理也需要 ATS 优化！之前以为只有工程师才需要，没想到 PM 简历也要过系统筛选。优化后面试率翻倍。',
    author: 'Sarah Wang',
    role: 'Product Manager',
    company: 'Doordash',
    avatar: 'SW',
    rating: 5,
    color: 'bg-red-500',
    highlight: 'PM 求职成功',
  },
  {
    content: '销售转客户成功经理，用 STAR 法则改写了所有客户案例。新简历让 HR 一眼看出我的价值。',
    author: 'Michael Chen',
    role: 'Customer Success',
    company: 'Zoom',
    avatar: 'MC',
    rating: 5,
    color: 'bg-blue-400',
    highlight: '转行 CSM',
  },
  
  // 免费版成功案例（新增）
  {
    content: '免费版就很够用了！诊断报告指出的 3 个关键问题改完之后，第二天就收到面试邀请。',
    author: 'Amanda Liu',
    role: 'UI Engineer',
    company: 'Figma',
    avatar: 'AL',
    rating: 5,
    color: 'bg-purple-500',
    highlight: '免费版成功',
  },
  {
    content: '把 EvalShare 推荐给了整个求职群，大家反馈都特别好。特别是 ATS checker，很多人第一次知道自己被 filter 了。',
    author: 'Jason Wang',
    role: 'ML Engineer',
    company: 'Midjourney',
    avatar: 'JW',
    rating: 5,
    color: 'bg-teal-500',
    highlight: '推荐给了朋友',
  },
];

// 复制一份用于无缝滚动
const duplicatedTestimonials = [...testimonials, ...testimonials];

export default function TestimonialsWall() {
  const prefersReducedMotion = useReducedMotion();
  const scrollRef = useRef<HTMLDivElement>(null);
  const animationRef = useRef<any>(null);

  // 使用新的 Hook 处理滚动动画
  const sectionRef = useSimpleScrollAnimation({
    headerSelector: '.testimonial-header',
    cardSelector: '.testimonial-card',
    cardStagger: 0.1,
  });

  // 无限滚动动画
  useEffect(() => {
    if (prefersReducedMotion || !scrollRef.current) return;

    const runAnimation = async () => {
      const result = await ensureGSAP();
      if (!result || !scrollRef.current) return;
      const { gsap } = result as any;
      const scrollWidth = scrollRef.current.scrollWidth / 2;

      animationRef.current = gsap.to(scrollRef.current, {
        x: -scrollWidth,
        duration: 60,
        ease: 'none',
        repeat: -1,
      });
    };

    runAnimation();

    return () => {
      animationRef.current?.kill();
    };
  }, [prefersReducedMotion]);

  // 鼠标悬停暂停
  const handleMouseEnter = () => {
    if (prefersReducedMotion || !animationRef.current) return;
    animationRef.current.timeScale(0);
  };

  const handleMouseLeave = () => {
    if (prefersReducedMotion || !animationRef.current) return;
    animationRef.current.timeScale(1);
  };

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-gray-50 overflow-hidden">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mb-12">
        {/* 标题 */}
        <div className="testimonial-header text-center">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider mb-3">
            成功案例
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            他们都在用易简历拿到大厂Offer
          </h2>
          <div className="flex items-center justify-center gap-2 mb-3">
            <div className="flex">
              {[...Array(5)].map((_, i) => (
                <Star key={i} className="w-5 h-5 text-amber-400 fill-amber-400" />
              ))}
            </div>
            <span className="text-lg font-bold text-gray-900 ml-2">4.9</span>
            <span className="text-gray-500">/ 5.0</span>
          </div>
          <p className="text-gray-500 text-sm">
            基于 <span className="font-semibold text-gray-900">1,200+</span> 位求职者的真实评价
          </p>
        </div>
      </div>

      {/* 滚动评价墙 */}
      <div
        className="relative"
        onMouseEnter={handleMouseEnter}
        onMouseLeave={handleMouseLeave}
      >
        {/* 渐变遮罩 */}
        <div className="absolute left-0 top-0 bottom-0 w-24 bg-gradient-to-r from-gray-50 to-transparent z-10 pointer-events-none" />
        <div className="absolute right-0 top-0 bottom-0 w-24 bg-gradient-to-l from-gray-50 to-transparent z-10 pointer-events-none" />

        {/* 滚动容器 */}
        <div
          ref={scrollRef}
          className="flex gap-5 px-4"
          style={{ width: 'max-content' }}
        >
          {duplicatedTestimonials.map((item, index) => (
            <div
              key={index}
              className="testimonial-card w-[360px] flex-shrink-0 bg-white rounded-xl p-5 shadow-sm hover:shadow-md transition-all duration-300 border border-gray-100 group"
            >
              {/* 引号图标 */}
              <Quote className="w-6 h-6 text-gray-200 mb-3 group-hover:text-brand-orange/20 transition-colors" />

              {/* 评分 */}
              <div className="flex gap-0.5 mb-3">
                {[...Array(item.rating)].map((_, i) => (
                  <Star key={i} className="w-3.5 h-3.5 text-amber-400 fill-amber-400" />
                ))}
              </div>

              {/* 内容 */}
              <p className="text-gray-700 mb-4 text-sm leading-relaxed line-clamp-4">
                "{item.content}"
              </p>

              {/* 高亮标签 */}
              <div className="inline-block bg-brand-orange/10 text-brand-orange text-xs px-2.5 py-1 rounded-full mb-3 font-medium">
                {item.highlight}
              </div>

              {/* 作者 */}
              <div className="flex items-center gap-3 pt-3 border-t border-gray-100">
                <div className={`w-9 h-9 ${item.color} rounded-full flex items-center justify-center text-white font-bold text-sm`}>
                  {item.avatar}
                </div>
                <div className="flex-1 min-w-0">
                  <p className="font-semibold text-gray-900 text-sm truncate">{item.author}</p>
                  <p className="text-xs text-gray-500">{item.role}</p>
                </div>
                <div className="text-right">
                  <p className="text-xs text-brand-orange font-medium">{item.company}</p>
                </div>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 底部统计 */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 mt-12">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-6 text-center">
          <div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900">{PLATFORM_STATS.users}</div>
            <div className="text-xs text-gray-500">大厂Offer</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900">{PLATFORM_STATS.improvement}</div>
            <div className="text-xs text-gray-500">面试率提升</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900">{PLATFORM_STATS.accuracy}</div>
            <div className="text-xs text-gray-500">检测准确率</div>
          </div>
          <div>
            <div className="text-2xl md:text-3xl font-bold text-gray-900">{PLATFORM_STATS.rating}</div>
            <div className="text-xs text-gray-500">用户评分</div>
          </div>
        </div>
      </div>
    </section>
  );
}
