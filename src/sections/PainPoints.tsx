import { useSimpleScrollAnimation } from '@/hooks/useScrollAnimation';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { 
  MailX, 
  FileWarning, 
  PenLine, 
  Target,
  Clock,
  TrendingDown,
  ArrowRight,
  Search
} from 'lucide-react';

const painPoints = [
  {
    icon: MailX,
    stat: '大多数',
    title: '海投无门：投了上百份简历却石沉大海',
    subtitle: '已读不回',
    description: '每天花费大量时间投递简历，却只有零星几个查看记录，面试邀请更是寥寥无几。问题不在于你的能力，而在于简历没有打动 HR 的关键要素。',
    details: ['缺乏 ATS 关键词优化', '项目描述平淡无奇', '没有量化成果展示'],
  },
  {
    icon: FileWarning,
    stat: '超七成',
    title: 'ATS 拦截：精心准备的简历被系统秒拒',
    subtitle: '机器过滤',
    description: '你的简历可能还没到 HR 手中就被 ATS（求职者追踪系统）过滤掉了。格式错误、缺少关键词、PDF 解析失败，都会导致简历被自动淘汰。',
    details: ['表格/图片导致解析错误', '缺少职位关键词匹配', '文件格式不兼容'],
  },
  {
    icon: PenLine,
    stat: '普遍',
    title: '无从下笔：不知道怎么写出专业项目经历',
    subtitle: '表达困难',
    description: '明明做了很棒的项目，写出来却像流水账。不知道如何用 STAR 法则组织内容，不知道如何量化成果，不知道如何突出技术亮点。',
    details: ['缺少 STAR 法则结构', '没有量化数据和成果', '技术栈描述不够突出'],
  },
];

const consequences = [
  { icon: Clock, text: '平均浪费 3-6 个月求职时间' },
  { icon: TrendingDown, text: '面试率低于行业平均水平 60%' },
  { icon: Target, text: '错过理想公司的招聘窗口期' },
];

export default function PainPoints() {
  const sectionRef = useSimpleScrollAnimation({
    headerSelector: '.pain-header',
    cardSelector: '.pain-card',
    cardStagger: 0.15,
  });

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-gradient-to-b from-gray-50 to-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="pain-header text-center mb-12">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider uppercase mb-3">
            求职困境
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            这些求职痛点，你是否也在经历？
          </h2>
          <p className="text-gray-600">
            根据我们对 <span className="font-semibold text-gray-900">3,000+</span> 名求职者的调研，
            <span className="text-brand-orange font-semibold">90%</span> 的人都卡在这些环节
          </p>
        </div>

        {/* 痛点卡片 */}
        <div className="pain-grid grid lg:grid-cols-3 gap-6 mb-12">
          {painPoints.map((point, index) => (
            <div
              key={index}
              className="pain-card bg-white rounded-2xl p-6 shadow-sm border border-gray-100 hover:shadow-lg hover:border-brand-orange/20 transition-all duration-300 group"
            >
              {/* 统计数据 */}
              <div className="text-4xl font-bold text-brand-orange/20 mb-4 group-hover:text-brand-orange/30 transition-colors">
                {point.stat}
              </div>
              
              {/* 图标 */}
              <div className="w-12 h-12 bg-gradient-to-br from-brand-orange/10 to-brand-orange/5 rounded-xl flex items-center justify-center mb-4 group-hover:scale-110 transition-transform">
                <point.icon className="w-6 h-6 text-brand-orange" />
              </div>
              
              {/* 标签 */}
              <div className="inline-block bg-gray-100 text-gray-600 text-sm px-3 py-1 rounded-full mb-3 font-medium">
                "{point.subtitle}"
              </div>
              
              {/* 标题 */}
              <h3 className="text-lg font-bold text-gray-900 mb-3 leading-snug">
                {point.title}
              </h3>
              
              {/* 描述 */}
              <p className="text-gray-600 text-sm leading-relaxed mb-4">
                {point.description}
              </p>
              
              {/* 详细问题列表 */}
              <ul className="space-y-1.5">
                {point.details.map((detail, i) => (
                  <li key={i} className="flex items-start gap-2 text-sm text-gray-500">
                    <span className="text-red-400 mt-1">•</span>
                    {detail}
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>

        {/* 后果警示 */}
        <div className="pain-card pain-consequences bg-gray-900 rounded-2xl p-6 md:p-8 mb-10">
          <h3 className="text-lg md:text-xl font-bold text-white text-center mb-6">
            如果不解决这些问题，你将面临...
          </h3>
          <div className="grid md:grid-cols-3 gap-4">
            {consequences.map((item, index) => (
              <div key={index} className="pain-consequence flex items-center gap-3 bg-white/5 rounded-xl p-4">
                <div className="w-10 h-10 bg-brand-orange/20 rounded-lg flex items-center justify-center flex-shrink-0">
                  <item.icon className="w-5 h-5 text-brand-orange" />
                </div>
                <span className="text-white text-sm font-medium">{item.text}</span>
              </div>
            ))}
          </div>
        </div>

        {/* CTA 区域 */}
        <div className="pain-card pain-cta-section">
          {/* 主要CTA */}
          <div className="text-center mb-6">
            <p className="text-gray-500 mb-4 text-sm">好消息是：这些问题都可以通过 AI 诊断快速发现并解决</p>
            <div className="flex flex-col sm:flex-row items-center justify-center gap-4">
              <Link to="/ats-checker">
                <Button
                  size="lg"
                  className="bg-brand-orange hover:bg-brand-orange/90 text-white px-8 py-5 rounded-xl shadow-lg shadow-brand-orange/25"
                >
                  <Search className="w-5 h-5 mr-2" />
                  免费诊断我的简历问题
                </Button>
              </Link>
              <Link to="/resume-editor">
                <Button
                  variant="outline"
                  size="lg"
                  className="px-8 py-5 rounded-xl"
                >
                  直接编辑简历
                  <ArrowRight className="w-4 h-4 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
          
          {/* 下一步提示 */}
          <div className="max-w-2xl mx-auto bg-gradient-to-r from-blue-50 to-indigo-50 rounded-xl p-4 border border-blue-100">
            <div className="flex items-center justify-between flex-wrap gap-4">
              <div className="flex items-center gap-3">
                <div className="w-10 h-10 bg-blue-100 rounded-lg flex items-center justify-center">
                  <ArrowRight className="w-5 h-5 text-blue-600" />
                </div>
                <div>
                  <p className="text-sm font-medium text-gray-900">推荐下一步：ATS简历检测</p>
                  <p className="text-xs text-gray-500">快速发现简历问题，获取优化建议</p>
                </div>
              </div>
              <Link to="/ats-checker">
                <Button size="sm" className="bg-blue-600 hover:bg-blue-700">
                  去检测
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </div>
    </section>
  );
}
