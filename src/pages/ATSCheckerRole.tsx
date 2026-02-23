/**
 * 岗位特定 ATS 检查页面
 * 针对特定岗位的 SEO 优化页面
 */

import { useState } from 'react';
import { useParams, Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { 
  Briefcase, 
  Target, 
  TrendingUp, 
  CheckCircle, 
  FileText, 
  ArrowRight,
  Star,
  Users,
  Award
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import Breadcrumb from '@/components/Breadcrumb';

// 岗位配置
interface RoleConfig {
  title: string;
  titleEn: string;
  description: string;
  descriptionEn: string;
  keywords: string[];
  keywordsEn: string[];
  skills: string[];
  responsibilities: string[];
  atsTips: string[];
  salary: {
    min: number;
    max: number;
    currency: string;
  };
  topCompanies: string[];
  marketTrend: string;
}

const roleConfigs: Record<string, RoleConfig> = {
  'software-engineer': {
    title: '软件工程师',
    titleEn: 'Software Engineer',
    description: '专为软件工程师优化的 ATS 简历检测工具。针对技术栈、项目经验和代码贡献进行专业分析，帮助你在 Google、Meta、Amazon 等顶级科技公司脱颖而出。',
    descriptionEn: 'ATS resume checker optimized for software engineers. Analyze your tech stack, project experience, and code contributions to stand out at top tech companies.',
    keywords: ['软件工程师简历', '程序员 ATS 检测', '技术简历优化', 'SDE 简历', 'Software Engineer Resume'],
    keywordsEn: ['software engineer resume', 'developer ATS check', 'tech resume optimization', 'SDE resume'],
    skills: [
      'Java', 'Python', 'JavaScript', 'TypeScript', 'Go', 'Rust',
      'React', 'Vue', 'Angular', 'Node.js', 'Spring Boot',
      'AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes',
      'System Design', 'Microservices', 'CI/CD', 'Git'
    ],
    responsibilities: [
      '设计和开发高可用性、可扩展的软件系统',
      '编写清晰、高效、可维护的代码',
      '参与代码审查，确保代码质量',
      '与产品、设计团队协作，实现产品需求',
      '优化系统性能，解决技术难题'
    ],
    atsTips: [
      '技术栈关键词放在 Skills 部分的前三项',
      '量化项目成果，如"提升性能 40%"',
      '使用标准职位名称如"Software Engineer"而非"全栈开发"',
      '包含开源贡献和 GitHub 链接',
      '列出具体的技术工具和框架版本'
    ],
    salary: { min: 120000, max: 250000, currency: 'USD' },
    topCompanies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Apple', 'Netflix', 'Uber', 'Airbnb'],
    marketTrend: '需求持续增长，尤其是 AI/ML 领域',
  },
  'product-manager': {
    title: '产品经理',
    titleEn: 'Product Manager',
    description: '专为产品经理定制的 ATS 简历检测。突出你的产品思维、数据驱动决策和跨部门协作能力，让你在 FAANG 和顶级科技公司中获得面试机会。',
    descriptionEn: 'ATS resume checker tailored for product managers. Highlight your product thinking, data-driven decisions, and cross-functional collaboration skills.',
    keywords: ['产品经理简历', 'PM 简历优化', '产品管理 ATS', 'Product Manager Resume'],
    keywordsEn: ['product manager resume', 'PM resume ATS', 'product management resume'],
    skills: [
      'Product Strategy', 'Roadmapping', 'User Research',
      'Data Analysis', 'A/B Testing', 'SQL', 'Tableau',
      'Agile/Scrum', 'JIRA', 'Confluence', 'Figma',
      'Market Analysis', 'Competitive Analysis', 'GTM Strategy',
      'Stakeholder Management', 'Prioritization'
    ],
    responsibilities: [
      '制定产品战略和路线图',
      '进行用户研究和需求分析',
      '与工程、设计、运营团队紧密协作',
      '通过数据分析驱动产品决策',
      '管理产品全生命周期'
    ],
    atsTips: [
      '使用"Product Manager"而非"产品经理"（英文简历）',
      '量化产品指标：DAU、转化率、收入影响',
      '突出跨部门协作和利益相关者管理经验',
      '包含具体的产品发布案例',
      '使用产品管理相关的动词如"Launched"、"Led"、"Optimized"'
    ],
    salary: { min: 110000, max: 220000, currency: 'USD' },
    topCompanies: ['Google', 'Meta', 'Amazon', 'Microsoft', 'Apple', 'LinkedIn', 'Salesforce'],
    marketTrend: '增长稳定，技术产品管理需求旺盛',
  },
  'data-scientist': {
    title: '数据科学家',
    titleEn: 'Data Scientist',
    description: '专为数据科学家打造的 ATS 简历检测工具。优化你的机器学习项目、统计分析能力和商业洞察力，让你在数据驱动的公司中脱颖而出。',
    descriptionEn: 'ATS resume checker designed for data scientists. Optimize your ML projects, statistical analysis skills, and business insights.',
    keywords: ['数据科学家简历', 'Data Scientist ATS', '机器学习简历', 'ML Engineer Resume'],
    keywordsEn: ['data scientist resume', 'ML resume ATS', 'data science resume optimization'],
    skills: [
      'Python', 'R', 'SQL', 'Spark', 'Hadoop',
      'Machine Learning', 'Deep Learning', 'TensorFlow', 'PyTorch',
      'Statistics', 'A/B Testing', 'Experiment Design',
      'Data Visualization', 'Tableau', 'Power BI',
      'Big Data', 'ETL', 'Feature Engineering'
    ],
    responsibilities: [
      '构建和部署机器学习模型',
      '进行统计分析和假设检验',
      '设计和分析 A/B 测试',
      '开发数据产品和可视化工具',
      '与业务团队协作，提供数据洞察'
    ],
    atsTips: [
      '明确区分 Data Scientist 和 Data Analyst 的技能',
      '列出使用的具体算法和模型',
      '量化模型性能提升和业务影响',
      '包含 Kaggle 竞赛或开源项目',
      '突出领域专长如 NLP、Computer Vision'
    ],
    salary: { min: 130000, max: 240000, currency: 'USD' },
    topCompanies: ['Google', 'Meta', 'Amazon', 'Netflix', 'Uber', 'Airbnb', 'Stripe', 'LinkedIn'],
    marketTrend: 'AI 热潮推动需求大幅增长',
  },
  'ux-designer': {
    title: 'UX 设计师',
    titleEn: 'UX Designer',
    description: '专为 UX 设计师优化的 ATS 简历检测。展示你的用户研究、原型设计和可用性测试能力，让你在顶级设计团队中获得认可。',
    descriptionEn: 'ATS resume checker optimized for UX designers. Showcase your user research, prototyping, and usability testing skills.',
    keywords: ['UX 设计师简历', '设计师 ATS 检测', '用户体验简历'],
    keywordsEn: ['UX designer resume', 'product designer ATS', 'UX resume'],
    skills: [
      'User Research', 'Usability Testing', 'Personas',
      'Wireframing', 'Prototyping', 'Figma', 'Sketch',
      'Design Systems', 'Interaction Design', 'Visual Design',
      'HTML/CSS', 'Design Thinking', 'Accessibility',
      'User Flows', 'Information Architecture'
    ],
    responsibilities: [
      '进行用户研究和可用性测试',
      '创建线框图、原型和高保真设计',
      '建立和维护设计系统',
      '与产品、工程团队协作',
      '持续优化用户体验'
    ],
    atsTips: [
      '作品集链接放在显眼位置',
      '描述设计流程和方法论',
      '量化设计成果如"提升转化率 25%"',
      '列出使用的设计工具和版本',
      '突出协作和跨部门沟通能力'
    ],
    salary: { min: 90000, max: 180000, currency: 'USD' },
    topCompanies: ['Google', 'Apple', 'Meta', 'Airbnb', 'Uber', 'Netflix', 'Spotify', 'Adobe'],
    marketTrend: '设计系统经验特别受重视',
  },
  'marketing-manager': {
    title: '营销经理',
    titleEn: 'Marketing Manager',
    description: '专为营销经理定制的 ATS 简历检测。突出你的数字营销、品牌管理和增长策略能力。',
    descriptionEn: 'ATS resume checker for marketing managers. Highlight digital marketing, brand management, and growth strategy skills.',
    keywords: ['营销经理简历', '市场经理 ATS', 'Marketing Manager Resume'],
    keywordsEn: ['marketing manager resume', 'growth marketer ATS'],
    skills: [
      'Digital Marketing', 'SEO/SEM', 'Content Marketing',
      'Social Media', 'Google Analytics', 'Marketing Automation',
      'CRM', 'Email Marketing', 'Brand Management',
      'Campaign Management', 'Budget Management', 'A/B Testing',
      'Data Analysis', 'Market Research'
    ],
    responsibilities: [
      '制定和执行营销策略',
      '管理数字营销渠道和预算',
      '分析营销数据，优化 ROI',
      '管理品牌定位和传播',
      '领导营销团队协作'
    ],
    atsTips: [
      '量化营销成果：转化率、ROI、用户增长',
      '列出管理的预算规模和团队规模',
      '使用行业术语如"CAC"、"LTV"、"CPA"',
      '突出多渠道营销经验',
      '包含具体的营销活动案例'
    ],
    salary: { min: 80000, max: 160000, currency: 'USD' },
    topCompanies: ['Google', 'Meta', 'Amazon', 'Salesforce', 'HubSpot', 'Adobe', 'Nike'],
    marketTrend: '增长营销和数字化技能需求高',
  },
  'financial-analyst': {
    title: '财务分析师',
    titleEn: 'Financial Analyst',
    description: '专为财务分析师优化的 ATS 简历检测。展示你的财务建模、数据分析和商业洞察能力。',
    descriptionEn: 'ATS resume checker for financial analysts. Showcase financial modeling and data analysis capabilities.',
    keywords: ['财务分析师简历', 'Financial Analyst ATS', '金融简历'],
    keywordsEn: ['financial analyst resume', 'finance resume ATS'],
    skills: [
      'Financial Modeling', 'Excel', 'SQL', 'Tableau',
      'Forecasting', 'Budgeting', 'Variance Analysis',
      'Financial Reporting', 'ERP Systems', 'SAP',
      'Data Analysis', 'VBA', 'Power BI',
      'GAAP', 'SOX Compliance'
    ],
    responsibilities: [
      '建立和维护财务模型',
      '进行预算编制和预测分析',
      '准备管理层报告和演示',
      '分析财务数据，识别趋势',
      '支持战略决策制定'
    ],
    atsTips: [
      '量化分析的资产规模或收入影响',
      '列出使用的财务系统和工具',
      '突出行业专长如 SaaS、金融科技',
      '包含 CFA、CPA 等专业认证',
      '使用财务术语如"NPV"、"IRR"、"ROIC"'
    ],
    salary: { min: 70000, max: 150000, currency: 'USD' },
    topCompanies: ['Goldman Sachs', 'JPMorgan', 'Morgan Stanley', 'BlackRock', 'Citadel', 'Bloomberg'],
    marketTrend: '金融科技领域需求增长',
  },
  'project-manager': {
    title: '项目经理',
    titleEn: 'Project Manager',
    description: '专为项目经理定制的 ATS 简历检测。突出你的项目交付、团队管理和风险控制能力。',
    descriptionEn: 'ATS resume checker for project managers. Highlight project delivery and team management skills.',
    keywords: ['项目经理简历', 'Project Manager ATS', 'PM 简历'],
    keywordsEn: ['project manager resume', 'PM resume ATS', 'Scrum Master resume'],
    skills: [
      'Project Management', 'Agile/Scrum', 'Waterfall',
      'Risk Management', 'Stakeholder Management',
      'JIRA', 'Asana', 'MS Project', 'Confluence',
      'Budget Management', 'Resource Planning',
      'Change Management', 'PMP', 'Certified Scrum Master'
    ],
    responsibilities: [
      '规划和执行项目计划',
      '管理项目范围、进度和预算',
      '协调跨职能团队',
      '识别和管理项目风险',
      '确保项目按时按质交付'
    ],
    atsTips: [
      '量化管理的项目规模和预算',
      '列出 PMP、Scrum Master 等认证',
      '使用项目管理术语如"WBS"、"Gantt"、"Critical Path"',
      '突出跨部门协调经验',
      '包含项目成功案例和成果'
    ],
    salary: { min: 85000, max: 170000, currency: 'USD' },
    topCompanies: ['Deloitte', 'Accenture', 'McKinsey', 'BCG', 'IBM', 'Amazon', 'Microsoft'],
    marketTrend: '技术项目管理需求强劲',
  },
  'business-analyst': {
    title: '业务分析师',
    titleEn: 'Business Analyst',
    description: '专为业务分析师优化的 ATS 简历检测。展示你的需求分析、流程优化和解决方案设计能力。',
    descriptionEn: 'ATS resume checker for business analysts. Highlight requirements analysis and process optimization skills.',
    keywords: ['业务分析师简历', 'Business Analyst ATS', 'BA 简历'],
    keywordsEn: ['business analyst resume', 'BA resume ATS', 'systems analyst resume'],
    skills: [
      'Requirements Analysis', 'Process Mapping', 'UML',
      'SQL', 'Data Analysis', 'Tableau', 'Power BI',
      'JIRA', 'Confluence', 'Visio', 'Lucidchart',
      'Agile', 'User Stories', 'Acceptance Criteria',
      'Stakeholder Management', 'Documentation'
    ],
    responsibilities: [
      '收集和分析业务需求',
      '创建用户故事和验收标准',
      '进行流程分析和优化',
      '编写功能规格文档',
      '协助用户验收测试'
    ],
    atsTips: [
      '突出需求收集和分析方法论',
      '列出使用的工具如 JIRA、Confluence、Visio',
      '量化流程改进成果',
      '包含行业领域知识',
      '强调利益相关者沟通能力'
    ],
    salary: { min: 75000, max: 150000, currency: 'USD' },
    topCompanies: ['Accenture', 'Deloitte', 'IBM', 'Capgemini', 'Amazon', 'JPMorgan', 'Wells Fargo'],
    marketTrend: '金融科技和咨询领域需求高',
  },
};

export default function ATSCheckerRole() {
  const { role } = useParams<{ role: string }>();
  const [isEnglish] = useState(() => {
    const lang = typeof window !== 'undefined' ? localStorage.getItem('i18nextLng') : null;
    return !!(lang === 'en' || lang?.startsWith('en'));
  });

  const config = role ? roleConfigs[role] : null;

  if (!config) {
    return (
      <div className="min-h-screen flex items-center justify-center">
        <div className="text-center">
          <h1 className="text-2xl font-bold text-gray-900 mb-4">岗位未找到</h1>
          <Link to="/ats-checker" className="text-brand-orange hover:underline">
            返回 ATS 检测首页
          </Link>
        </div>
      </div>
    );
  }

  const title = isEnglish ? config.titleEn : config.title;
  const description = isEnglish ? config.descriptionEn : config.description;
  const keywords = isEnglish ? config.keywordsEn : config.keywords;
  const currentUrl = typeof window !== 'undefined' ? window.location.href : '';
  const baseUrl = typeof window !== 'undefined' ? window.location.origin : '';
  
  // 生成结构化数据
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: `${title} ATS 简历检测 | EvalShare`,
    description,
    url: currentUrl,
    mainEntity: {
      '@type': 'JobPosting',
      title: config.titleEn,
      description: config.descriptionEn,
      skills: config.skills.join(', '),
      estimatedSalary: {
        '@type': 'MonetaryAmount',
        currency: config.salary.currency,
        value: {
          '@type': 'QuantitativeValue',
          minValue: config.salary.min,
          maxValue: config.salary.max,
          unitText: 'YEAR',
        },
      },
    },
  };

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>{`${title} ATS 简历检测 | 优化你的${config.title}简历 | EvalShare`}</title>
        <meta name="description" content={description} />
        <meta name="keywords" content={keywords.join(', ')} />
        <link rel="canonical" href={currentUrl} />
        
        {/* Hreflang */}
        <link rel="alternate" hrefLang="zh-CN" href={`${baseUrl}/ats-checker/${role}`} />
        <link rel="alternate" hrefLang="en-US" href={`${baseUrl}/en/ats-checker/${role}`} />
        <link rel="alternate" hrefLang="x-default" href={`${baseUrl}/en/ats-checker/${role}`} />
        
        {/* Open Graph */}
        <meta property="og:title" content={`${title} ATS 简历检测 | EvalShare`} />
        <meta property="og:description" content={description} />
        <meta property="og:url" content={currentUrl} />
        <meta property="og:type" content="website" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      {isEnglish ? <NavigationEn /> : <Navbar />}
      
      <main className="pt-20 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          {/* 面包屑 */}
          <Breadcrumb />
          
          {/* Hero Section */}
          <div className="text-center py-16">
            <Badge className="mb-4 bg-brand-orange/10 text-brand-orange border-brand-orange/20">
              <Target className="w-3 h-3 mr-1" />
              {isEnglish ? 'Role-Specific ATS Check' : '岗位专属 ATS 检测'}
            </Badge>
            
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              {isEnglish ? `${config.titleEn} Resume` : `${config.title}`}
              <span className="text-brand-orange"> {isEnglish ? 'ATS Check' : 'ATS 简历检测'}</span>
            </h1>
            
            <p className="text-xl text-gray-600 max-w-3xl mx-auto mb-8">
              {description}
            </p>
            
            <div className="flex flex-wrap justify-center gap-4">
              <Link to={`${isEnglish ? '/en' : ''}/ats-checker`}>
                <Button size="lg" className="bg-brand-orange hover:bg-brand-orange/90">
                  <FileText className="w-5 h-5 mr-2" />
                  {isEnglish ? 'Check My Resume' : '开始检测简历'}
                </Button>
              </Link>
              <Link to={`${isEnglish ? '/en' : ''}/templates`}>
                <Button size="lg" variant="outline">
                  <Briefcase className="w-5 h-5 mr-2" />
                  {isEnglish ? 'View Templates' : '查看简历模板'}
                </Button>
              </Link>
            </div>
          </div>

          {/* 关键技能 */}
          <div className="py-12 border-t">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Award className="w-6 h-6 mr-2 text-brand-orange" />
              {isEnglish ? 'Key Skills to Highlight' : '需要突出的关键技能'}
            </h2>
            <div className="flex flex-wrap gap-2">
              {config.skills.map((skill) => (
                <Badge key={skill} variant="secondary" className="text-sm px-3 py-1">
                  {skill}
                </Badge>
              ))}
            </div>
          </div>

          {/* 主要职责 */}
          <div className="py-12 border-t">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Briefcase className="w-6 h-6 mr-2 text-brand-orange" />
              {isEnglish ? 'Key Responsibilities' : '主要职责'}
            </h2>
            <ul className="grid md:grid-cols-2 gap-4">
              {config.responsibilities.map((resp, index) => (
                <li key={index} className="flex items-start gap-3">
                  <CheckCircle className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                  <span className="text-gray-700">{resp}</span>
                </li>
              ))}
            </ul>
          </div>

          {/* ATS 优化建议 */}
          <div className="py-12 border-t">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 flex items-center">
              <Star className="w-6 h-6 mr-2 text-brand-orange" />
              {isEnglish ? 'ATS Optimization Tips' : 'ATS 优化建议'}
            </h2>
            <div className="bg-orange-50 rounded-2xl p-6">
              <ul className="space-y-4">
                {config.atsTips.map((tip, index) => (
                  <li key={index} className="flex items-start gap-3">
                    <div className="w-6 h-6 rounded-full bg-brand-orange text-white flex items-center justify-center text-sm font-semibold flex-shrink-0">
                      {index + 1}
                    </div>
                    <span className="text-gray-800">{tip}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>

          {/* 薪资和趋势 */}
          <div className="py-12 border-t grid md:grid-cols-2 gap-8">
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <TrendingUp className="w-6 h-6 mr-2 text-brand-orange" />
                {isEnglish ? 'Salary Range (US)' : '薪资范围（美国）'}
              </h2>
              <div className="bg-gray-50 rounded-xl p-6">
                <p className="text-3xl font-bold text-gray-900">
                  ${config.salary.min.toLocaleString()} - ${config.salary.max.toLocaleString()}
                </p>
                <p className="text-gray-500 mt-2">
                  {isEnglish ? 'Annual base salary' : '年基本工资'}
                </p>
              </div>
            </div>
            
            <div>
              <h2 className="text-2xl font-bold text-gray-900 mb-4 flex items-center">
                <Users className="w-6 h-6 mr-2 text-brand-orange" />
                {isEnglish ? 'Top Hiring Companies' : '热门招聘公司'}
              </h2>
              <div className="flex flex-wrap gap-2">
                {config.topCompanies.map((company) => (
                  <Badge key={company} variant="outline" className="text-sm">
                    {company}
                  </Badge>
                ))}
              </div>
            </div>
          </div>

          {/* 市场趋势 */}
          <div className="py-12 border-t">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">
              {isEnglish ? 'Market Trend' : '市场趋势'}
            </h2>
            <p className="text-gray-700">{config.marketTrend}</p>
          </div>

          {/* CTA */}
          <div className="py-12 text-center">
            <div className="bg-gradient-to-r from-orange-50 to-amber-50 rounded-2xl p-8">
              <h2 className="text-2xl font-bold text-gray-900 mb-4">
                {isEnglish 
                  ? `Ready to optimize your ${config.titleEn} resume?` 
                  : `准备好优化你的${config.title}简历了吗？`}
              </h2>
              <p className="text-gray-600 mb-6 max-w-2xl mx-auto">
                {isEnglish
                  ? 'Get instant ATS feedback and improve your chances of landing interviews at top companies.'
                  : '获取即时 ATS 反馈，提升获得面试的机会。'}
              </p>
              <Link to={`${isEnglish ? '/en' : ''}/ats-checker`}>
                <Button size="lg" className="bg-brand-orange hover:bg-brand-orange/90">
                  {isEnglish ? 'Start Free ATS Check' : '开始免费 ATS 检测'}
                  <ArrowRight className="w-5 h-5 ml-2" />
                </Button>
              </Link>
            </div>
          </div>
        </div>
      </main>

      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
