import { Link } from 'react-router-dom';
import { Handshake, Building2, GraduationCap, Briefcase, Users, ArrowRight, CheckCircle2 } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { Badge } from '@/components/ui/badge';

const partnerTypes = [
  {
    icon: Building2,
    title: 'Enterprise Partners',
    description: 'Provide professional resume optimization and career development services for employees.',
    benefits: [
      'Improve employee career success rate',
      'Reduce recruitment costs',
      'Enhance employer brand',
      'Data-driven insights',
    ],
  },
  {
    icon: GraduationCap,
    title: 'Educational Institutions',
    description: 'Help students successfully enter the workforce and improve career competitiveness.',
    benefits: [
      'Increase graduate employment rate',
      'Strengthen alumni network',
      'Career guidance tools',
      'Industry data analysis',
    ],
  },
  {
    icon: Briefcase,
    title: 'Recruitment Platforms',
    description: 'Integrate resume optimization features to enhance user experience.',
    benefits: [
      'Increase user engagement',
      'Differentiated competitive advantage',
      'Easy API integration',
      'Co-marketing opportunities',
    ],
  },
  {
    icon: Users,
    title: 'Career Coaches',
    description: 'Provide clients with assessment-first, then intelligent optimization resume services.',
    benefits: [
      'Improve work efficiency',
      'Expand client base',
      'Professional analysis reports',
      'White-label solutions',
    ],
  },
];

const successStories = [
  {
    company: 'Tech University',
    type: 'Educational Institution',
    quote: 'EvalShare helped us increase our graduate employment rate by 35%. Students reported significant improvement in resume quality.',
    metric: '+35%',
    metricLabel: 'Employment Rate Increase',
  },
  {
    company: 'Global HR Solutions',
    type: 'Recruitment Platform',
    quote: 'After integrating EvalShare, user engagement increased by 50% and resume submission conversion rate doubled.',
    metric: '2x',
    metricLabel: 'Conversion Rate Increase',
  },
  {
    company: 'Fortune 500 Company',
    type: 'Enterprise Client',
    quote: 'After providing EvalShare services to employees, internal transfer success rate significantly improved and employee satisfaction reached new highs.',
    metric: '+60%',
    metricLabel: 'Transfer Success Rate',
  },
];

export default function PartnersEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>EvalShare Partnership Program | Enterprise & Education Partners</title>
        <meta name="description" content="Partner with EvalShare to provide AI-powered resume optimization for your employees, students, or users. Enterprise, education, and recruitment platform partnerships available." />
        <meta name="keywords" content="EvalShare partners, partnership program, enterprise partnership, education partnership, recruitment platform integration, career services partnership" />
        <link rel="canonical" href="https://www.evalshare.com/en/partners" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/partners" />
        <meta property="og:title" content="EvalShare Partnership Program | Enterprise & Education" />
        <meta property="og:description" content="Partner with us to provide AI-powered resume optimization for your employees, students, or users." />
        <meta property="og:image" content="https://www.evalshare.com/og-image-partners-en.jpg" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="EvalShare Partnership Program" />
        <meta name="twitter:description" content="Partner with us to help more job seekers succeed." />
        
        {/* Organization Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'Organization',
            name: 'EvalShare Partnership Program',
            description: 'Partner with EvalShare to provide AI-powered resume optimization services.',
            url: 'https://www.evalshare.com/en/partners',
            partnerTypes: [
              'Enterprise Partners',
              'Educational Institutions',
              'Recruitment Platforms',
              'Career Coaches'
            ]
          })}
        </script>
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-20">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Handshake className="w-4 h-4" />
              <span>Partnership Program</span>
            </div>
            <h1 className="text-4xl sm:text-5xl lg:text-6xl font-bold text-gray-900 mb-6">
              Become a Partner
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto mb-8">
              Join hands with EvalShare to help more people achieve their career dreams.
            </p>
            <div className="flex flex-wrap justify-center gap-4">
              <Link
                to="/en/contact"
                className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white px-6 py-3 rounded-lg font-medium transition-all"
              >
                Apply for Partnership
                <ArrowRight className="w-4 h-4" />
              </Link>
            </div>
          </div>
        </div>

        {/* Partner Types */}
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-2xl font-bold text-center mb-4">Partnership Types</h2>
          <p className="text-gray-600 text-center max-w-2xl mx-auto mb-12">
            Whether you're an enterprise, educational institution, or recruitment platform, we have partnership solutions for you.
          </p>
          <div className="grid md:grid-cols-2 gap-6">
            {partnerTypes.map((type) => (
              <div
                key={type.title}
                className="bg-white rounded-xl border p-6 hover:shadow-lg transition-shadow"
              >
                <div className="w-12 h-12 rounded-lg bg-brand-orange/10 flex items-center justify-center mb-4">
                  <type.icon className="w-6 h-6 text-brand-orange" />
                </div>
                <h3 className="font-semibold text-lg mb-2">{type.title}</h3>
                <p className="text-gray-600 text-sm mb-4">{type.description}</p>
                <ul className="space-y-2">
                  {type.benefits.map((benefit) => (
                    <li key={benefit} className="flex items-center gap-2 text-sm">
                      <CheckCircle2 className="w-4 h-4 text-green-500" />
                      {benefit}
                    </li>
                  ))}
                </ul>
              </div>
            ))}
          </div>
        </div>

        {/* Success Stories */}
        <div className="bg-gray-50 py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center mb-12">Success Stories</h2>
            <div className="grid md:grid-cols-3 gap-6">
              {successStories.map((story) => (
                <div
                  key={story.company}
                  className="bg-white rounded-xl p-6 border"
                >
                  <div className="flex items-center justify-between mb-4">
                    <div>
                      <h3 className="font-semibold">{story.company}</h3>
                      <Badge variant="secondary" className="mt-1">{story.type}</Badge>
                    </div>
                    <div className="text-right">
                      <p className="text-2xl font-bold text-brand-orange">{story.metric}</p>
                      <p className="text-xs text-gray-500">{story.metricLabel}</p>
                    </div>
                  </div>
                  <p className="text-sm text-gray-600 italic">"{story.quote}"</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-gray-900 mb-6">
              Ready to Partner?
            </h2>
            <p className="text-lg text-gray-600 mb-8 max-w-2xl mx-auto">
              Let's discuss how we can work together to help more job seekers succeed.
            </p>
            <Link
              to="/en/contact"
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white px-8 py-4 rounded-xl font-semibold text-lg shadow-lg transition-all"
            >
              Contact Us
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
