import { Upload, Search, FileCheck, ArrowRight, Clock, Sparkles, Shield, Edit3, ListTodo, MessageSquare } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { useScrollAnimation } from '@/hooks/useScrollAnimation';
import { USER_JOURNEY_STEPS, PLATFORM_STATS } from '@/constants/homepageData';

const steps = [
  {
    number: '01',
    icon: Upload,
    title: '上传简历',
    subtitle: '支持多种格式',
    description: '拖拽或点击上传你的简历，支持 PDF、DOCX 格式。即刻完成上传，快速开始诊断。我们采用企业级加密，确保你的简历数据安全。',
    time: PLATFORM_STATS.analysisTime,
    details: ['PDF / DOCX 格式支持', '最大 10MB 文件', '企业级 AES-256 加密', '分析后自动删除原文件'],
    color: 'from-blue-500 to-blue-600',
  },
  {
    number: '02',
    icon: Search,
    title: 'AI 深度诊断',
    subtitle: '多维度全面扫描',
    description: 'AI 从 ATS 兼容性、关键词匹配、格式规范、内容质量等维度深度分析，生成详细诊断报告，精准定位简历问题。',
    time: '2 分钟',
    details: ['ATS 兼容性检测', '关键词匹配度分析', '格式规范检查', '内容质量评估', '行业对比分析'],
    color: 'from-brand-orange to-orange-500',
  },
  {
    number: '03',
    icon: FileCheck,
    title: '获取报告并优化',
    subtitle: '针对性改进建议',
    description: '查看详细诊断报告，根据 AI 的具体建议修改简历。使用智能编辑器一键优化，快速提升简历质量，获得更多面试机会。',
    time: '立刻开始',
    details: ['详细的改进建议', 'STAR 法则智能改写', '量化成果生成', '实时预览效果', `面试率提升 ${PLATFORM_STATS.improvement}`],
    color: 'from-green-500 to-emerald-600',
  },
];

const benefits = [
  { icon: Clock, title: `${PLATFORM_STATS.analysisTime}快速分析`, desc: '即时获得诊断结果' },
  { icon: Sparkles, title: 'AI 智能优化', desc: '一键生成专业描述' },
  { icon: Shield, title: '数据安全保障', desc: '企业级加密存储' },
];

// 工具图标映射
const toolIconMap: Record<string, typeof Search> = {
  '简历检测': Search,
  '简历编辑': Edit3,
  '选择模板': FileCheck,
  '投递追踪': ListTodo,
  '模拟面试': MessageSquare,
};

export default function ProcessSteps() {
  const sectionRef = useScrollAnimation({
    animations: [
      { selector: '.process-header', from: { y: 30, opacity: 0 }, to: { y: 0, opacity: 1 } },
      { selector: '.process-step', from: { y: 50, opacity: 0 }, to: { y: 0, opacity: 1 }, stagger: 0.2 },
      { selector: '.process-line', from: { scaleX: 0 }, to: { scaleX: 1 }, stagger: 0.2 },
      { selector: '.process-benefit', from: { y: 30, opacity: 0 }, to: { y: 0, opacity: 1 } },
    ],
  });

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="process-header text-center mb-14">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider uppercase mb-3">
            使用流程
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            简单 3 步，搞定你的简历
          </h2>
          <p className="text-gray-600">
            简单三步，快速获得专业诊断报告
          </p>
        </div>

        {/* 步骤 */}
        <div className="process-steps relative mb-14">
          {/* 连接线 - 桌面端显示 */}
          <div className="hidden lg:block absolute top-24 left-[16.67%] right-[16.67%] h-1 bg-gray-100">
            <div className="process-line absolute inset-0 bg-gradient-to-r from-blue-500 via-brand-orange to-green-500 origin-left" style={{ transform: 'scaleX(0)' }} />
          </div>

          <div className="grid lg:grid-cols-3 gap-6 lg:gap-10">
            {steps.map((step, index) => (
              <div key={index} className="process-step relative">
                {/* 步骤卡片 */}
                <div className="bg-white rounded-2xl p-6 border border-gray-100 hover:border-brand-orange/30 hover:shadow-lg transition-all duration-300 h-full">
                  {/* 图标和时间 */}
                  <div className="flex items-center justify-between mb-5">
                    <div className={`w-14 h-14 bg-gradient-to-br ${step.color} rounded-xl flex items-center justify-center shadow-lg`}>
                      <step.icon className="w-7 h-7 text-white" />
                    </div>
                    <span className="inline-flex items-center gap-1 bg-gray-100 text-gray-700 text-sm px-3 py-1.5 rounded-full font-medium">
                      <Clock className="w-3.5 h-3.5" />
                      {step.time}
                    </span>
                  </div>

                  {/* 序号和标题 */}
                  <div className="mb-4">
                    <span className="text-4xl font-bold text-gray-100">{step.number}</span>
                    <div className="mt-1">
                      <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                        {step.subtitle}
                      </span>
                      <h3 className="text-xl font-bold text-gray-900 mt-1">
                        {step.title}
                      </h3>
                    </div>
                  </div>

                  {/* 描述 */}
                  <p className="text-gray-600 text-sm leading-relaxed mb-5">
                    {step.description}
                  </p>

                  {/* 详细列表 */}
                  <ul className="space-y-1.5">
                    {step.details.map((detail, i) => (
                      <li key={i} className="flex items-center gap-2 text-sm text-gray-500">
                        <span className="w-1.5 h-1.5 bg-brand-orange rounded-full" />
                        {detail}
                      </li>
                    ))}
                  </ul>
                </div>

                {/* 箭头 - 移动端显示 */}
                {index < steps.length - 1 && (
                  <div className="lg:hidden flex justify-center my-4">
                    <ArrowRight className="w-5 h-5 text-gray-300 rotate-90" />
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>

        {/* 额外优势 */}
        <div className="process-benefits flex flex-wrap justify-center gap-4 mb-10">
          {benefits.map((item, index) => (
            <div 
              key={index} 
              className="process-benefit flex items-center gap-3 bg-gray-50 rounded-xl px-5 py-3"
            >
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <item.icon className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">{item.title}</h4>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
            </div>
          ))}
        </div>

        {/* CTA */}
        <div className="text-center">
          <Link to="/ats-checker">
            <Button
              size="lg"
              className="bg-brand-orange hover:bg-brand-orange/90 text-white px-8 py-5 rounded-xl shadow-lg shadow-brand-orange/25"
            >
              立即免费体验
              <ArrowRight className="w-4 h-4 ml-2" />
            </Button>
          </Link>
          <p className="text-gray-500 mt-3 text-sm">免费试用 · {PLATFORM_STATS.analysisTime}出结果 · 不满意可退款</p>
        </div>

        {/* 工具推荐 */}
        <div className="mt-14 pt-14 border-t border-gray-100">
          <p className="text-center text-gray-500 text-sm mb-6">求职成功必备工具</p>
          <div className="flex flex-wrap justify-center gap-4">
            {USER_JOURNEY_STEPS.map((tool) => {
              const ToolIcon = toolIconMap[tool.name] || Search;
              return (
                <Link
                  key={tool.name}
                  to={tool.path}
                  className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 hover:border-brand-orange hover:shadow-md transition-all"
                >
                  <div className={`w-8 h-8 ${tool.color} rounded-lg flex items-center justify-center`}>
                    <ToolIcon className="w-4 h-4 text-white" />
                  </div>
                  <span className="font-medium text-gray-900 text-sm">{tool.name}</span>
                </Link>
              );
            })}
          </div>
        </div>
      </div>
    </section>
  );
}
