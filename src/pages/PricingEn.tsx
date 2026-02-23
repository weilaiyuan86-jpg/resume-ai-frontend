import { useState } from 'react';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';
import {
  Check,
  X,
  Zap,
  Shield,
  Clock,
  CreditCard,
  Users,
  HelpCircle,
  ArrowRight,
  Star,
  BadgeCheck,
  Lock,
  TrendingUp,
  FileText,
  MessageSquare,
  BarChart3,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import {
  Accordion,
  AccordionContent,
  AccordionItem,
  AccordionTrigger,
} from '@/components/ui/accordion';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

// SEO Structured Data
const structuredData = {
  '@context': 'https://schema.org',
  '@type': 'Product',
  name: 'EvalShare Resume Builder & ATS Optimizer',
  description: 'AI-powered resume builder with ATS optimization for tech job seekers. Land more interviews with optimized resumes.',
  brand: {
    '@type': 'Brand',
    name: 'EvalShare',
  },
  offers: [
    {
      '@type': 'Offer',
      name: 'Pro Plan',
      price: '9.90',
      priceCurrency: 'USD',
      priceValidUntil: '2025-12-31',
      availability: 'https://schema.org/InStock',
      url: 'https://evalshare.com/en/pricing',
      description: 'Unlimited ATS checks, AI resume polish, 20 AI generations per month',
    },
    {
      '@type': 'Offer',
      name: 'Career Plan',
      price: '29.00',
      priceCurrency: 'USD',
      priceValidUntil: '2025-12-31',
      availability: 'https://schema.org/InStock',
      url: 'https://evalshare.com/en/pricing',
      description: 'Everything in Pro plus human career coaching and resume review',
    },
  ],
  aggregateRating: {
    '@type': 'AggregateRating',
    ratingValue: '4.9',
    reviewCount: '1200',
    bestRating: '5',
  },
};

const faqStructuredData = {
  '@context': 'https://schema.org',
  '@type': 'FAQPage',
  mainEntity: [
    {
      '@type': 'Question',
      name: 'Can I cancel my subscription anytime?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period.',
      },
    },
    {
      '@type': 'Question',
      name: 'Is there a money-back guarantee?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'Yes, we offer a 7-day money-back guarantee. If you are not satisfied with our service, contact us within 7 days for a full refund.',
      },
    },
    {
      '@type': 'Question',
      name: 'What payment methods do you accept?',
      acceptedAnswer: {
        '@type': 'Answer',
        text: 'We accept all major credit cards (Visa, Mastercard, American Express), PayPal, and Apple Pay. All payments are processed securely through Stripe.',
      },
    },
  ],
};

const plans = [
  {
    id: 'free',
    name: 'Free',
    description: 'Get started with basic features',
    monthlyPrice: 0,
    yearlyPrice: 0,
    currency: '$',
    features: [
      '10 ATS resume checks per month',
      '5 AI polish credits',
      '3 AI resume generations',
      '5 resume storage slots',
      '10 basic templates',
      '2 AI mock interviews',
      'LinkedIn optimization',
    ],
    limitations: [
      'No priority support',
      'Limited AI generations',
      'Basic templates only',
    ],
    cta: 'Get Started Free',
    ctaLink: '/en/register',
    popular: false,
  },
  {
    id: 'pro',
    name: 'Pro',
    description: 'Perfect for active job seekers',
    monthlyPrice: 9.9,
    yearlyPrice: 79,
    yearlyDiscount: 33,
    currency: '$',
    features: [
      'Unlimited ATS resume checks',
      'Unlimited AI polish',
      '20 AI resume generations per month',
      'Unlimited resume storage',
      'All 50+ premium templates',
      '20 AI mock interviews per month',
      'Cover letter generator',
      'Salary insights & analytics',
      'LinkedIn optimization',
      'Priority email support',
    ],
    cta: 'Start Pro Trial',
    ctaLink: '/en/register?plan=pro',
    popular: true,
    badge: 'Most Popular',
  },
  {
    id: 'career',
    name: 'Career',
    description: 'Accelerate your career growth',
    monthlyPrice: 29,
    yearlyPrice: 249,
    yearlyDiscount: 28,
    currency: '$',
    features: [
      'Everything in Pro plan',
      'Unlimited AI generations',
      '1-on-1 career coaching (monthly)',
      'Expert resume review (monthly)',
      'Live mock interview (quarterly)',
      'Priority referral access',
      'Dedicated career coach',
      'Priority support',
      'Custom template requests',
    ],
    cta: 'Get Career Support',
    ctaLink: '/en/register?plan=career',
    popular: false,
    badge: 'Best Value',
  },
];

const comparisonFeatures = [
  { name: 'ATS Resume Checks', free: '10/month', pro: 'Unlimited', career: 'Unlimited' },
  { name: 'AI Polish Credits', free: '5/month', pro: 'Unlimited', career: 'Unlimited' },
  { name: 'AI Resume Generations', free: '3/month', pro: '20/month', career: 'Unlimited' },
  { name: 'Resume Storage', free: '5 slots', pro: 'Unlimited', career: 'Unlimited' },
  { name: 'Templates', free: '10 basic', pro: '50+ premium', career: '50+ premium' },
  { name: 'AI Mock Interviews', free: '2/month', pro: '20/month', career: 'Unlimited' },
  { name: 'Cover Letter Generator', free: false, pro: true, career: true },
  { name: 'Salary Insights', free: 'Limited', pro: 'Full access', career: 'Full access' },
  { name: 'LinkedIn Optimization', free: true, pro: true, career: true },
  { name: '1-on-1 Career Coaching', free: false, pro: false, career: 'Monthly' },
  { name: 'Expert Resume Review', free: false, pro: false, career: 'Monthly' },
  { name: 'Live Mock Interview', free: false, pro: false, career: 'Quarterly' },
  { name: 'Priority Support', free: false, pro: 'Email', career: 'Priority' },
];

const testimonials = [
  {
    name: 'Alex Chen',
    role: 'Software Engineer',
    company: 'Google',
    content: 'EvalShare helped me optimize my resume and I got interviews from 5 top tech companies within 2 weeks. The ATS score went from 42% to 91%!',
    rating: 5,
  },
  {
    name: 'Sarah Johnson',
    role: 'Product Manager',
    company: 'Meta',
    content: 'The AI suggestions were incredibly helpful. It caught keywords I was missing and helped me quantify my achievements. Highly recommend!',
    rating: 5,
  },
  {
    name: 'Michael Torres',
    role: 'Data Scientist',
    company: 'Amazon',
    content: 'As an international student, I struggled with resume format. EvalShare made it easy to create an ATS-friendly resume that got me noticed.',
    rating: 5,
  },
];

const faqs = [
  {
    question: 'Can I cancel my subscription anytime?',
    answer: 'Yes, you can cancel your subscription at any time. Your access will continue until the end of your current billing period. There are no cancellation fees or hidden charges.',
  },
  {
    question: 'Is there a money-back guarantee?',
    answer: 'Absolutely! We offer a 7-day money-back guarantee. If you are not satisfied with our service for any reason, contact us within 7 days of your purchase for a full refund, no questions asked.',
  },
  {
    question: 'What payment methods do you accept?',
    answer: 'We accept all major credit cards (Visa, Mastercard, American Express), PayPal, and Apple Pay. All payments are processed securely through Stripe, and we never store your credit card information.',
  },
  {
    question: 'How does the AI resume generation work?',
    answer: 'Our AI analyzes the job description you provide and generates a tailored resume that highlights your relevant skills and experiences. It optimizes for ATS compatibility and includes industry-specific keywords.',
  },
  {
    question: 'What is ATS compatibility and why does it matter?',
    answer: 'ATS (Applicant Tracking System) is software used by employers to filter resumes. If your resume is not ATS-compatible, it may never reach a human recruiter. Our tool ensures your resume passes these systems.',
  },
  {
    question: 'Can I switch between monthly and yearly billing?',
    answer: 'Yes, you can switch your billing period at any time. If you switch to yearly, you will immediately start saving with our discount. If you switch to monthly, the change will take effect at your next billing cycle.',
  },
  {
    question: 'Is my data secure?',
    answer: 'Yes, we take data security very seriously. All data is encrypted in transit and at rest. We use industry-standard security practices and never share your personal information with third parties.',
  },
  {
    question: 'Do you offer discounts for students or non-profits?',
    answer: 'Yes! We offer a 50% discount for students with a valid .edu email address. Contact our support team with proof of enrollment to receive your discount code.',
  },
];

export default function PricingEnPage() {
  const [billingCycle, setBillingCycle] = useState<'monthly' | 'yearly'>('monthly');

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Pricing - EvalShare | AI Resume Builder & ATS Optimizer</title>
        <meta name="description" content="Choose the perfect plan for your job search. Free, Pro ($9.9/mo), and Career ($29/mo) plans available. 7-day money-back guarantee. Optimize your resume for ATS and land more interviews." />
        <meta name="keywords" content="resume builder pricing, ATS optimizer, AI resume tool, job search tool, career coaching, resume review" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Pricing - EvalShare | AI Resume Builder & ATS Optimizer" />
        <meta property="og:description" content="Choose the perfect plan for your job search. Free, Pro ($9.9/mo), and Career ($29/mo) plans available." />
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://evalshare.com/en/pricing" />
        <meta property="og:image" content="https://evalshare.com/og-pricing.jpg" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Pricing - EvalShare | AI Resume Builder" />
        <meta name="twitter:description" content="Choose the perfect plan for your job search. Free, Pro ($9.9/mo), and Career ($29/mo) plans available." />
        <meta name="twitter:image" content="https://evalshare.com/og-pricing.jpg" />
        
        {/* Canonical & Hreflang */}
        <link rel="canonical" href="https://evalshare.com/en/pricing" />
        <link rel="alternate" hrefLang="en" href="https://evalshare.com/en/pricing" />
        <link rel="alternate" hrefLang="zh" href="https://evalshare.com/pricing" />
        <link rel="alternate" hrefLang="x-default" href="https://evalshare.com/en/pricing" />
        
        {/* Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
        <script type="application/ld+json">
          {JSON.stringify(faqStructuredData)}
        </script>
      </Helmet>

      <NavigationEn />
      
      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16 text-center">
          <div>
            <Badge className="mb-4 bg-brand-orange/10 text-brand-orange border-brand-orange/20">
              <Zap className="w-3 h-3 mr-1" />
              Simple, Transparent Pricing
            </Badge>
            <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Choose Your Plan
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              Start free and upgrade when you are ready. All plans include a 7-day money-back guarantee.
            </p>
            
            {/* Billing Toggle */}
            <div className="flex items-center justify-center gap-4 mb-12">
              <span className={`text-sm ${billingCycle === 'monthly' ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Monthly
              </span>
              <button
                onClick={() => setBillingCycle(billingCycle === 'monthly' ? 'yearly' : 'monthly')}
                className="relative w-14 h-8 bg-gray-200 rounded-full transition-colors"
                style={{ backgroundColor: billingCycle === 'yearly' ? '#f97316' : undefined }}
              >
                <span
                  className="absolute top-1 left-1 w-6 h-6 bg-white rounded-full shadow transition-transform"
                  style={{ transform: billingCycle === 'yearly' ? 'translateX(24px)' : undefined }}
                />
              </button>
              <span className={`text-sm ${billingCycle === 'yearly' ? 'text-gray-900 font-medium' : 'text-gray-500'}`}>
                Yearly
              </span>
              <Badge className="bg-green-100 text-green-700 border-green-200">
                Save 28-33%
              </Badge>
            </div>
          </div>

          {/* Pricing Cards */}
          <div className="grid md:grid-cols-3 gap-8 max-w-6xl mx-auto mb-16">
            {plans.map((plan) => (
              <div key={plan.id}>
                <Card className={`relative h-full ${plan.popular ? 'ring-2 ring-brand-orange shadow-xl scale-105' : ''}`}>
                  {plan.popular && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge className="bg-brand-orange text-white px-4 py-1">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}
                  {!plan.popular && plan.badge && (
                    <div className="absolute -top-4 left-1/2 -translate-x-1/2">
                      <Badge variant="secondary" className="px-4 py-1">
                        {plan.badge}
                      </Badge>
                    </div>
                  )}
                  
                  <CardHeader className="text-center pt-8">
                    <h3 className="text-2xl font-bold text-gray-900">{plan.name}</h3>
                    <p className="text-gray-500 mt-2">{plan.description}</p>
                    <div className="mt-6">
                      <span className="text-5xl font-bold text-gray-900">
                        {plan.currency}{billingCycle === 'monthly' ? plan.monthlyPrice : Math.round(plan.yearlyPrice / 12)}
                      </span>
                      <span className="text-gray-500">/mo</span>
                      {billingCycle === 'yearly' && plan.yearlyPrice > 0 && (
                        <div className="text-sm text-green-600 mt-1">
                          ${plan.yearlyPrice}/year (save {plan.yearlyDiscount}%)
                        </div>
                      )}
                    </div>
                  </CardHeader>
                  
                  <CardContent className="space-y-6">
                    <Button
                      asChild
                      className={`w-full ${plan.popular ? 'bg-brand-orange hover:bg-brand-orange/90' : ''}`}
                      variant={plan.popular ? 'default' : 'outline'}
                      size="lg"
                    >
                      <Link to={plan.ctaLink}>
                        {plan.cta}
                        <ArrowRight className="w-4 h-4 ml-2" />
                      </Link>
                    </Button>
                    
                    <div className="space-y-3">
                      <p className="font-medium text-gray-900">Features:</p>
                      {plan.features.map((feature, i) => (
                        <div key={i} className="flex items-start gap-3">
                          <Check className="w-5 h-5 text-green-500 flex-shrink-0 mt-0.5" />
                          <span className="text-sm text-gray-600">{feature}</span>
                        </div>
                      ))}
                      {plan.limitations && (
                        <>
                          <div className="border-t pt-3 mt-3" />
                          {plan.limitations.map((limitation, i) => (
                            <div key={i} className="flex items-start gap-3">
                              <X className="w-5 h-5 text-gray-300 flex-shrink-0 mt-0.5" />
                              <span className="text-sm text-gray-400">{limitation}</span>
                            </div>
                          ))}
                        </>
                      )}
                    </div>
                  </CardContent>
                </Card>
              </div>
            ))}
          </div>

          {/* Trust Badges */}
          <div className="flex flex-wrap items-center justify-center gap-8 text-gray-400">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5" />
              <span className="text-sm">SSL Secure</span>
            </div>
            <div className="flex items-center gap-2">
              <Lock className="w-5 h-5" />
              <span className="text-sm">Stripe Protected</span>
            </div>
            <div className="flex items-center gap-2">
              <Clock className="w-5 h-5" />
              <span className="text-sm">7-Day Money Back</span>
            </div>
            <div className="flex items-center gap-2">
              <CreditCard className="w-5 h-5" />
              <span className="text-sm">Cancel Anytime</span>
            </div>
          </div>
        </section>

        {/* Comparison Table */}
        <section className="bg-gray-50 py-20">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Compare Plans</h2>
              <p className="text-gray-600">See exactly what you get with each plan</p>
            </div>
            
            <Card>
              <CardContent className="p-0 overflow-x-auto">
                <table className="w-full">
                  <thead className="bg-gray-100 border-b">
                    <tr>
                      <th className="text-left px-6 py-4 font-semibold text-gray-900">Feature</th>
                      <th className="text-center px-6 py-4 font-semibold text-gray-900">Free</th>
                      <th className="text-center px-6 py-4 font-semibold text-brand-orange">Pro</th>
                      <th className="text-center px-6 py-4 font-semibold text-gray-900">Career</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y">
                    {comparisonFeatures.map((feature, index) => (
                      <tr key={index} className={index % 2 === 0 ? 'bg-white' : 'bg-gray-50/50'}>
                        <td className="px-6 py-4 text-gray-900">{feature.name}</td>
                        <td className="px-6 py-4 text-center">
                          {feature.free === true ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : feature.free === false ? (
                            <X className="w-5 h-5 text-gray-300 mx-auto" />
                          ) : (
                            <span className="text-gray-600">{feature.free}</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center bg-brand-orange/5">
                          {feature.pro === true ? (
                            <Check className="w-5 h-5 text-brand-orange mx-auto" />
                          ) : feature.pro === false ? (
                            <X className="w-5 h-5 text-gray-300 mx-auto" />
                          ) : (
                            <span className="text-brand-orange font-medium">{feature.pro}</span>
                          )}
                        </td>
                        <td className="px-6 py-4 text-center">
                          {feature.career === true ? (
                            <Check className="w-5 h-5 text-green-500 mx-auto" />
                          ) : feature.career === false ? (
                            <X className="w-5 h-5 text-gray-300 mx-auto" />
                          ) : (
                            <span className="text-gray-900 font-medium">{feature.career}</span>
                          )}
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Testimonials */}
        <section className="py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <Badge className="mb-4 bg-green-100 text-green-700 border-green-200">
                <Users className="w-3 h-3 mr-1" />
                Trusted by 10,000+ job seekers
              </Badge>
              <h2 className="text-3xl font-bold text-gray-900 mb-4">What Our Users Say</h2>
              <div className="flex items-center justify-center gap-1 text-amber-400">
                {[...Array(5)].map((_, i) => (
                  <Star key={i} className="w-5 h-5 fill-current" />
                ))}
                <span className="text-gray-600 ml-2 text-sm">4.9/5 from 1,200+ reviews</span>
              </div>
            </div>
            
            <div className="grid md:grid-cols-3 gap-8">
              {testimonials.map((testimonial, index) => (
                <div key={index}>
                  <Card className="h-full">
                    <CardContent className="pt-6">
                      <div className="flex gap-1 text-amber-400 mb-4">
                        {[...Array(testimonial.rating)].map((_, i) => (
                          <Star key={i} className="w-4 h-4 fill-current" />
                        ))}
                      </div>
                      <p className="text-gray-700 mb-6">"{testimonial.content}"</p>
                      <div className="flex items-center gap-3">
                        <div className="w-10 h-10 rounded-full bg-brand-orange/10 flex items-center justify-center text-brand-orange font-semibold">
                          {testimonial.name[0]}
                        </div>
                        <div>
                          <p className="font-medium text-gray-900">{testimonial.name}</p>
                          <p className="text-sm text-gray-500">
                            {testimonial.role} at {testimonial.company}
                          </p>
                        </div>
                      </div>
                    </CardContent>
                    </Card>
                  </div>
              ))}
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="bg-gray-50 py-20">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <HelpCircle className="w-12 h-12 text-brand-orange mx-auto mb-4" />
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Frequently Asked Questions</h2>
              <p className="text-gray-600">Everything you need to know about our pricing and plans</p>
            </div>
            
            <Accordion type="single" collapsible className="space-y-4">
              {faqs.map((faq, index) => (
                <AccordionItem key={index} value={`item-${index}`} className="bg-white rounded-lg border px-6">
                  <AccordionTrigger className="text-left font-medium text-gray-900 hover:no-underline">
                    {faq.question}
                  </AccordionTrigger>
                  <AccordionContent className="text-gray-600 pb-4">
                    {faq.answer}
                  </AccordionContent>
                </AccordionItem>
              ))}
            </Accordion>
          </div>
        </section>

        {/* CTA Section */}
        <section className="py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <Card className="bg-gradient-to-br from-brand-orange via-orange-500 to-amber-500 text-white border-0">
              <CardContent className="py-16">
                <BadgeCheck className="w-16 h-16 mx-auto mb-6 text-white/90" />
                <h2 className="text-3xl md:text-4xl font-bold mb-4">
                  Ready to Land Your Dream Job?
                </h2>
                <p className="text-xl text-white/90 mb-8 max-w-2xl mx-auto">
                  Join 10,000+ job seekers who have optimized their resumes with EvalShare. 
                  Start free, upgrade when you are ready.
                </p>
                <div className="flex flex-col sm:flex-row gap-4 justify-center">
                  <Button asChild size="lg" className="bg-white text-brand-orange hover:bg-gray-100 font-semibold px-8">
                    <Link to="/en/register">
                      Get Started Free
                      <ArrowRight className="w-5 h-5 ml-2" />
                    </Link>
                  </Button>
                  <Button asChild size="lg" variant="outline" className="border-2 border-white text-white hover:bg-white/10 font-semibold px-8">
                    <Link to="/en/ats-checker">
                      Try ATS Check Free
                    </Link>
                  </Button>
                </div>
                <p className="mt-6 text-sm text-white/80">
                  No credit card required. 7-day money-back guarantee.
                </p>
              </CardContent>
            </Card>
          </div>
        </section>

        {/* Trust Signals */}
        <section className="py-12 border-t">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-center">
              <div>
                <TrendingUp className="w-8 h-8 text-brand-orange mx-auto mb-3" />
                <p className="font-semibold text-gray-900">98% Success Rate</p>
                <p className="text-sm text-gray-500">ATS Compatibility</p>
              </div>
              <div>
                <FileText className="w-8 h-8 text-brand-orange mx-auto mb-3" />
                <p className="font-semibold text-gray-900">50K+ Resumes</p>
                <p className="text-sm text-gray-500">Optimized & Counting</p>
              </div>
              <div>
                <MessageSquare className="w-8 h-8 text-brand-orange mx-auto mb-3" />
                <p className="font-semibold text-gray-900">24/7 Support</p>
                <p className="text-sm text-gray-500">Always Here to Help</p>
              </div>
              <div>
                <BarChart3 className="w-8 h-8 text-brand-orange mx-auto mb-3" />
                <p className="font-semibold text-gray-900">3x More Interviews</p>
                <p className="text-sm text-gray-500">Average User Result</p>
              </div>
            </div>
          </div>
        </section>
      </main>
      
      <FooterEn />
    </div>
  );
}
