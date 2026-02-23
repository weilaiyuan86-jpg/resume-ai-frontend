import { useMemo, useState } from 'react';
import {
  Search,
  MessageCircle,
  CreditCard,
  Shield,
  FileText,
  User,
  ArrowRight,
  LifeBuoy,
} from 'lucide-react';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';

const categories = [
  {
    id: 'getting-started',
    name: '快速开始',
    description: '新手必看：从注册到第一次简历诊断',
    icon: LifeBuoy,
  },
  {
    id: 'product',
    name: '产品功能',
    description: 'ATS 检测、简历编辑、AI 工具等使用指南',
    icon: FileText,
  },
  {
    id: 'account',
    name: '账号与安全',
    description: '登录、注册、隐私与数据安全相关问题',
    icon: User,
  },
  {
    id: 'billing',
    name: '支付与退款',
    description: '支付方式、礼品卡、退款规则说明',
    icon: CreditCard,
  },
  {
    id: 'support',
    name: '客服与反馈',
    description: '如何联系我们、反馈产品问题与建议',
    icon: MessageCircle,
  },
  {
    id: 'privacy',
    name: '隐私与合规',
    description: '数据保存、删除与合规相关说明',
    icon: Shield,
  },
];

const articles = [
  {
    id: 'getting-started-1',
    category: 'getting-started',
    question: '我是第一次使用 EvalShare，应该先做什么？',
    answer:
      '建议按这个顺序开始：1）注册/登录账号；2）准备一份最新的英文简历（PDF 或 Word）；3）进入「ATS 检测」上传简历，先做一次免费诊断；4）根据报告中标出的优先级问题，选择使用简历编辑器或 AI 工具进行优化。',
    keywords: ['注册', '第一次使用', '新手引导'],
  },
  {
    id: 'getting-started-2',
    category: 'getting-started',
    question: 'EvalShare 适合哪些求职者？',
    answer:
      'EvalShare 更适合面向美国/海外市场投递英文简历的同学，包括：在美留学生、海归求职者、海外工作/实习机会、远程岗位等。对于只投递中文简历的同学，也可以参考报告中的结构和内容建议进行优化。',
    keywords: ['适用人群', '留学生', '海外求职'],
  },
  {
    id: 'product-1',
    category: 'product',
    question: 'ATS 检测具体会检查哪些内容？',
    answer:
      '我们的 ATS 检测会从结构排版、关键词匹配度、可读性、格式兼容性等 28 个维度进行打分。系统会标出可能导致机器人读不出内容的版式问题（如表格、分栏）、缺失的关键词，以及影响 HR 阅读体验的表达问题。',
    keywords: ['ATS 检测', '评分维度', '关键词'],
  },
  {
    id: 'product-2',
    category: 'product',
    question: '「开始专业检查」和「免费检查」有什么区别？',
    answer:
      '免费检查会提供基础综合评分、Top 3 关键问题和简化版报告，适合先大致了解问题。专业检查会解锁完整 28 维度诊断报告、行业&岗位对标分析、AI 润色建议、竞争力评分&排名以及优先客服支持，更适合正在密集投递阶段的同学。',
    keywords: ['专业版', '免费版', '功能区别'],
  },
  {
    id: 'product-3',
    category: 'product',
    question: '支持哪些简历文件格式？',
    answer:
      '目前支持 PDF 和 Word（.docx）格式上传与导出。建议优先使用 PDF 进行网申投递，以避免不同系统之间的排版错位。',
    keywords: ['文件格式', 'PDF', 'Word'],
  },
  {
    id: 'account-1',
    category: 'account',
    question: '忘记密码怎么办？',
    answer:
      '在登录页面点击「忘记密码」，输入注册邮箱后我们会发送一封重置密码邮件。如果长时间未收到，请检查垃圾邮箱或使用其他邮箱再次尝试。如仍有问题，可以通过 support@evalshare.com 联系人工支持。',
    keywords: ['账号', '密码', '登录'],
  },
  {
    id: 'account-2',
    category: 'account',
    question: '如何修改绑定邮箱？',
    answer:
      '目前可以在「个人中心 - 账号设置」中提交修改邮箱申请。出于安全考虑，我们可能会通过原邮箱或其他方式进行二次验证，以确认是本人操作。',
    keywords: ['邮箱', '账号设置', '安全'],
  },
  {
    id: 'billing-1',
    category: 'billing',
    question: '支持哪些支付方式？可以使用礼品卡吗？',
    answer:
      '我们支持主流信用卡/借记卡，以及部分地区的虚拟卡与礼品卡支付。使用礼品卡时，请先查看「礼品卡支付说明」页面，确认卡片类型与余额是否符合要求。',
    keywords: ['支付方式', '礼品卡', '信用卡'],
  },
  {
    id: 'billing-2',
    category: 'billing',
    question: '不满意可以退款吗？',
    answer:
      '如果你对专业检查服务不满意，我们提供 7 天无理由退款保证。请在购买后 7 天内，通过「联系我们」页面或发送邮件至 support@evalshare.com 说明订单信息，我们会在确认后尽快处理退款。',
    keywords: ['退款', '订单', '售后'],
  },
  {
    id: 'billing-3',
    category: 'billing',
    question: '购买后还能再次查看报告吗？',
    answer:
      '可以。登录后在个人中心或历史记录中找到对应的检测记录，即可再次查看完整报告和当时的评分结果，无需重复支付。',
    keywords: ['报告', '历史记录', '再次查看'],
  },
  {
    id: 'support-1',
    category: 'support',
    question: '遇到问题如何联系人工客服？',
    answer:
      '你可以通过右下角的 AI 客服入口提问，大部分问题会自动回答。如果需要人工协助，可以在对话中选择「转人工」，或直接发送邮件到站点底部展示的支持邮箱，我们会在工作时间尽快回复。',
    keywords: ['客服', '人工支持', '联系'],
  },
  {
    id: 'support-2',
    category: 'support',
    question: '有没有一对一的简历/求职辅导？',
    answer:
      '如果你需要更深入的一对一辅导，可以选择「求职加速版」或在联系我们页面留下需求。我们的导师团队会根据你的背景和目标岗位，提供简历优化、求职策略和面试准备建议。',
    keywords: ['一对一', '辅导', '加速版'],
  },
  {
    id: 'privacy-1',
    category: 'privacy',
    question: '我的简历和个人数据会如何被保存？',
    answer:
      '我们采用加密存储和访问控制机制保护你的简历和个人数据。数据只用于为你提供诊断和优化服务，不会在未经允许的情况下分享给第三方。你可以在任何时间删除简历和账户。',
    keywords: ['隐私', '数据安全', '加密'],
  },
  {
    id: 'privacy-2',
    category: 'privacy',
    question: '如何删除账号和全部数据？',
    answer:
      '你可以在「个人中心 - 安全设置」中发起账号删除请求，系统会在确认后清除与该账号相关的所有简历与使用记录。出于合规要求，我们可能会保留部分脱敏的统计数据，用于产品分析和模型优化。',
    keywords: ['删除账号', 'GDPR', '合规'],
  },
];

export default function Help() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredArticles = useMemo(() => {
    return articles.map((article) => ({
      ...article,
      answer: article.answer.replace(/support@evalshare\.com/g, supportEmail),
    })).filter((article) => {
      const matchCategory = activeCategory === 'all' || article.category === activeCategory;
      const keyword = search.trim().toLowerCase();
      if (!keyword) return matchCategory;
      const content = `${article.question} ${article.answer} ${article.keywords?.join(' ') ?? ''}`.toLowerCase();
      return matchCategory && content.includes(keyword);
    });
  }, [activeCategory, search, supportEmail]);

  const handleToggle = (id: string) => {
    setExpandedId((prev) => (prev === id ? null : id));
  };

  return (
    <div className="min-h-screen bg-background">
      <Navbar />

      <main className="pt-24 pb-16">
        <section className="bg-gradient-to-br from-amber-50 via-orange-50/60 to-background py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <LifeBuoy className="w-4 h-4" />
              <span>帮助中心</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-foreground mb-4">
              有问题？这里 1 分钟找到答案
            </h1>
            <p className="text-base sm:text-lg text-muted-foreground max-w-2xl mx-auto mb-6 md:mb-8">
              覆盖账户、支付、ATS 检测、数据安全等常见问题。找不到答案时，随时联系 {supportEmail}。
            </p>
            <div className="max-w-xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="搜索问题，例如“退款”“ATS 报告”“删除账号”"
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-24 h-11 rounded-xl border border-orange-100 bg-white/80 backdrop-blur-sm"
                />
                <Button
                  type="button"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-9 px-4 rounded-lg bg-brand-orange text-white hover:bg-brand-orange/90 gap-1"
                >
                  搜索
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              <p className="mt-2 text-xs text-muted-foreground">
                热门搜索：退款、报告打不开、ATS 分数偏低
              </p>
            </div>
          </div>
        </section>

        <section className="-mt-6 md:-mt-10">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-1 md:grid-cols-3 gap-4 md:gap-6">
              {categories.map((category) => {
                const Icon = category.icon;
                const count = articles.filter((a) => a.category === category.id).length;
                const isActive = activeCategory === category.id;
                return (
                  <button
                    key={category.id}
                    type="button"
                    onClick={() =>
                      setActiveCategory((prev) => (prev === category.id ? 'all' : category.id))
                    }
                    className={`flex items-start gap-3 rounded-2xl border p-4 md:p-5 text-left transition-all ${
                      isActive
                        ? 'border-brand-orange bg-brand-orange/5 shadow-sm'
                        : 'border-border bg-card hover:border-brand-orange/40 hover:bg-muted/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-orange" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h2 className="text-sm md:text-base font-semibold text-foreground">
                          {category.name}
                        </h2>
                        <span className="text-[11px] text-muted-foreground">{count} 个问题</span>
                      </div>
                      <p className="text-xs md:text-sm text-muted-foreground">
                        {category.description}
                      </p>
                    </div>
                  </button>
                );
              })}
            </div>
          </div>
        </section>

        <section className="mt-10 md:mt-12">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 grid grid-cols-1 lg:grid-cols-[minmax(0,2fr),minmax(260px,1fr)] gap-10">
            <div>
              <h2 className="text-lg md:text-xl font-semibold text-foreground mb-4">
                常见问题
                {activeCategory !== 'all' && (
                  <span className="ml-2 text-sm text-muted-foreground">
                    ·{' '}
                    {
                      categories.find((c) => c.id === activeCategory)?.name
                    }
                  </span>
                )}
              </h2>
              <div className="space-y-3.5 md:space-y-4">
                {filteredArticles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-border bg-card/60 p-6 text-center text-sm text-muted-foreground">
                    暂时没有匹配的问题，试试调整关键词或切换分类。
                  </div>
                ) : (
                  filteredArticles.map((article) => (
                    <div
                      key={article.id}
                      className="bg-card rounded-xl overflow-hidden border border-border/60 hover:border-brand-orange/40 shadow-sm hover:shadow-md transition-all"
                    >
                      <button
                        type="button"
                        className="w-full px-4 md:px-5 py-3.5 md:py-4 flex items-center justify-between text-left hover:bg-muted/40 transition-colors"
                        onClick={() => handleToggle(article.id)}
                        aria-expanded={expandedId === article.id}
                      >
                        <span className="font-medium text-sm md:text-base text-foreground pr-4">
                          {article.question}
                        </span>
                        <ArrowRight
                          className={`w-4 h-4 text-muted-foreground transition-transform duration-300 shrink-0 ${
                            expandedId === article.id ? 'rotate-90' : ''
                          }`}
                        />
                      </button>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-expo-out ${
                          expandedId === article.id ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="px-4 md:px-5 pb-3.5 md:pb-4 text-sm md:text-[15px] text-muted-foreground leading-relaxed">
                          {article.answer}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <aside className="space-y-4 lg:space-y-6">
              <div className="rounded-2xl border border-border bg-card p-5 md:p-6">
                <h3 className="text-sm md:text-base font-semibold text-foreground mb-2">
                  仍然没解决你的问题？
                </h3>
                <p className="text-xs md:text-sm text-muted-foreground mb-4 leading-relaxed">
                  把你遇到的情况尽可能详细地告诉我们（包括页面链接、截图、错误提示等），方便我们更快帮你排查。
                </p>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">邮件支持</p>
                      <p className="text-xs text-muted-foreground">1 个工作日内回复</p>
                    </div>
                    <span className="text-xs text-muted-foreground">
                      请使用页面底部展示的支持邮箱发起邮件
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">在线客服</p>
                      <p className="text-xs text-muted-foreground">右下角 AI 助手 · 7×24</p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-brand-orange/10 text-brand-orange px-3 py-1 text-[11px] font-medium">
                      推荐
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-foreground">常用链接</p>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-end text-[11px]">
                      <a href="/pricing" className="px-2 py-1 rounded-full bg-muted hover:bg-muted/80">
                        价格与方案
                      </a>
                      <a href="/refund-policy" className="px-2 py-1 rounded-full bg-muted hover:bg-muted/80">
                        退款政策
                      </a>
                      <a href="/privacy" className="px-2 py-1 rounded-full bg-muted hover:bg-muted/80">
                        隐私政策
                      </a>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <Footer />
    </div>
  );
}
