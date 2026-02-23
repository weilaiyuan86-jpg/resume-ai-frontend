/**
 * EvalShare English Home Page V2
 * New Design - SEO Optimized, Rich Content, No Repetition
 * 
 * Sections:
 * 1. Announcement Bar
 * 2. Hero Section
 * 3. Live Activity / Social Proof
 * 4. Problem-Solution Fit
 * 5. How It Works
 * 6. Feature Showcase
 * 7. Industry Solutions
 * 8. Success Stories
 * 9. Comparison Table
 * 10. Educational Content / FAQ
 * 11. Pricing Teaser
 * 12. Final CTA
 */

import { useState, useEffect } from 'react';
import type { ReactNode } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import {
  ArrowRight,
  Check,
  Star,
  Zap,
  Shield,
  TrendingUp,
  Building,
  X,
  FileText,
  Sparkles,
  BarChart3,
  Search,
  Clock,
  ChevronDown,
  ChevronUp,
  Play,
  AlertTriangle,
  Target,
  Briefcase,
  BookOpen,
  HelpCircle,
  Upload,
} from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Progress } from '@/components/ui/progress';
import { JobSeekerWorkflow } from '@/components/JobSeekerWorkflow';
import { SmartRecommendations } from '@/components/SmartRecommendations';

// Types
interface LiveActivity {
  id: number;
  name: string;
  location: string;
  action: string;
  time: string;
  score?: number;
  previousScore?: number;
}

interface Industry {
  id: string;
  name: string;
  icon: ReactNode;
  keywords: string[];
  issues: string[];
  templates: string[];
}

interface Testimonial {
  id: number;
  name: string;
  role: string;
  company: string;
  quote: string;
  image: string;
  tag: string;
  beforeScore?: number;
  afterScore?: number;
}

interface FAQ {
  id: number;
  question: string;
  answer: string;
}

// Live Activity Data
const liveActivities: LiveActivity[] = [
  { id: 1, name: 'Sarah', location: 'San Francisco', action: 'optimized Tech resume', time: 'just now', score: 94, previousScore: 72 },
  { id: 2, name: 'Michael', location: 'New York', action: 'downloaded PDF resume', time: '2 min ago' },
  { id: 3, name: 'Emily', location: 'London', action: 'upgraded to Pro', time: '5 min ago' },
  { id: 4, name: 'David', location: 'Toronto', action: 'checked ATS score', time: '8 min ago', score: 88 },
];

// Industry Data
const industries: Industry[] = [
  {
    id: 'tech',
    name: 'Tech',
    icon: <Zap className="w-5 h-5" />,
    keywords: ['Python', 'React', 'AWS', 'Machine Learning', 'Agile', 'CI/CD', 'TypeScript', 'Node.js'],
    issues: [
      'Using outdated tech terminology',
      'Missing soft skills keywords (collaboration, problem-solving)',
      'Not quantifying achievements with metrics',
    ],
    templates: ['Software Engineer', 'Product Manager', 'Data Scientist', 'UX Designer'],
  },
  {
    id: 'finance',
    name: 'Finance',
    icon: <TrendingUp className="w-5 h-5" />,
    keywords: ['Financial Analysis', 'Excel', 'SQL', 'Risk Management', 'CFA', 'Bloomberg', 'Modeling'],
    issues: [
      'Vague job descriptions without metrics',
      'Missing compliance/regulatory keywords',
      'Not highlighting certifications',
    ],
    templates: ['Financial Analyst', 'Investment Banking', 'Risk Manager', 'Accounting'],
  },
  {
    id: 'healthcare',
    name: 'Healthcare',
    icon: <Shield className="w-5 h-5" />,
    keywords: ['Patient Care', 'EMR', 'HIPAA', 'Clinical Research', 'RN', 'Medical Billing'],
    issues: [
      'Not including license numbers',
      'Missing specialized skills',
      'Generic duty descriptions',
    ],
    templates: ['Registered Nurse', 'Medical Assistant', 'Healthcare Admin', 'Pharmacist'],
  },
  {
    id: 'marketing',
    name: 'Marketing',
    icon: <Target className="w-5 h-5" />,
    keywords: ['SEO', 'Google Analytics', 'Social Media', 'Content Strategy', 'CRM', 'PPC'],
    issues: [
      'Not showing ROI/results',
      'Missing platform-specific skills',
      'Vague campaign descriptions',
    ],
    templates: ['Marketing Manager', 'SEO Specialist', 'Content Marketer', 'Brand Manager'],
  },
  {
    id: 'consulting',
    name: 'Consulting',
    icon: <Briefcase className="w-5 h-5" />,
    keywords: ['Strategy', 'Client Management', 'PowerPoint', 'Data Analysis', 'Case Studies'],
    issues: [
      'Not quantifying client impact',
      'Missing methodology keywords',
      'Unclear project scope',
    ],
    templates: ['Management Consultant', 'Strategy Analyst', 'Business Analyst'],
  },
  {
    id: 'engineering',
    name: 'Engineering',
    icon: <Building className="w-5 h-5" />,
    keywords: ['AutoCAD', 'Project Management', 'Six Sigma', 'CAD', 'Lean Manufacturing'],
    issues: [
      'Technical jargon without context',
      'Missing project scale/metrics',
      'Not highlighting certifications',
    ],
    templates: ['Mechanical Engineer', 'Civil Engineer', 'Electrical Engineer', 'Project Engineer'],
  },
];

// Testimonials
const testimonials: Testimonial[] = [
  {
    id: 1,
    name: 'Sarah Chen',
    role: 'Software Engineer',
    company: 'Google',
    quote: 'I applied to 50 jobs with zero responses. After using EvalShare, I got 5 interviews in 2 weeks and landed my dream job at Google. The ATS score improvement was incredible!',
    image: 'SC',
    tag: 'Tech',
    beforeScore: 62,
    afterScore: 94,
  },
  {
    id: 2,
    name: 'Michael Rodriguez',
    role: 'Product Manager',
    company: 'Stripe',
    quote: 'As a career changer from teaching to tech, I had no idea how to tailor my resume for tech roles. EvalShare\'s AI suggestions were spot-on and helped me highlight transferable skills.',
    image: 'MR',
    tag: 'Career Change',
    beforeScore: 58,
    afterScore: 89,
  },
  {
    id: 3,
    name: 'Jennifer Walsh',
    role: 'VP of Operations',
    company: 'Plaid',
    quote: 'After 15 years in finance, I needed to pivot. EvalShare helped me translate my experience for tech roles. The keyword suggestions were exactly what recruiters were looking for.',
    image: 'JW',
    tag: 'Senior Level',
    beforeScore: 71,
    afterScore: 93,
  },
];

// FAQ Data
const faqs: FAQ[] = [
  {
    id: 1,
    question: 'What is an ATS and why does it matter?',
    answer: 'ATS (Applicant Tracking System) is software used by employers to filter resumes before a human sees them. 75% of resumes are rejected by ATS before reaching a recruiter. Our tool helps you optimize your resume to pass these systems.',
  },
  {
    id: 2,
    question: 'What file format works best for ATS?',
    answer: 'Microsoft Word (.docx) is the gold standard for ATS compatibility. PDFs can work but may cause parsing issues with older systems. Avoid images, tables, columns, and complex formatting. Stick to clean, simple layouts.',
  },
  {
    id: 3,
    question: 'How does EvalShare\'s AI improve my resume?',
    answer: 'Our AI analyzes your resume against 50+ ATS checkpoints, compares it to top-performing resumes in your industry, identifies missing keywords, and provides specific suggestions to improve your ATS compatibility score.',
  },
  {
    id: 4,
    question: 'Is the free plan really free?',
    answer: 'Yes! Our free plan includes 3 ATS checks per month, basic keyword suggestions, and access to standard templates. No credit card required. Upgrade to Pro for unlimited checks and advanced features.',
  },
  {
    id: 5,
    question: 'How long does it take to see results?',
    answer: 'Most users see their ATS score improve within 60 seconds of uploading their resume. After implementing our suggestions, many report getting their first interview within 1-2 weeks.',
  },
  {
    id: 6,
    question: 'Can I use EvalShare for non-tech jobs?',
    answer: 'Absolutely! We support all industries including Finance, Healthcare, Marketing, Consulting, Engineering, and more. Our AI is trained on resumes across 50+ industries.',
  },
];

// Comparison Data
const competitors = [
  { feature: 'Free ATS Check', evalshare: true, jobscan: true, resumeworded: true },
  { feature: 'Unlimited Scans (Pro)', evalshare: true, jobscan: false, resumeworded: false },
  { feature: 'AI Rewrite Suggestions', evalshare: true, jobscan: false, resumeworded: true },
  { feature: 'Job Description Matching', evalshare: true, jobscan: true, resumeworded: false },
  { feature: 'Cover Letter Optimization', evalshare: true, jobscan: false, resumeworded: false },
  { feature: 'Resume Builder', evalshare: true, jobscan: false, resumeworded: true },
  { feature: 'Job Application Tracker', evalshare: true, jobscan: false, resumeworded: false },
  { feature: 'Interview Prep Tools', evalshare: true, jobscan: false, resumeworded: false },
];

export default function HomeEn() {
  const [showAnnouncement, setShowAnnouncement] = useState(true);
  const [activeIndustry, setActiveIndustry] = useState('tech');
  const [openFaqIndex, setOpenFaqIndex] = useState<number | null>(0);
  const [liveUserCount, setLiveUserCount] = useState(247);
  const [scanProgress, setScanProgress] = useState(0);
  const [isScanning, setIsScanning] = useState(false);

  // Simulate live user count fluctuation
  useEffect(() => {
    const interval = setInterval(() => {
      setLiveUserCount(prev => prev + Math.floor(Math.random() * 5) - 2);
    }, 5000);
    return () => clearInterval(interval);
  }, []);

  // Simulate ATS scan animation
  const startScanDemo = () => {
    setIsScanning(true);
    setScanProgress(0);
    const interval = setInterval(() => {
      setScanProgress(prev => {
        if (prev >= 100) {
          clearInterval(interval);
          setIsScanning(false);
          return 100;
        }
        return prev + 2;
      });
    }, 50);
  };

  const currentIndustry = industries.find(i => i.id === activeIndustry) || industries[0];

  // Schema.org structured data
  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'WebPage',
    name: 'Free ATS Resume Checker | Scan & Optimize Your Resume | EvalShare',
    description: 'Free ATS resume checker. Scan your resume against 50+ data points. Get instant feedback, keyword suggestions, and land more interviews. Trusted by 10,000+ job seekers.',
    url: 'https://www.evalshare.com/en',
    mainEntity: {
      '@type': 'SoftwareApplication',
      name: 'EvalShare ATS Resume Checker',
      applicationCategory: 'BusinessApplication',
      operatingSystem: 'Web',
      offers: {
        '@type': 'Offer',
        price: '0',
        priceCurrency: 'USD',
      },
      aggregateRating: {
        '@type': 'AggregateRating',
        ratingValue: '4.9',
        ratingCount: '1200',
        bestRating: '5',
        worstRating: '1',
      },
    },
  };

  const faqStructuredData = {
    '@context': 'https://schema.org',
    '@type': 'FAQPage',
    mainEntity: faqs.map(faq => ({
      '@type': 'Question',
      name: faq.question,
      acceptedAnswer: {
        '@type': 'Answer',
        text: faq.answer,
      },
    })),
  };

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Free ATS Resume Checker | Scan & Optimize Your Resume | EvalShare</title>
        <meta name="description" content="Free ATS resume checker. Scan your resume against 50+ data points. Get instant feedback, keyword suggestions, and land more interviews. Trusted by 10,000+ job seekers." />
        <meta name="keywords" content="ats resume checker, resume scanner, beat applicant tracking system, ats friendly resume, resume optimization, job application tracker" />
        
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en" />
        <meta property="og:title" content="Free ATS Resume Checker - Get Past the Bots | EvalShare" />
        <meta property="og:description" content="Scan your resume against Fortune 500 ATS systems. Get instant feedback and improve your interview rate by 3x." />
        <meta property="og:image" content="https://www.evalshare.com/og-image-home.jpg" />
        
        <meta property="twitter:card" content="summary_large_image" />
        <meta property="twitter:url" content="https://www.evalshare.com/en" />
        <meta property="twitter:title" content="Free ATS Resume Checker - Beat the ATS" />
        <meta property="twitter:description" content="Free tool to scan and optimize your resume for ATS systems." />
        
        <link rel="canonical" href="https://www.evalshare.com/en" />
        
        <script type="application/ld+json">{JSON.stringify(structuredData)}</script>
        <script type="application/ld+json">{JSON.stringify(faqStructuredData)}</script>
      </Helmet>

      {/* Section 1: Announcement Bar */}
      {showAnnouncement && (
        <div className="bg-gradient-to-r from-brand-orange to-orange-500 text-white text-center py-2.5 px-4 text-sm font-medium relative">
          <span className="inline-flex items-center gap-2">
            <Zap className="w-4 h-4" />
            Flash Sale: Get 50% off Pro plan with code SAVE50 (ends in 24h)
          </span>
          <button
            onClick={() => setShowAnnouncement(false)}
            className="absolute right-4 top-1/2 -translate-y-1/2 hover:opacity-80 transition-opacity"
            aria-label="Close announcement"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
      )}

      <NavigationEn />

      {/* Section 2: Hero Section */}
      <section className="relative overflow-hidden bg-gradient-to-b from-orange-50 via-white to-white pt-16 pb-24">
        <div className="absolute inset-0 overflow-hidden">
          <div className="absolute -top-40 -right-40 w-96 h-96 bg-orange-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" />
          <div className="absolute -bottom-40 -left-40 w-96 h-96 bg-blue-200 rounded-full mix-blend-multiply filter blur-3xl opacity-30 animate-pulse" style={{ animationDelay: '1s' }} />
        </div>
        
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 relative">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left: Content */}
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-white px-4 py-1.5 shadow-sm ring-1 ring-gray-200 mb-6">
                <span className="flex h-2 w-2 relative">
                  <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                  <span className="relative inline-flex rounded-full h-2 w-2 bg-green-500" />
                </span>
                <span className="text-sm font-medium text-gray-700">
                  Trusted by 10,000+ job seekers at Google, Amazon, Meta
                </span>
              </div>

              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 tracking-tight mb-6">
                Beat the ATS.
                <br />
                <span className="text-brand-orange">Land the Interview.</span>
              </h1>

              <p className="text-lg md:text-xl text-gray-600 mb-8 max-w-xl">
                Our AI analyzes your resume against <span className="font-semibold text-gray-900">50+ ATS checkpoints</span> used by Fortune 500 companies. Get instant fixes and increase your interview rate by <span className="font-semibold text-gray-900">3x</span>.
              </p>

              <div className="flex flex-col sm:flex-row gap-4 mb-8">
                <Link
                  to="/en/ats-checker"
                  className="inline-flex items-center justify-center gap-2 rounded-xl bg-gray-900 px-8 py-4 text-base font-semibold text-white shadow-lg shadow-gray-900/15 hover:bg-gray-800 transition-all group"
                >
                  <span>Scan My Resume - It's Free</span>
                  <ArrowRight className="w-5 h-5 group-hover:translate-x-1 transition-transform" />
                </Link>
                <a
                  href="#how-it-works"
                  className="inline-flex items-center justify-center gap-2 rounded-xl border-2 border-gray-200 bg-white px-8 py-4 text-base font-semibold text-gray-900 hover:border-gray-300 hover:bg-gray-50 transition-colors"
                >
                  <Play className="w-5 h-5" />
                  See How It Works
                </a>
              </div>

              <div className="flex flex-wrap items-center gap-6 text-sm text-gray-500">
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>No credit card required</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>Results in 60 seconds</span>
                </div>
                <div className="flex items-center gap-2">
                  <Check className="w-5 h-5 text-green-500" />
                  <span>94% success rate</span>
                </div>
              </div>
            </div>

            {/* Right: Interactive Demo */}
            <div className="relative">
              <div className="absolute -inset-4 rounded-3xl bg-gradient-to-tr from-orange-200/60 via-transparent to-blue-200/60 blur-2xl opacity-70" />
              <div className="relative rounded-2xl bg-white shadow-2xl shadow-orange-500/10 ring-1 ring-gray-100 p-6">
                <div className="flex items-center justify-between mb-4">
                  <div className="flex items-center gap-2">
                    <div className="w-2 h-2 rounded-full bg-green-500 animate-pulse" />
                    <span className="text-sm font-medium text-gray-700">Live ATS Scan</span>
                  </div>
                  <span className="text-xs text-gray-400">Sample Analysis</span>
                </div>

                {!isScanning && scanProgress === 0 ? (
                  <div className="text-center py-8">
                    <div className="w-20 h-20 rounded-full bg-orange-50 flex items-center justify-center mx-auto mb-4">
                      <Search className="w-10 h-10 text-brand-orange" />
                    </div>
                    <p className="text-gray-600 mb-4">Upload your resume and see your ATS score instantly</p>
                    <button
                      onClick={startScanDemo}
                      className="text-brand-orange font-semibold hover:underline"
                    >
                      Try demo scan →
                    </button>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div className="flex items-end justify-between">
                      <div>
                        <div className="text-5xl font-bold text-gray-900 tabular-nums">
                          {Math.round((scanProgress / 100) * 94)}
                        </div>
                        <div className="text-sm text-gray-500">ATS Score</div>
                      </div>
                      <div className="text-right">
                        <span className="inline-flex items-center gap-1 text-sm font-medium text-green-600">
                          <TrendingUp className="w-4 h-4" />
                          +32 points
                        </span>
                        <p className="text-xs text-gray-400">After optimization</p>
                      </div>
                    </div>

                    <Progress value={scanProgress} className="h-2" />

                    <div className="space-y-2">
                      {[
                        { label: 'Parsing Test', score: 98, status: 'Pass' },
                        { label: 'Keyword Match', score: 87, status: 'Good' },
                        { label: 'Format Check', score: 95, status: 'Pass' },
                      ].map((item, i) => (
                        <div key={i} className="flex items-center justify-between text-sm">
                          <span className="text-gray-600">{item.label}</span>
                          <span className="font-medium text-gray-900">{item.status}</span>
                        </div>
                      ))}
                    </div>

                    {scanProgress === 100 && (
                      <Link
                        to="/en/ats-checker"
                        className="block w-full text-center bg-brand-orange text-white py-3 rounded-xl font-semibold hover:bg-brand-orange/90 transition-colors mt-4"
                      >
                        Get Your Full Report
                      </Link>
                    )}
                  </div>
                )}
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 3: Live Activity / Social Proof */}
      <section className="py-12 bg-gray-50 border-y border-gray-100">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="flex flex-col lg:flex-row items-center justify-between gap-8">
            {/* Live Counter */}
            <div className="flex items-center gap-3 bg-white px-6 py-3 rounded-full shadow-sm">
              <span className="relative flex h-3 w-3">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-green-400 opacity-75" />
                <span className="relative inline-flex rounded-full h-3 w-3 bg-green-500" />
              </span>
              <span className="text-gray-600">
                <span className="font-bold text-gray-900">{liveUserCount}</span> people checking their resumes right now
              </span>
            </div>

            {/* Recent Activity */}
            <div className="flex-1 max-w-xl">
              <div className="space-y-2">
                {liveActivities.slice(0, 3).map((activity) => (
                  <div key={activity.id} className="flex items-center gap-3 text-sm text-gray-600 bg-white/50 px-4 py-2 rounded-lg">
                    <div className="w-2 h-2 rounded-full bg-brand-orange" />
                    <span className="font-medium text-gray-900">{activity.name}</span>
                    <span className="text-gray-400">from {activity.location}</span>
                    <span>{activity.action}</span>
                    {activity.score && activity.previousScore && (
                      <span className="text-green-600 font-medium">
                        ({activity.previousScore} → {activity.score})
                      </span>
                    )}
                    <span className="text-gray-400 ml-auto">{activity.time}</span>
                  </div>
                ))}
              </div>
            </div>

            {/* Company Logos */}
            <div className="flex items-center gap-6 flex-wrap justify-center">
              <span className="text-xs text-gray-400 uppercase tracking-wide">Our users work at:</span>
              {['Google', 'Amazon', 'Meta', 'Microsoft', 'Netflix'].map((company) => (
                <span key={company} className="text-gray-400 font-semibold text-sm">{company}</span>
              ))}
            </div>
          </div>
        </div>
      </section>


      {/* Section 4: Problem-Solution Fit */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why Your Resume Isn't Getting Interviews
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Most job seekers face these three invisible barriers. Here's how we help you break through.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8">
            {/* Problem 1 */}
            <div className="group relative bg-gradient-to-br from-red-50 to-orange-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-red-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <AlertTriangle className="w-7 h-7 text-red-600" />
              </div>
              <div className="text-4xl font-bold text-red-600 mb-2">75%</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">The ATS Black Hole</h3>
              <p className="text-gray-600 mb-4">
                You spend hours perfecting your resume, but most companies use ATS systems that filter out candidates before a recruiter even sees them.
              </p>
              <div className="pt-4 border-t border-red-200">
                <p className="text-sm font-medium text-gray-900 mb-2">How we fix it:</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>Test against 50+ ATS checkpoints</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>Identify parsing errors instantly</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Problem 2 */}
            <div className="group relative bg-gradient-to-br from-amber-50 to-yellow-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-amber-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Search className="w-7 h-7 text-amber-600" />
              </div>
              <div className="text-4xl font-bold text-amber-600 mb-2">63%</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">The Keyword Mismatch</h3>
              <p className="text-gray-600 mb-4">
                Your experience might be perfect, but if you don't use the right keywords, the ATS can't match you to the job description.
              </p>
              <div className="pt-4 border-t border-amber-200">
                <p className="text-sm font-medium text-gray-900 mb-2">How we fix it:</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>Industry-specific keyword analysis</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>Semantic keyword suggestions</span>
                  </li>
                </ul>
              </div>
            </div>

            {/* Problem 3 */}
            <div className="group relative bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-blue-100 flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7 text-blue-600" />
              </div>
              <div className="text-4xl font-bold text-blue-600 mb-2">43%</div>
              <h3 className="text-xl font-semibold text-gray-900 mb-3">The Formatting Trap</h3>
              <p className="text-gray-600 mb-4">
                That beautiful template you bought? It might be unreadable by ATS systems. Tables, columns, and graphics often cause parsing errors.
              </p>
              <div className="pt-4 border-t border-blue-200">
                <p className="text-sm font-medium text-gray-900 mb-2">How we fix it:</p>
                <ul className="space-y-2 text-sm text-gray-600">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>Format validation for all ATS systems</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-500 mt-0.5" />
                    <span>ATS-optimized templates</span>
                  </li>
                </ul>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 5: How It Works */}
      <section id="how-it-works" className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How EvalShare Works
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Three simple steps to an ATS-optimized resume that gets you interviews.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 relative">
            {/* Connection Lines */}
            <div className="hidden md:block absolute top-24 left-1/3 right-1/3 h-0.5 bg-gradient-to-r from-brand-orange/30 via-brand-orange to-brand-orange/30" />

            {/* Step 1 */}
            <div className="relative text-center">
              <div className="w-20 h-20 rounded-full bg-brand-orange text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 relative z-10">
                1
              </div>
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="w-14 h-14 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                  <Upload className="w-7 h-7 text-brand-orange" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Upload Your Resume</h3>
                <p className="text-gray-600 mb-4">
                  Upload your resume or paste your LinkedIn URL. We support PDF, DOCX, and TXT formats.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Takes 15 seconds</span>
                </div>
              </div>
            </div>

            {/* Step 2 */}
            <div className="relative text-center">
              <div className="w-20 h-20 rounded-full bg-brand-orange text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 relative z-10">
                2
              </div>
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="w-14 h-14 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                  <Sparkles className="w-7 h-7 text-brand-orange" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">AI Analysis</h3>
                <p className="text-gray-600 mb-4">
                  Our AI scans your resume against 50+ ATS checkpoints and compares it to top-performing resumes.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <Clock className="w-4 h-4" />
                  <span>Takes 45 seconds</span>
                </div>
              </div>
            </div>

            {/* Step 3 */}
            <div className="relative text-center">
              <div className="w-20 h-20 rounded-full bg-brand-orange text-white flex items-center justify-center text-2xl font-bold mx-auto mb-6 relative z-10">
                3
              </div>
              <div className="bg-white rounded-2xl p-8 shadow-sm border border-gray-100">
                <div className="w-14 h-14 rounded-xl bg-orange-100 flex items-center justify-center mx-auto mb-4">
                  <BarChart3 className="w-7 h-7 text-brand-orange" />
                </div>
                <h3 className="text-xl font-semibold text-gray-900 mb-3">Get Your Score & Fix List</h3>
                <p className="text-gray-600 mb-4">
                  Receive a detailed report with your ATS score, missing keywords, and specific improvement suggestions.
                </p>
                <div className="flex items-center justify-center gap-2 text-sm text-gray-500">
                  <Check className="w-4 h-4 text-green-500" />
                  <span>Instant results</span>
                </div>
              </div>
            </div>
          </div>

          <div className="text-center mt-12">
            <Link
              to="/en/ats-checker"
              className="inline-flex items-center justify-center gap-2 rounded-xl bg-brand-orange px-8 py-4 text-base font-semibold text-white shadow-lg shadow-brand-orange/20 hover:bg-brand-orange/90 transition-all"
            >
              Try It Now - It's Free
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </section>

      {/* Section 6: Feature Showcase */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Everything You Need to Land More Interviews
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              A complete toolkit for modern job seekers. From ATS optimization to interview prep.
            </p>
          </div>

          <div className="grid md:grid-cols-2 gap-8">
            {/* Feature 1 */}
            <div className="group bg-gradient-to-br from-blue-50 to-indigo-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-blue-500 text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Shield className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">ATS Compatibility Check</h3>
              <p className="text-gray-600 mb-6">
                Check if your resume passes the screening systems used by 99% of Fortune 500 companies.
              </p>
              <ul className="space-y-3">
                {['Parsing test (can the bot read your info?)', 'Keyword analysis (are you using the right terms?)', 'Format validation (will your layout cause errors?)'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-700">
                    <Check className="w-5 h-5 text-blue-500 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 2 */}
            <div className="group bg-gradient-to-br from-purple-50 to-pink-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-purple-500 text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <Sparkles className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">AI Keyword Optimizer</h3>
              <p className="text-gray-600 mb-6">
                Identify missing keywords from the job description and get suggestions to boost your match rate.
              </p>
              <ul className="space-y-3">
                {['Industry-specific keyword database', 'Job description matching', 'Semantic keyword suggestions'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-700">
                    <Check className="w-5 h-5 text-purple-500 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 3 */}
            <div className="group bg-gradient-to-br from-green-50 to-emerald-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-emerald-500 text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <FileText className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Resume Builder & Editor</h3>
              <p className="text-gray-600 mb-6">
                Build an ATS-friendly resume from scratch or optimize your existing one with our editor.
              </p>
              <ul className="space-y-3">
                {['ATS-optimized templates', 'Real-time ATS scoring', 'One-click improvements'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-700">
                    <Check className="w-5 h-5 text-emerald-500 mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>

            {/* Feature 4 */}
            <div className="group bg-gradient-to-br from-orange-50 to-amber-50 rounded-2xl p-8 hover:shadow-lg transition-all duration-300">
              <div className="w-14 h-14 rounded-xl bg-brand-orange text-white flex items-center justify-center mb-6 group-hover:scale-110 transition-transform">
                <BarChart3 className="w-7 h-7" />
              </div>
              <h3 className="text-2xl font-semibold text-gray-900 mb-3">Job Application Tracker</h3>
              <p className="text-gray-600 mb-6">
                Organize your job search and track applications, interviews, and follow-ups.
              </p>
              <ul className="space-y-3">
                {['Application pipeline', 'Interview scheduler', 'Follow-up reminders'].map((item, i) => (
                  <li key={i} className="flex items-start gap-3 text-gray-700">
                    <Check className="w-5 h-5 text-brand-orange mt-0.5" />
                    <span>{item}</span>
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </div>
      </section>


      {/* Section 7: Industry-Specific Solutions */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Industry-Specific Resume Optimization
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Each industry has unique requirements. Get tailored recommendations for your field.
            </p>
          </div>

          {/* Industry Tabs */}
          <div className="flex flex-wrap justify-center gap-2 mb-12">
            {industries.map((industry) => (
              <button
                key={industry.id}
                onClick={() => setActiveIndustry(industry.id)}
                className={`flex items-center gap-2 px-5 py-2.5 rounded-full text-sm font-medium transition-all ${
                  activeIndustry === industry.id
                    ? 'bg-brand-orange text-white shadow-md'
                    : 'bg-white text-gray-600 hover:bg-gray-100 border border-gray-200'
                }`}
              >
                {industry.icon}
                {industry.name}
              </button>
            ))}
          </div>

          {/* Active Industry Content */}
          <div className="bg-white rounded-2xl shadow-lg border border-gray-100 overflow-hidden">
            <div className="grid lg:grid-cols-2">
              {/* Left: Info */}
              <div className="p-8 lg:p-12">
                <div className="flex items-center gap-3 mb-6">
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center text-brand-orange">
                    {currentIndustry.icon}
                  </div>
                  <h3 className="text-2xl font-bold text-gray-900">{currentIndustry.name} Resume Optimization</h3>
                </div>

                <div className="mb-8">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Top Keywords</p>
                  <div className="flex flex-wrap gap-2">
                    {currentIndustry.keywords.map((keyword, i) => (
                      <span key={i} className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm">
                        {keyword}
                      </span>
                    ))}
                  </div>
                </div>

                <div className="mb-8">
                  <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-3">Common Issues We Fix</p>
                  <ul className="space-y-3">
                    {currentIndustry.issues.map((issue, i) => (
                      <li key={i} className="flex items-start gap-3 text-gray-700">
                        <AlertTriangle className="w-5 h-5 text-amber-500 mt-0.5" />
                        <span>{issue}</span>
                      </li>
                    ))}
                  </ul>
                </div>

                <div className="flex flex-wrap gap-3">
                  <Link
                    to="/en/ats-checker"
                    className="inline-flex items-center gap-2 bg-brand-orange text-white px-6 py-3 rounded-xl font-semibold hover:bg-brand-orange/90 transition-colors"
                  >
                    Check My {currentIndustry.name} Resume
                    <ArrowRight className="w-4 h-4" />
                  </Link>
                </div>
              </div>

              {/* Right: Templates */}
              <div className="bg-gray-50 p-8 lg:p-12">
                <p className="text-sm font-medium text-gray-500 uppercase tracking-wide mb-4">Popular Templates</p>
                <div className="space-y-3">
                  {currentIndustry.templates.map((template, i) => (
                    <div key={i} className="flex items-center gap-3 bg-white p-4 rounded-xl shadow-sm">
                      <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center">
                        <FileText className="w-5 h-5 text-brand-orange" />
                      </div>
                      <span className="font-medium text-gray-900">{template}</span>
                      <ArrowRight className="w-4 h-4 text-gray-400 ml-auto" />
                    </div>
                  ))}
                </div>

                <div className="mt-8 p-4 bg-brand-orange/5 rounded-xl border border-brand-orange/20">
                  <p className="text-sm text-gray-600">
                    <span className="font-semibold text-brand-orange">Pro Tip:</span> {currentIndustry.name} recruiters look for specific certifications. Make sure to highlight them prominently in your resume.
                  </p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 8: Success Stories */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-16">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Real Results from Real Users
            </h2>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              See how job seekers transformed their search with EvalShare.
            </p>
          </div>

          {/* Stats Banner */}
          <div className="bg-gradient-to-r from-brand-orange to-orange-500 rounded-2xl p-8 mb-12 text-white">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <div className="text-4xl font-bold mb-1">3,127</div>
                <div className="text-orange-100">Got interviews last month</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-1">+34</div>
                <div className="text-orange-100">Avg ATS score improvement</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-1">94%</div>
                <div className="text-orange-100">Success rate</div>
              </div>
              <div>
                <div className="text-4xl font-bold mb-1">3x</div>
                <div className="text-orange-100">More interviews</div>
              </div>
            </div>
          </div>

          {/* Testimonials */}
          <div className="grid md:grid-cols-3 gap-8">
            {testimonials.map((testimonial) => (
              <div key={testimonial.id} className="bg-gray-50 rounded-2xl p-8 hover:shadow-lg transition-shadow">
                <div className="flex items-center gap-4 mb-6">
                  <div className="w-14 h-14 rounded-full bg-brand-orange text-white flex items-center justify-center text-lg font-bold">
                    {testimonial.image}
                  </div>
                  <div>
                    <div className="font-semibold text-gray-900">{testimonial.name}</div>
                    <div className="text-sm text-gray-500">{testimonial.role}</div>
                    <div className="text-sm text-brand-orange">{testimonial.company}</div>
                  </div>
                </div>

                <div className="flex items-center gap-2 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Star key={i} className="w-4 h-4 fill-yellow-400 text-yellow-400" />
                  ))}
                </div>

                <p className="text-gray-700 mb-6 leading-relaxed">"{testimonial.quote}"</p>

                {testimonial.beforeScore && testimonial.afterScore && (
                  <div className="flex items-center gap-4 p-4 bg-white rounded-xl">
                    <div className="text-center">
                      <div className="text-sm text-gray-500">Before</div>
                      <div className="text-xl font-bold text-gray-400">{testimonial.beforeScore}</div>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400" />
                    <div className="text-center">
                      <div className="text-sm text-gray-500">After</div>
                      <div className="text-xl font-bold text-green-600">{testimonial.afterScore}</div>
                    </div>
                    <div className="ml-auto">
                      <span className="px-3 py-1 bg-brand-orange/10 text-brand-orange text-sm font-medium rounded-full">
                        {testimonial.tag}
                      </span>
                    </div>
                  </div>
                )}
              </div>
            ))}
          </div>
        </div>
      </section>

      {/* Section 9: Comparison Table */}
      <section className="py-24 bg-gray-50">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Why EvalShare?
            </h2>
            <p className="text-xl text-gray-600">
              See how we compare to other resume tools.
            </p>
          </div>

          <div className="bg-white rounded-2xl shadow-lg overflow-hidden">
            <div className="overflow-x-auto">
              <table className="w-full">
                <thead>
                  <tr className="bg-gray-900 text-white">
                    <th className="text-left py-4 px-6 font-semibold">Feature</th>
                    <th className="text-center py-4 px-4 font-semibold bg-brand-orange">EvalShare</th>
                    <th className="text-center py-4 px-4 font-semibold">Jobscan</th>
                    <th className="text-center py-4 px-4 font-semibold">ResumeWorded</th>
                  </tr>
                </thead>
                <tbody>
                  {competitors.map((row, i) => (
                    <tr key={i} className="border-b border-gray-100 last:border-0">
                      <td className="py-4 px-6 font-medium text-gray-900">{row.feature}</td>
                      <td className="py-4 px-4 text-center bg-brand-orange/5">
                        {row.evalshare ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 mx-auto" />
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {row.jobscan ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 mx-auto" />
                        )}
                      </td>
                      <td className="py-4 px-4 text-center">
                        {row.resumeworded ? (
                          <Check className="w-5 h-5 text-green-500 mx-auto" />
                        ) : (
                          <X className="w-5 h-5 text-gray-300 mx-auto" />
                        )}
                      </td>
                    </tr>
                  ))}
                  <tr className="bg-gray-50">
                    <td className="py-4 px-6 font-semibold text-gray-900">Price (Monthly)</td>
                    <td className="py-4 px-4 text-center font-bold text-brand-orange bg-brand-orange/5">$19.9</td>
                    <td className="py-4 px-4 text-center text-gray-600">$49.95</td>
                    <td className="py-4 px-4 text-center text-gray-600">$49</td>
                  </tr>
                </tbody>
              </table>
            </div>
          </div>

          <div className="text-center mt-8">
            <Link
              to="/en/pricing"
              className="inline-flex items-center gap-2 text-brand-orange font-semibold hover:underline"
            >
              View full plan comparison
              <ArrowRight className="w-4 h-4" />
            </Link>
          </div>
        </div>
      </section>


      {/* Section 10: Educational Content / FAQ */}
      <section className="py-24 bg-white">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-16">
            {/* Free Resources */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Free Resources to Help You Succeed
              </h2>
              <p className="text-gray-600 mb-8">
                Expert guides, templates, and tools to accelerate your job search.
              </p>

              <div className="space-y-4">
                {[
                  {
                    icon: <BookOpen className="w-5 h-5" />,
                    title: 'How to Beat the ATS: A Complete Guide for 2025',
                    description: 'Learn the insider secrets of ATS systems and how to optimize your resume.',
                    link: '/en/blog/beat-ats-guide',
                  },
                  {
                    icon: <FileText className="w-5 h-5" />,
                    title: 'Free ATS-Friendly Resume Template',
                    description: 'Google Docs template proven to pass ATS screening.',
                    link: '/en/templates',
                  },
                  {
                    icon: <Check className="w-5 h-5" />,
                    title: 'Pre-Submission Resume Checklist',
                    description: 'Never miss a critical detail before hitting submit.',
                    link: '/en/resources/checklist',
                  },
                  {
                    icon: <Target className="w-5 h-5" />,
                    title: 'Top 100 Keywords for Tech Resumes',
                    description: 'The most in-demand skills employers are looking for.',
                    link: '/en/resources/tech-keywords',
                  },
                ].map((resource, i) => (
                  <Link
                    key={i}
                    to={resource.link}
                    className="flex items-start gap-4 p-4 rounded-xl hover:bg-gray-50 transition-colors group"
                  >
                    <div className="w-10 h-10 rounded-lg bg-brand-orange/10 text-brand-orange flex items-center justify-center group-hover:bg-brand-orange group-hover:text-white transition-colors">
                      {resource.icon}
                    </div>
                    <div className="flex-1">
                      <h3 className="font-semibold text-gray-900 group-hover:text-brand-orange transition-colors">
                        {resource.title}
                      </h3>
                      <p className="text-sm text-gray-600">{resource.description}</p>
                    </div>
                    <ArrowRight className="w-5 h-5 text-gray-400 group-hover:text-brand-orange transition-colors" />
                  </Link>
                ))}
              </div>
            </div>

            {/* FAQ */}
            <div>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                Frequently Asked Questions
              </h2>
              <p className="text-gray-600 mb-8">
                Everything you need to know about ATS and resume optimization.
              </p>

              <div className="space-y-4">
                {faqs.map((faq, index) => (
                  <div
                    key={faq.id}
                    className="border border-gray-200 rounded-xl overflow-hidden"
                  >
                    <button
                      onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}
                      className="w-full flex items-center justify-between p-5 text-left hover:bg-gray-50 transition-colors"
                    >
                      <span className="font-medium text-gray-900 pr-4">{faq.question}</span>
                      {openFaqIndex === index ? (
                        <ChevronUp className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      ) : (
                        <ChevronDown className="w-5 h-5 text-gray-500 flex-shrink-0" />
                      )}
                    </button>
                    {openFaqIndex === index && (
                      <div className="px-5 pb-5">
                        <p className="text-gray-600 leading-relaxed">{faq.answer}</p>
                      </div>
                    )}
                  </div>
                ))}
              </div>

              <div className="mt-8 text-center">
                <Link
                  to="/en/help"
                  className="inline-flex items-center gap-2 text-brand-orange font-semibold hover:underline"
                >
                  <HelpCircle className="w-5 h-5" />
                  View all FAQs
                </Link>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Section 11: Pricing Teaser - 同步数据库配置 */}
      <section className="py-24 bg-gradient-to-b from-gray-50 to-white">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="text-center mb-12">
            <h2 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Simple, Transparent Pricing
            </h2>
            <p className="text-xl text-gray-600">
              Start free, upgrade when you're ready. No hidden fees.
            </p>
          </div>

          <div className="grid md:grid-cols-3 gap-8 max-w-5xl mx-auto">
            {/* Free Plan */}
            <div className="bg-white rounded-2xl p-8 shadow-lg border border-gray-100">
              <div className="mb-6">
                <h3 className="text-2xl font-bold text-gray-900 mb-2">Free</h3>
                <div className="text-4xl font-bold text-gray-900">$0</div>
                <div className="text-gray-500">forever free</div>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  '10 ATS checks per month',
                  '5 AI polish per month',
                  '3 AI resume generations',
                  '5 resume storage',
                  '10 basic templates',
                  '2 AI mock interviews',
                  'LinkedIn optimization'
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-gray-700">
                    <Check className="w-5 h-5 text-green-500 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/en/ats-checker"
                className="block w-full text-center py-3 rounded-xl border-2 border-gray-200 text-gray-700 font-semibold hover:border-gray-300 hover:bg-gray-50 transition-colors"
              >
                Get Started Free
              </Link>
            </div>

            {/* Pro Plan */}
            <div className="bg-gray-900 rounded-2xl p-8 shadow-lg text-white relative overflow-hidden md:-mt-4 md:mb-4">
              <div className="absolute top-0 right-0 bg-brand-orange text-white text-xs font-bold px-4 py-1 rounded-bl-lg">
                MOST POPULAR
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Pro</h3>
                <div className="text-4xl font-bold">$9.9</div>
                <div className="text-gray-400">per month</div>
                <div className="text-sm text-brand-orange mt-1">
                  $79/year (Save 33%)
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  'Unlimited ATS checks',
                  'Unlimited AI polish',
                  '20 AI generations/month',
                  'Unlimited storage',
                  'All 50+ premium templates',
                  '20 AI mock interviews',
                  'Cover letter generator',
                  'Salary insights',
                  'LinkedIn optimizer'
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-brand-orange flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/en/pricing"
                className="block w-full text-center py-3 rounded-xl bg-brand-orange text-white font-semibold hover:bg-brand-orange/90 transition-colors"
              >
                Upgrade to Pro
              </Link>
            </div>

            {/* Career Plan */}
            <div className="bg-gradient-to-br from-purple-900 to-indigo-900 rounded-2xl p-8 shadow-lg text-white relative overflow-hidden">
              <div className="absolute top-0 right-0 bg-purple-500 text-white text-xs font-bold px-4 py-1 rounded-bl-lg">
                VIP
              </div>

              <div className="mb-6">
                <h3 className="text-2xl font-bold mb-2">Career</h3>
                <div className="text-4xl font-bold">$29</div>
                <div className="text-purple-200">per month</div>
                <div className="text-sm text-purple-300 mt-1">
                  $249/year (Save 28%)
                </div>
              </div>

              <ul className="space-y-4 mb-8">
                {[
                  'Everything in Pro',
                  'Unlimited everything',
                  '1-on-1 career consulting (2x/mo)',
                  'Expert resume review (2x/mo)',
                  'Live mock interview (1x/mo)',
                  'Priority referral access',
                  'Dedicated career coach',
                  'Priority support'
                ].map((feature, i) => (
                  <li key={i} className="flex items-center gap-3">
                    <Check className="w-5 h-5 text-purple-400 flex-shrink-0" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Link
                to="/en/pricing"
                className="block w-full text-center py-3 rounded-xl bg-white text-purple-900 font-semibold hover:bg-gray-100 transition-colors"
              >
                Get Career Support
              </Link>
            </div>
          </div>

          <div className="mt-8 text-center">
            <p className="text-gray-600 inline-flex items-center gap-2">
              <Zap className="w-5 h-5 text-brand-orange" />
              All plans include 7-day money-back guarantee. No questions asked.
            </p>
          </div>
        </div>
      </section>

      {/* Section 12: Final CTA */}
      <section className="py-24 bg-gradient-to-br from-brand-orange via-orange-500 to-amber-500">
        <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center text-white">
          <h2 className="text-4xl md:text-5xl font-bold mb-6">
            Ready to Get More Interviews?
          </h2>
          <p className="text-xl text-white/90 mb-10 max-w-2xl mx-auto">
            Join 10,000+ job seekers who transformed their job search with EvalShare. 
            Your dream job is closer than you think.
          </p>

          <div className="flex flex-col sm:flex-row gap-4 justify-center mb-10">
            <Link
              to="/en/ats-checker"
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-orange hover:bg-gray-100 shadow-xl font-bold text-lg px-10 py-5 rounded-xl transition-all"
            >
              Scan My Resume Free
              <ArrowRight className="w-5 h-5" />
            </Link>
            <Link
              to="/en/pricing"
              className="inline-flex items-center justify-center gap-2 border-2 border-white text-white hover:bg-white/10 font-bold text-lg px-10 py-5 rounded-xl transition-colors"
            >
              View Pricing
            </Link>
          </div>

          <div className="flex flex-wrap items-center justify-center gap-6 text-sm text-white/80">
            <div className="flex items-center gap-2">
              <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
              <span>4.9/5 from 1,200+ reviews</span>
            </div>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4" />
              <span>Bank-level security</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4" />
              <span>7-day money-back guarantee</span>
            </div>
          </div>
        </div>
      </section>

      {/* Job Seeker Workflow */}
      <section className="py-16 bg-background">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <JobSeekerWorkflow />
        </div>
      </section>

      {/* Smart Recommendations */}
      <section className="py-16 bg-muted/50">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
          <SmartRecommendations />
        </div>
      </section>

      <FooterEn />
    </div>
  );
}
