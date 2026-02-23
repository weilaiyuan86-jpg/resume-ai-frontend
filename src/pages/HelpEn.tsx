import { useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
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
import { Input } from '@/components/ui/input';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

const categories = [
  {
    id: 'getting-started',
    name: 'Getting Started',
    description: 'New to EvalShare? Start here.',
    icon: LifeBuoy,
  },
  {
    id: 'product',
    name: 'Product Features',
    description: 'ATS check, editor and AI tools.',
    icon: FileText,
  },
  {
    id: 'account',
    name: 'Account & Security',
    description: 'Login, registration and security.',
    icon: User,
  },
  {
    id: 'billing',
    name: 'Billing & Refund',
    description: 'Payment methods and refund policy.',
    icon: CreditCard,
  },
  {
    id: 'support',
    name: 'Support',
    description: 'How to reach our team.',
    icon: MessageCircle,
  },
  {
    id: 'privacy',
    name: 'Privacy & Compliance',
    description: 'Data, deletion and compliance.',
    icon: Shield,
  },
];

const articles = [
  {
    id: 'getting-started-1',
    category: 'getting-started',
    question: 'I am new to EvalShare. Where should I start?',
    answer:
      'We recommend this flow: 1) Sign up or log in; 2) Prepare your latest English resume (PDF or Word); 3) Go to “ATS Check” and upload your resume for a free scan; 4) Use the report to prioritize issues, then fix them with the resume editor or AI suggestions.',
    keywords: ['new user', 'first time', 'getting started'],
  },
  {
    id: 'getting-started-2',
    category: 'getting-started',
    question: 'Who is EvalShare designed for?',
    answer:
      'EvalShare is built for candidates applying to roles in the US or global markets with English resumes, including international students, returnees and remote job seekers. If you mainly use Chinese resumes, you can still use the report as a reference for structure and content.',
    keywords: ['target users', 'international students', 'overseas jobs'],
  },
  {
    id: 'product-1',
    category: 'product',
    question: 'What does the ATS check actually review?',
    answer:
      'Our ATS engine scores your resume across 28 dimensions, including layout, keyword coverage, readability and compatibility. It flags layouts that ATS cannot parse well (tables, multi-columns), missing keywords, and phrasing that makes it hard for recruiters to quickly scan.',
    keywords: ['ATS check', 'score', 'keywords'],
  },
  {
    id: 'product-2',
    category: 'product',
    question: 'What is the difference between Free Check and Pro Check?',
    answer:
      'The free check gives you an overall score, top 3 issues and a simplified report. Pro Check unlocks the full 28-dimension report, role and industry benchmarks, detailed AI suggestions, competitiveness score and priority support, which is better for intensive application periods.',
    keywords: ['pro plan', 'free plan', 'features'],
  },
  {
    id: 'product-3',
    category: 'product',
    question: 'Which resume file formats are supported?',
    answer:
      'You can upload PDF and Word (.docx) files and export in these formats as well. We generally recommend using PDF for online applications to avoid layout issues across systems.',
    keywords: ['file format', 'PDF', 'Word'],
  },
  {
    id: 'account-1',
    category: 'account',
    question: 'What if I forget my password?',
    answer:
      'On the login page, click “Forgot password”, enter your registered email and we will send you a reset link. If you do not receive it, check your spam folder or try another email. For further help, email support@evalshare.com.',
    keywords: ['account', 'password', 'login'],
  },
  {
    id: 'account-2',
    category: 'account',
    question: 'How can I change my email address?',
    answer:
      'You can request an email change in “Account Settings” after logging in. For security reasons, we may verify through your original email or other methods to confirm it is you.',
    keywords: ['email', 'account settings', 'security'],
  },
  {
    id: 'billing-1',
    category: 'billing',
    question: 'Which payment methods and gift cards are supported?',
    answer:
      'We support major credit and debit cards. In some regions, we also support virtual cards and gift cards. Before using a gift card, please review the “Gift Card Payment” page to confirm supported card types and remaining balance requirements.',
    keywords: ['payment methods', 'gift card', 'credit card'],
  },
  {
    id: 'billing-2',
    category: 'billing',
    question: 'Can I get a refund if I am not satisfied?',
    answer:
      'If you are not satisfied with Pro Check, we provide a 7-day money-back guarantee. Within 7 days from purchase, contact us via the contact page or email support@evalshare.com with your order details, and we will review and process the refund.',
    keywords: ['refund', 'order', 'after-sales'],
  },
  {
    id: 'billing-3',
    category: 'billing',
    question: 'Can I view my reports again after purchase?',
    answer:
      'Yes. After logging in, go to your dashboard or history to find the corresponding check, and you can view the full report and scores again without repurchasing.',
    keywords: ['report', 'history', 'view again'],
  },
  {
    id: 'support-1',
    category: 'support',
    question: 'How can I contact human support?',
    answer:
      'You can first ask via the AI assistant in the bottom-right corner for quick answers. If you still need a human agent, select “Contact human support” in the chat or email support@evalshare.com with details.',
    keywords: ['support', 'live chat', 'contact'],
  },
  {
    id: 'support-2',
    category: 'support',
    question: 'Do you provide 1:1 coaching?',
    answer:
      'If you need deeper guidance, you can choose our advanced coaching options or leave a note on the contact page. Our mentors will provide resume review, job search strategy and interview preparation tailored to your background and target roles.',
    keywords: ['coaching', '1:1', 'mentorship'],
  },
  {
    id: 'privacy-1',
    category: 'privacy',
    question: 'How are my resume and personal data stored?',
    answer:
      'We use encryption and strict access control to protect your data. Your resume and personal information are only used to provide diagnosis and optimization services and will not be shared with third parties without your consent. You can delete resumes and your account at any time.',
    keywords: ['privacy', 'data security', 'encryption'],
  },
  {
    id: 'privacy-2',
    category: 'privacy',
    question: 'How do I delete my account and all data?',
    answer:
      'You can request account deletion in “Security Settings”. After confirmation, we will remove all resumes and usage records associated with the account. For compliance, we may keep some anonymized aggregate data for analytics and model improvements.',
    keywords: ['delete account', 'compliance', 'GDPR'],
  },
];

export default function HelpEn() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  const [search, setSearch] = useState('');
  const [activeCategory, setActiveCategory] = useState<string>('all');
  const [expandedId, setExpandedId] = useState<string | null>(null);

  const filteredArticles = useMemo(() => {
    return articles
      .map((article) => ({
        ...article,
        answer: article.answer.replace(/support@evalshare\.com/g, supportEmail),
      }))
      .filter((article) => {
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
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Help Center - EvalShare | Accounts, Billing, ATS & Privacy</title>
        <meta
          name="description"
          content="Find quick answers about EvalShare accounts, billing and refunds, ATS resume checks, privacy and data deletion. Search FAQs or jump into popular topics."
        />
        <meta
          name="keywords"
          content="EvalShare help center, account support, billing support, ATS FAQ, privacy FAQ"
        />
      </Helmet>
      <NavigationEn />

      <main className="pt-16 pb-16">
        <section className="bg-gradient-to-br from-amber-50 via-orange-50/60 to-white py-16 md:py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <LifeBuoy className="w-4 h-4" />
              <span>Help Center</span>
            </div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Find answers in under 1 minute
            </h1>
            <p className="text-base sm:text-lg text-gray-600 max-w-2xl mx-auto mb-6 md:mb-8">
              Browse common questions about accounts, billing, ATS checks and data privacy. If you
              still need help, email support@evalshare.com.
            </p>
            <div className="max-w-xl mx-auto">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-gray-400" />
                <Input
                  placeholder='Search questions, e.g. "refund", "ATS score", "delete account"'
                  value={search}
                  onChange={(e) => setSearch(e.target.value)}
                  className="pl-10 pr-24 h-11 rounded-xl border border-orange-100 bg-white/80 backdrop-blur-sm"
                />
                <Button
                  type="button"
                  className="absolute right-1 top-1/2 -translate-y-1/2 h-9 px-4 rounded-lg bg-brand-orange text-white hover:bg-brand-orange/90 gap-1"
                >
                  Search
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
              <p className="mt-2 text-xs text-gray-500">
                Popular: refund, report not loading, low ATS score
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
                        : 'border-gray-200 bg-white hover:border-brand-orange/40 hover:bg-orange-50/40'
                    }`}
                  >
                    <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-brand-orange" />
                    </div>
                    <div className="flex-1">
                      <div className="flex items-center justify-between gap-2 mb-1">
                        <h2 className="text-sm md:text-base font-semibold text-gray-900">
                          {category.name}
                        </h2>
                        <span className="text-[11px] text-gray-500">{count} articles</span>
                      </div>
                      <p className="text-xs md:text-sm text-gray-500">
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
              <h2 className="text-lg md:text-xl font-semibold text-gray-900 mb-4">
                FAQs
                {activeCategory !== 'all' && (
                  <span className="ml-2 text-sm text-gray-500">
                    · {categories.find((c) => c.id === activeCategory)?.name}
                  </span>
                )}
              </h2>
              <div className="space-y-3.5 md:space-y-4">
                {filteredArticles.length === 0 ? (
                  <div className="rounded-xl border border-dashed border-gray-200 bg-white p-6 text-center text-sm text-gray-500">
                    No results. Try different keywords or switch a category.
                  </div>
                ) : (
                  filteredArticles.map((article) => (
                    <div
                      key={article.id}
                      className="bg-white rounded-xl overflow-hidden border border-gray-200 hover:border-brand-orange/40 shadow-sm hover:shadow-md transition-all"
                    >
                      <button
                        type="button"
                        className="w-full px-4 md:px-5 py-3.5 md:py-4 flex items-center justify-between text-left hover:bg-orange-50/60 transition-colors"
                        onClick={() => handleToggle(article.id)}
                        aria-expanded={expandedId === article.id}
                      >
                        <span className="font-medium text-sm md:text-base text-gray-900 pr-4">
                          {article.question}
                        </span>
                        <ArrowRight
                          className={`w-4 h-4 text-gray-400 transition-transform duration-300 shrink-0 ${
                            expandedId === article.id ? 'rotate-90' : ''
                          }`}
                        />
                      </button>
                      <div
                        className={`overflow-hidden transition-all duration-300 ease-expo-out ${
                          expandedId === article.id ? 'max-h-96 opacity-100' : 'max-h-0 opacity-0'
                        }`}
                      >
                        <div className="px-4 md:px-5 pb-3.5 md:pb-4 text-sm md:text-[15px] text-gray-600 leading-relaxed">
                          {article.answer}
                        </div>
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>

            <aside className="space-y-4 lg:space-y-6">
              <div className="rounded-2xl border border-gray-200 bg-white p-5 md:p-6">
                <h3 className="text-sm md:text-base font-semibold text-gray-900 mb-2">
                  Still need help?
                </h3>
                <p className="text-xs md:text-sm text-gray-600 mb-4 leading-relaxed">
                  Share as many details as possible (URLs, screenshots, error messages) so we can
                  help you faster.
                </p>
                <div className="space-y-3 text-sm">
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">Email support</p>
                      <p className="text-xs text-gray-500">Replies within 1 business day</p>
                    </div>
                    <span className="text-xs text-gray-500">
                      Please use the support email shown in the footer to contact us
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">AI assistant</p>
                      <p className="text-xs text-gray-500">Bottom-right corner · 24/7</p>
                    </div>
                    <span className="inline-flex items-center rounded-full bg-brand-orange/10 text-brand-orange px-3 py-1 text-[11px] font-medium">
                      Recommended
                    </span>
                  </div>
                  <div className="flex items-center justify-between gap-3">
                    <div>
                      <p className="font-medium text-gray-900">Quick links</p>
                    </div>
                    <div className="flex flex-wrap gap-2 justify-end text-[11px]">
                      <Link
                        to="/en/pricing"
                        className="px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        Pricing
                      </Link>
                      <Link
                        to="/en/refund-policy"
                        className="px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        Refund Policy
                      </Link>
                      <Link
                        to="/en/privacy"
                        className="px-2 py-1 rounded-full bg-gray-100 hover:bg-gray-200"
                      >
                        Privacy
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            </aside>
          </div>
        </section>
      </main>

      <FooterEn />
    </div>
  );
}
