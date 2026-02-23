import { 
  Search, 
  Edit3, 
  BarChart3, 
  ArrowRight,
  CheckCircle2,
  Zap,
  Shield,
  Target,
  FileText,
  MessageSquare
} from 'lucide-react';
import { useSimpleScrollAnimation } from '@/hooks/useScrollAnimation';
import { Button } from '@/components/ui/button';
import { Link } from 'react-router-dom';
import { USER_JOURNEY_STEPS, PLATFORM_STATS } from '@/constants/homepageData';

const features = [
  {
    icon: Search,
    title: 'AI 深度简历诊断',
    subtitle: '解决"海投无门"问题',
    description: '投了上百份简历却石沉大海？AI 深度扫描你的简历，精准定位 ATS 兼容性、关键词匹配度等问题。基于 10 万+ 大厂录取简历训练，生成专业诊断报告，让简历不再被系统秒拒。',
    highlights: [
      'ATS 兼容性检测',
      '关键词匹配度分析',
      '格式规范检查',
      '内容质量评估',
      '行业对比分析',
    ],
    stats: { value: PLATFORM_STATS.accuracy, label: '诊断准确率' },
    color: 'from-blue-500 to-indigo-600',
    bgColor: 'bg-blue-50',
    iconColor: 'text-blue-600',
    link: '/ats-checker',
    learnMoreText: '免费诊断简历 →',
  },
  {
    icon: Edit3,
    title: '智能简历编辑器',
    subtitle: '解决"无从下笔"难题',
    description: '明明做了很棒的项目，写出来却像流水账？AI 自动使用 STAR 法则帮你重写项目经历，生成专业、量化的描述。支持实时预览 ATS 效果，一键导出 PDF。',
    highlights: [
      'STAR 法则智能改写',
      '量化成果自动生成',
      '技术关键词推荐',
      '实时 ATS 预览',
      '多模板一键切换',
    ],
    stats: { value: '3x', label: '效率提升' },
    color: 'from-brand-orange to-orange-500',
    bgColor: 'bg-orange-50',
    iconColor: 'text-brand-orange',
    link: '/resume-editor',
    learnMoreText: '免费编辑简历 →',
  },
  {
    icon: BarChart3,
    title: '求职数据追踪看板',
    subtitle: '告别投递混乱',
    description: '投递记录杂乱无章，不知道哪些公司回复了？可视化追踪每一次投递和面试，自动分析转化率，提醒你跟进待回复的投递，让求职进度一目了然。',
    highlights: [
      '投递记录自动追踪',
      '面试进度可视化',
      '转化率数据分析',
      '提醒待跟进事项',
      '求职策略优化建议',
    ],
    stats: { value: PLATFORM_STATS.improvement, label: '面试率提升' },
    color: 'from-green-500 to-emerald-600',
    bgColor: 'bg-green-50',
    iconColor: 'text-green-600',
    link: '/job-tracker',
    learnMoreText: '免费追踪进度 →',
  },
];

const additionalFeatures = [
  { icon: Zap, title: `${PLATFORM_STATS.analysisTime}快速分析`, desc: '上传简历即刻获得诊断结果', link: '/ats-checker' },
  { icon: Shield, title: '数据安全保障', desc: 'AES-256 加密，分析后自动删除' },
  { icon: Target, title: '模拟面试练习', desc: 'AI模拟面试，提升面试技巧', link: '/ai-interview' },
  { icon: FileText, title: '专业模板库', desc: '80+套ATS优化模板', link: '/templates' },
];

export default function FeaturesGrid() {
  const sectionRef = useSimpleScrollAnimation({
    headerSelector: '.feature-header',
    cardSelector: '.feature-card',
    cardStagger: 0.2,
  });

  // 获取用户旅程的路径文本
  const getJourneyPathText = () => {
    const stepNames = USER_JOURNEY_STEPS.map(step => step.name);
    return `推荐路径：${stepNames.join(' → ')}`;
  };

  return (
    <section ref={sectionRef} className="py-16 md:py-20 bg-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        {/* 标题 */}
        <div className="feature-header text-center mb-14">
          <span className="inline-block text-brand-orange font-semibold text-sm tracking-wider uppercase mb-3">
            核心功能
          </span>
          <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
            一站式简历优化解决方案
          </h2>
          <p className="text-gray-600 max-w-2xl mx-auto">
            从诊断、编辑到追踪，全流程覆盖你的求职需求
          </p>
        </div>

        {/* 功能卡片 */}
        <div className="feature-grid grid lg:grid-cols-3 gap-6 mb-14">
          {features.map((feature, index) => (
            <div
              key={index}
              className="feature-card group bg-white rounded-2xl overflow-hidden border border-gray-100 hover:border-transparent hover:shadow-xl hover:shadow-gray-200/50 transition-all duration-500 flex flex-col"
            >
              {/* 顶部渐变条 */}
              <div className={`h-1.5 bg-gradient-to-r ${feature.color}`} />
              
              <div className="p-6 flex flex-col flex-1">
                {/* 头部 */}
                <div className="flex items-start justify-between mb-5">
                  <div className={`w-12 h-12 ${feature.bgColor} rounded-xl flex items-center justify-center group-hover:scale-110 transition-transform duration-300`}>
                    <feature.icon className={`w-6 h-6 ${feature.iconColor}`} />
                  </div>
                  <div className="text-right">
                    <div className={`text-xl font-bold bg-gradient-to-r ${feature.color} bg-clip-text text-transparent`}>
                      {feature.stats.value}
                    </div>
                    <div className="text-xs text-gray-500">{feature.stats.label}</div>
                  </div>
                </div>

                {/* 标题 */}
                <div className="mb-4">
                  <span className="text-xs font-semibold text-gray-400 uppercase tracking-wider">
                    {feature.subtitle}
                  </span>
                  <h3 className="text-lg font-bold text-gray-900 mt-1">
                    {feature.title}
                  </h3>
                </div>

                {/* 描述 */}
                <p className="text-gray-600 text-sm leading-relaxed mb-5 flex-1">
                  {feature.description}
                </p>

                {/* 功能点列表 */}
                <ul className="space-y-2 mb-6">
                  {feature.highlights.map((highlight, i) => (
                    <li key={i} className="flex items-center gap-2 text-sm text-gray-600">
                      <CheckCircle2 className="w-4 h-4 text-green-500 flex-shrink-0" />
                      {highlight}
                    </li>
                  ))}
                </ul>

                {/* 按钮 */}
                <div className="space-y-3">
                  <Link to="/ats-checker">
                    <Button 
                      className={`w-full group/btn text-sm bg-gradient-to-r ${feature.color} text-white hover:opacity-90 transition-all duration-300 shadow-md hover:shadow-lg`}
                    >
                      免费诊断简历
                      <ArrowRight className="w-4 h-4 ml-2 group-hover/btn:translate-x-1 transition-transform" />
                    </Button>
                  </Link>
                  <Link to={feature.link}>
                    <Button 
                      variant="ghost" 
                      className="w-full text-sm text-gray-500 hover:text-gray-700"
                    >
                      {feature.learnMoreText}
                    </Button>
                  </Link>
                </div>
              </div>
            </div>
          ))}
        </div>

        {/* 用户旅程引导条 */}
        <div className="user-journey-banner mb-14 bg-gradient-to-r from-gray-900 via-gray-800 to-gray-900 rounded-2xl p-6 md:p-8 text-white">
          <div className="flex flex-col md:flex-row items-center justify-between gap-6">
            <div className="flex items-center gap-4">
              <div className="w-12 h-12 bg-brand-orange/20 rounded-xl flex items-center justify-center">
                <MessageSquare className="w-6 h-6 text-brand-orange" />
              </div>
              <div>
                <h3 className="font-semibold text-lg">不知道该从哪里开始？</h3>
                <p className="text-gray-400 text-sm">{getJourneyPathText()}</p>
              </div>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link to={USER_JOURNEY_STEPS[0]?.path || '/ats-checker'}>
                <Button size="sm" className="bg-brand-orange hover:bg-brand-orange/90">
                  第1步：{USER_JOURNEY_STEPS[0]?.name || '检测简历'}
                  <ArrowRight className="w-4 h-4 ml-1" />
                </Button>
              </Link>
            </div>
          </div>
        </div>

        {/* 额外功能点 */}
        <div className="feature-extras flex flex-wrap justify-center gap-4">
          {additionalFeatures.map((item, index) => (
            <div 
              key={index} 
              className="feature-extra flex items-center gap-3 bg-gray-50 rounded-xl px-5 py-3 hover:bg-gray-100 transition-colors"
            >
              <div className="w-10 h-10 bg-white rounded-lg flex items-center justify-center shadow-sm">
                <item.icon className="w-5 h-5 text-brand-orange" />
              </div>
              <div>
                <h4 className="font-semibold text-gray-900 text-sm">{item.title}</h4>
                <p className="text-xs text-gray-500">{item.desc}</p>
              </div>
              {item.link && (
                <Link to={item.link} className="ml-2 text-brand-orange text-xs hover:underline">
                  了解更多 →
                </Link>
              )}
            </div>
          ))}
        </div>
      </div>
    </section>
  );
}
