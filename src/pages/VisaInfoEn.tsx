import { useState } from 'react';
import { 
  Globe, FileText, Clock, CheckCircle, AlertCircle,
  GraduationCap, Briefcase, 
  Search, ChevronDown, ChevronUp, ExternalLink,
  Download, Calendar, DollarSign
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

interface VisaType {
  id: string;
  name: string;
  code: string;
  description: string;
  duration: string;
  processingTime: string;
  cost: string;
  requirements: string[];
  eligible: string[];
  pros: string[];
  cons: string[];
}

const visaTypes: VisaType[] = [
  {
    id: 'h1b',
    name: 'H-1B 专业职业签证',
    code: 'H-1B',
    description: '针对需要专业知识和技能的工作岗位，是最常见的工作签证类型。',
    duration: '3年，可延期至6年',
    processingTime: '3-6个月（加急15天）',
    cost: '$2,500 - $7,500',
    requirements: [
      '学士学位或同等学历',
      '雇主提供的工作offer',
      '职位需要专业知识',
      '雇主需提交LCA',
    ],
    eligible: ['软件工程师', '数据科学家', '产品经理', '金融分析师', '设计师'],
    pros: ['可带家属(H-4)', '可转换绿卡', '可换雇主'],
    cons: ['年度配额限制', '需要抽签', '依赖雇主'],
  },
  {
    id: 'l1',
    name: 'L-1 跨国公司调派签证',
    code: 'L-1A/L-1B',
    description: '适用于跨国公司内部调派员工到美国分公司工作。',
    duration: 'L-1A: 7年, L-1B: 5年',
    processingTime: '2-4个月（加急15天）',
    cost: '$2,500 - $5,000',
    requirements: [
      '在海外公司工作满1年',
      '公司间存在合格关系',
      '担任管理或专业职位',
    ],
    eligible: ['高管', '经理', '专业技术人员'],
    pros: ['无配额限制', '可带家属(L-2)', 'L-1A可直接申请EB-1C绿卡'],
    cons: ['必须保持海外雇佣关系', 'L-1B不能申请EB-1C'],
  },
  {
    id: 'o1',
    name: 'O-1 杰出人才签证',
    code: 'O-1A/O-1B',
    description: '针对在科学、艺术、教育、商业或体育领域具有杰出能力的人才。',
    duration: '3年，可无限延期',
    processingTime: '2-3个月（加急15天）',
    cost: '$4,000 - $8,000',
    requirements: [
      '证明杰出能力的证据',
      '持续获得国家或国际认可',
      '来美继续从事相关领域工作',
    ],
    eligible: ['科研人员', '艺术家', '运动员', '企业家'],
    pros: ['无配额限制', '可带家属(O-3)', '可无限延期'],
    cons: ['门槛高', '需要大量证明材料'],
  },
  {
    id: 'tn',
    name: 'TN 北美自由贸易协定签证',
    code: 'TN',
    description: '适用于加拿大和墨西哥公民的专业人员。',
    duration: '3年，可无限延期',
    processingTime: '边境申请即时获批',
    cost: '$160 - $560',
    requirements: [
      '加拿大或墨西哥公民',
      '符合NAFTA职业列表',
      '相关学历或经验',
    ],
    eligible: ['工程师', '科学家', '教师', '会计师', '设计师'],
    pros: ['成本低', '处理快', '可无限延期'],
    cons: ['仅限加拿大和墨西哥公民', '非移民意图'],
  },
  {
    id: 'opt',
    name: 'OPT 选择性实习训练',
    code: 'OPT / STEM OPT',
    description: 'F-1学生毕业后在美国工作的许可。',
    duration: '12个月，STEM可延期24个月',
    processingTime: '3-5个月',
    cost: '$410',
    requirements: [
      '完成至少一学年全日制学习',
      '工作必须与专业相关',
      'STEM需雇主加入E-Verify',
    ],
    eligible: ['应届毕业生', 'STEM专业学生'],
    pros: ['无需雇主担保', '可自由换工作', 'STEM可工作3年'],
    cons: ['有时间限制', '需要找到雇主'],
  },
  {
    id: 'h1b1',
    name: 'H-1B1 智利/新加坡签证',
    code: 'H-1B1',
    description: '专为智利和新加坡公民设立的类似H-1B的签证。',
    duration: '18个月，可无限延期',
    processingTime: '2-4个月',
    cost: '$1,500 - $3,000',
    requirements: [
      '智利或新加坡公民',
      '学士学位或同等学历',
      '专业职位offer',
    ],
    eligible: ['智利公民', '新加坡公民'],
    pros: ['无需抽签', '配额充足', '可无限延期'],
    cons: ['仅限特定国籍', '需要非移民意图'],
  },
];

const timelineSteps = [
  { step: 1, title: '找到雇主', description: '获得愿意担保签证的雇主offer', duration: 'Varies' },
  { step: 2, title: '准备材料', description: '收集学历证明、工作经历等文件', duration: '2-4周' },
  { step: 3, title: '提交申请', description: '雇主提交请愿书到USCIS', duration: '1-2周' },
  { step: 4, title: '等待审批', description: 'USCIS处理申请（可加急）', duration: '2-6个月' },
  { step: 5, title: '签证面试', description: '在美国领事馆进行面试', duration: '1-2周' },
  { step: 6, title: '获得签证', description: '签证获批，准备入境美国', duration: '1-2周' },
];

export default function VisaInfo() {
  const [searchQuery, setSearchQuery] = useState('');
  const [expandedVisa, setExpandedVisa] = useState<string | null>(null);

  const filteredVisas = visaTypes.filter(v => 
    v.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.code.toLowerCase().includes(searchQuery.toLowerCase()) ||
    v.description.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const toggleExpand = (id: string) => {
    setExpandedVisa(expandedVisa === id ? null : id);
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      
      <main className="pt-24 pb-16">
        {/* Header */}
        <div className="bg-gradient-to-br from-primary/10 via-primary/5 to-background py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-primary/10 text-primary text-sm font-medium mb-6">
              <Globe className="w-4 h-4" />
              <span>US work visa guide</span>
            </div>
            <h1 className="text-4xl sm:text-5xl font-bold text-foreground mb-4">
              Visa Information
            </h1>
            <p className="text-lg text-muted-foreground max-w-2xl mx-auto">
              Understand major US work visa types, application process and key considerations for your career.
            </p>
          </div>
        </div>

        {/* Search */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <div className="relative max-w-xl mx-auto">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-muted-foreground" />
            <Input
              placeholder="Search visa types…"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              className="pl-12 h-12 text-lg"
            />
          </div>
        </div>

        {/* Visa Types */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <Tabs defaultValue="work" className="w-full">
            <TabsList className="mb-6">
              <TabsTrigger value="work" className="gap-2">
                <Briefcase className="w-4 h-4" />
                Work visas
              </TabsTrigger>
              <TabsTrigger value="student" className="gap-2">
                <GraduationCap className="w-4 h-4" />
                Student visas
              </TabsTrigger>
              <TabsTrigger value="timeline" className="gap-2">
                <Clock className="w-4 h-4" />
                Application timeline
              </TabsTrigger>
            </TabsList>

            <TabsContent value="work" className="space-y-4">
              {filteredVisas.map((visa) => (
                <div 
                  key={visa.id}
                  className="bg-card rounded-xl border border-border overflow-hidden"
                >
                  <button
                    className="w-full p-6 flex items-start justify-between hover:bg-muted/50 transition-colors"
                    onClick={() => toggleExpand(visa.id)}
                  >
                    <div className="flex-1 text-left">
                      <div className="flex items-center gap-3 mb-2">
                        <Badge className="bg-primary/10 text-primary">{visa.code}</Badge>
                        <h3 className="font-semibold text-lg">{visa.name}</h3>
                      </div>
                      <p className="text-muted-foreground text-sm">{visa.description}</p>
                      <div className="flex flex-wrap gap-4 mt-3 text-sm">
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <Clock className="w-4 h-4" />
                          {visa.duration}
                        </span>
                        <span className="flex items-center gap-1 text-muted-foreground">
                          <DollarSign className="w-4 h-4" />
                          {visa.cost}
                        </span>
                      </div>
                    </div>
                    {expandedVisa === visa.id ? (
                      <ChevronUp className="w-5 h-5 text-muted-foreground" />
                    ) : (
                      <ChevronDown className="w-5 h-5 text-muted-foreground" />
                    )}
                  </button>

                  {expandedVisa === visa.id && (
                    <div className="px-6 pb-6 border-t border-border">
                      <div className="grid md:grid-cols-2 gap-6 pt-6">
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Requirements
                          </h4>
                          <ul className="space-y-2">
                            {visa.requirements.map((req, i) => (
                              <li key={i} className="flex items-start gap-2 text-sm text-muted-foreground">
                                <span className="w-5 h-5 rounded-full bg-primary/10 text-primary flex items-center justify-center text-xs flex-shrink-0">
                                  {i + 1}
                                </span>
                                {req}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <Briefcase className="w-4 h-4 text-primary" />
                            Eligible occupations
                          </h4>
                          <div className="flex flex-wrap gap-2">
                            {visa.eligible.map((job) => (
                              <Badge key={job} variant="secondary">{job}</Badge>
                            ))}
                          </div>
                        </div>
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <CheckCircle className="w-4 h-4 text-green-500" />
                            Pros
                          </h4>
                          <ul className="space-y-1">
                            {visa.pros.map((pro, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-green-500" />
                                {pro}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div>
                          <h4 className="font-medium mb-3 flex items-center gap-2">
                            <AlertCircle className="w-4 h-4 text-amber-500" />
                            Cons / limitations
                          </h4>
                          <ul className="space-y-1">
                            {visa.cons.map((con, i) => (
                              <li key={i} className="text-sm text-muted-foreground flex items-center gap-2">
                                <span className="w-1.5 h-1.5 rounded-full bg-amber-500" />
                                {con}
                              </li>
                            ))}
                          </ul>
                        </div>
                      </div>
                      <div className="flex gap-3 mt-6">
                        <Button variant="outline" size="sm" className="gap-2">
                          <ExternalLink className="w-4 h-4" />
                          Official info
                        </Button>
                        <Button variant="outline" size="sm" className="gap-2">
                          <Download className="w-4 h-4" />
                          Download guide
                        </Button>
                      </div>
                    </div>
                  )}
                </div>
              ))}
            </TabsContent>

            <TabsContent value="student" className="space-y-6">
              <div className="grid md:grid-cols-2 gap-6">
                <div className="bg-card rounded-xl border border-border p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <GraduationCap className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">
                    F-1 Student Visa
                  </h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    The most common US student visa, allowing full-time study and OPT after graduation.
                  </p>
                  <ul className="space-y-2 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Permission for full-time study
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      On-campus work authorization
                    </li>
                    <li className="flex items-center gap-2">
                      <CheckCircle className="w-4 h-4 text-green-500" />
                      Eligibility for OPT after graduation
                    </li>
                  </ul>
                </div>
                <div className="bg-card rounded-xl border border-border p-6">
                  <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center mb-4">
                    <Briefcase className="w-6 h-6 text-primary" />
                  </div>
                  <h3 className="font-semibold text-lg mb-2">OPT / STEM OPT</h3>
                  <p className="text-muted-foreground text-sm mb-4">
                    Work authorization for F-1 students after graduation; STEM fields can extend to 3 years.
                  </p>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="bg-muted rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-primary">12</p>
                      <p className="text-xs text-muted-foreground">
                        months (regular)
                      </p>
                    </div>
                    <div className="bg-muted rounded-lg p-3 text-center">
                      <p className="text-2xl font-bold text-primary">36</p>
                      <p className="text-xs text-muted-foreground">
                        months (STEM)
                      </p>
                    </div>
                  </div>
                </div>
              </div>
            </TabsContent>

            <TabsContent value="timeline" className="space-y-6">
              <div className="bg-card rounded-xl border border-border p-8">
                <h3 className="font-semibold text-lg mb-8">
                  H-1B Application Timeline
                </h3>
                <div className="space-y-6">
                  {timelineSteps.map((step, index) => (
                    <div key={step.step} className="flex gap-4">
                      <div className="flex flex-col items-center">
                        <div className="w-10 h-10 rounded-full bg-primary text-primary-foreground flex items-center justify-center font-semibold">
                          {step.step}
                        </div>
                        {index < timelineSteps.length - 1 && (
                          <div className="w-0.5 h-full bg-border mt-2" />
                        )}
                      </div>
                      <div className="flex-1 pb-6">
                        <div className="flex items-center justify-between mb-1">
                          <h4 className="font-medium">{step.title}</h4>
                          <Badge variant="secondary">{step.duration}</Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">{step.description}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </div>

        {/* Resources */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold mb-6">
            Useful resources
          </h2>
          <div className="grid md:grid-cols-3 gap-4">
            <a 
              href="https://www.uscis.gov" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-card rounded-xl border border-border p-6 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <Globe className="w-8 h-8 text-primary" />
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-1">
                USCIS Official Site
              </h3>
              <p className="text-sm text-muted-foreground">
                US Citizenship and Immigration Services
              </p>
            </a>
            <a 
              href="https://travel.state.gov" 
              target="_blank" 
              rel="noopener noreferrer"
              className="bg-card rounded-xl border border-border p-6 hover:border-primary/50 transition-colors"
            >
              <div className="flex items-center justify-between mb-4">
                <FileText className="w-8 h-8 text-primary" />
                <ExternalLink className="w-4 h-4 text-muted-foreground" />
              </div>
              <h3 className="font-semibold mb-1">
                US Department of State
              </h3>
              <p className="text-sm text-muted-foreground">
                Visa application and interview information
              </p>
            </a>
            <div className="bg-card rounded-xl border border-border p-6">
              <div className="flex items-center justify-between mb-4">
                <Calendar className="w-8 h-8 text-primary" />
              </div>
              <h3 className="font-semibold mb-1">
                H-1B Lottery Calendar
              </h3>
              <p className="text-sm text-muted-foreground">
                Registration typically opens in March each year
              </p>
            </div>
          </div>
        </div>
      </main>
      
      <FooterEn />
    </div>
  );
}
