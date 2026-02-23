import { Sparkles, Target, Award, Globe, Zap } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';

const stats = [
  { value: '3,000+', label: 'Resumes Analyzed' },
  { value: '50K+', label: 'Successful Jobs' },
  { value: '98%', label: 'ATS Pass Rate' },
  { value: '4.9', label: 'User Rating' },
];

const values = [
  {
    icon: Target,
    title: 'Precision Matching',
    description: 'Deep analysis of job requirements using AI technology to precisely match keywords and make your resume stand out.',
  },
  {
    icon: Zap,
    title: 'Efficiency & Convenience',
    description: 'One-stop solution from resume creation to application tracking, saving your valuable time throughout the job search process.',
  },
  {
    icon: Globe,
    title: 'Global Perspective',
    description: 'Deep understanding of US and global workplace culture, providing international-standard career solutions.',
  },
  {
    icon: Award,
    title: 'Professional Quality',
    description: 'Crafted by senior HR professionals and technical experts to ensure every resume meets professional standards.',
  },
];

export default function AboutEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>About Us - EvalShare | AI Resume Assessment Platform</title>
        <meta name="description" content="Learn about EvalShare, an AI-powered resume assessment platform founded in 2020. We help global job seekers improve their success rates with intelligent optimization." />
        <meta name="keywords" content="about EvalShare, resume platform, AI resume, career tools" />
        <link rel="canonical" href="https://www.evalshare.com/en/about" />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Sparkles className="w-4 h-4" />
              <span>About Us</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Elite Resume Platform for
              <br />
              <span className="text-brand-orange">Global Job Seekers</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto">
              Founded in 2020, EvalShare is an AI-powered resume assessment platform.
              We use data and models to diagnose resume-job matching issues and provide intelligent optimization suggestions to help global job seekers improve their success rates.
            </p>
          </div>
        </div>

        {/* Stats Section */}
        <div className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8 text-gray-900">
              {stats.map((stat, index) => (
                <div key={index} className="text-center">
                  <p className="text-4xl md:text-5xl font-bold text-brand-orange mb-2">
                    {stat.value}
                  </p>
                  <p className="text-gray-600">{stat.label}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Values Section */}
        <div className="py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Our Values</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We are committed to providing the highest quality service to every job seeker.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-8">
              {values.map((value, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                    <value.icon className="w-6 h-6 text-brand-orange" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{value.title}</h3>
                  <p className="text-gray-600 text-sm leading-relaxed">{value.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16 bg-gradient-to-r from-brand-orange to-orange-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Ready to Create Your Professional Resume?
            </h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              Join over 3,000 job seekers who have successfully landed their dream jobs.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center">
              <a
                href="/en/ats-checker"
                className="inline-flex items-center justify-center gap-2 bg-white text-brand-orange px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-white/90 transition-all"
              >
                Check My Resume Free
              </a>
              <a
                href="/en/pricing"
                className="inline-flex items-center justify-center gap-2 border-2 border-white text-white px-8 py-4 rounded-xl font-semibold text-lg hover:bg-white/10 transition-all"
              >
                View Pricing
              </a>
            </div>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
