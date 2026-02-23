import { useState } from 'react';
import {
  Briefcase, MapPin, DollarSign, Users, Zap,
  Heart, Coffee, Laptop, GraduationCap, PartyPopper,
  Search, ArrowRight, Star, Globe
} from 'lucide-react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Badge } from '@/components/ui/badge';

interface JobOpening {
  id: string;
  title: string;
  department: string;
  location: string;
  type: string;
  salary: string;
  description: string;
  requirements: string[];
  benefits: string[];
}

const jobOpenings: JobOpening[] = [
  {
    id: '1',
    title: 'Senior Full Stack Engineer',
    department: 'Engineering',
    location: 'San Francisco, CA / Remote',
    type: 'Full-time',
    salary: '$150k - $200k',
    description: 'Join our engineering team to build the future of AI-powered career tools. You will work on challenging problems at scale.',
    requirements: [
      '5+ years of experience in full-stack development',
      'Strong proficiency in React, TypeScript, and Node.js',
      'Experience with cloud platforms (AWS/GCP)',
      'Passion for building user-centric products',
    ],
    benefits: ['Equity', 'Health insurance', 'Unlimited PTO'],
  },
  {
    id: '2',
    title: 'Product Manager',
    department: 'Product',
    location: 'New York, NY / Remote',
    type: 'Full-time',
    salary: '$130k - $170k',
    description: 'Lead product strategy and execution for our core resume builder and AI interview products.',
    requirements: [
      '3+ years of product management experience',
      'Experience in B2C or SaaS products',
      'Strong analytical and communication skills',
      'Background in HR tech is a plus',
    ],
    benefits: ['Equity', 'Health insurance', 'Learning budget'],
  },
  {
    id: '3',
    title: 'AI/ML Engineer',
    department: 'Engineering',
    location: 'San Francisco, CA',
    type: 'Full-time',
    salary: '$160k - $220k',
    description: 'Build and deploy ML models for resume parsing, job matching, and interview coaching.',
    requirements: [
      'MS/PhD in CS, ML, or related field',
      'Experience with NLP and LLMs',
      'Proficiency in Python and ML frameworks',
      'Publications in top-tier conferences',
    ],
    benefits: ['Equity', 'Research budget', 'Conference travel'],
  },
  {
    id: '4',
    title: 'UX Designer',
    department: 'Design',
    location: 'Remote',
    type: 'Full-time',
    salary: '$100k - $140k',
    description: 'Create beautiful, intuitive user experiences that help millions of job seekers succeed.',
    requirements: [
      '3+ years of UX/UI design experience',
      'Strong portfolio demonstrating user-centered design',
      'Proficiency in Figma and design systems',
      'Experience with user research',
    ],
    benefits: ['Equity', 'Design tools budget', 'Flexible hours'],
  },
  {
    id: '5',
    title: 'Customer Success Manager',
    department: 'Customer Success',
    location: 'Austin, TX / Remote',
    type: 'Full-time',
    salary: '$80k - $110k',
    description: 'Help our users achieve their career goals through exceptional support and guidance.',
    requirements: [
      '2+ years in customer success or support',
      'Excellent communication skills',
      'Empathy and problem-solving abilities',
      'Experience with CRM tools',
    ],
    benefits: ['Equity', 'Health insurance', 'Career growth'],
  },
  {
    id: '6',
    title: 'Content Marketing Manager',
    department: 'Marketing',
    location: 'Remote',
    type: 'Full-time',
    salary: '$90k - $120k',
    description: 'Create compelling content that educates and inspires job seekers worldwide.',
    requirements: [
      '3+ years of content marketing experience',
      'Excellent writing and editing skills',
      'SEO knowledge and experience',
      'Understanding of the job market',
    ],
    benefits: ['Equity', 'Learning budget', 'Flexible schedule'],
  },
];

const benefits = [
  {
    icon: Heart,
    title: 'Health & Wellness',
    description: 'Comprehensive health, dental, and vision insurance for you and your family.',
  },
  {
    icon: DollarSign,
    title: 'Competitive Pay',
    description: 'Salary benchmarking against top tech companies, plus equity for all employees.',
  },
  {
    icon: Laptop,
    title: 'Remote First',
    description: 'Work from anywhere in the US. We believe in flexibility and trust.',
  },
  {
    icon: GraduationCap,
    title: 'Learning Budget',
    description: '$2,000 annual budget for courses, conferences, and professional development.',
  },
  {
    icon: Coffee,
    title: 'Unlimited PTO',
    description: 'Take the time you need to recharge. We value work-life balance.',
  },
  {
    icon: PartyPopper,
    title: 'Team Events',
    description: 'Regular team offsites, happy hours, and fun activities to build culture.',
  },
  {
    icon: Globe,
    title: 'Diverse Culture',
    description: 'We celebrate diversity and create an inclusive environment for all.',
  },
  {
    icon: Zap,
    title: 'Cutting-edge Tech',
    description: 'Work with the latest technologies and make real impact.',
  },
];

export default function CareersEn() {
  const [searchTerm, setSearchTerm] = useState('');
  const [selectedDepartment, setSelectedDepartment] = useState('all');

  const filteredJobs = jobOpenings.filter((job) => {
    const matchesSearch = job.title.toLowerCase().includes(searchTerm.toLowerCase());
    const matchesDepartment = selectedDepartment === 'all' || job.department === selectedDepartment;
    return matchesSearch && matchesDepartment;
  });

  const departments = ['all', ...new Set(jobOpenings.map((job) => job.department))];

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Careers at EvalShare | Join Our Mission to Help Job Seekers Succeed</title>
        <meta name="description" content="Join EvalShare and help millions of job seekers land their dream jobs. We're hiring engineers, designers, product managers, and more. Remote-first culture with competitive pay and equity." />
        <meta name="keywords" content="EvalShare careers, jobs at EvalShare, hiring, remote jobs, tech jobs, AI careers" />
        <link rel="canonical" href="https://www.evalshare.com/en/careers" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/careers" />
        <meta property="og:title" content="Careers at EvalShare | Join Our Mission" />
        <meta property="og:description" content="Help millions of job seekers land their dream jobs. We're hiring! Remote-first with competitive pay and equity." />
        <meta property="og:image" content="https://www.evalshare.com/og-image-careers-en.jpg" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Careers at EvalShare | Join Our Mission" />
        <meta name="twitter:description" content="Help millions of job seekers succeed. We're hiring!" />
        
        {/* JobPosting Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'JobPosting',
            title: 'Multiple Positions at EvalShare',
            description: 'Join our team building AI-powered career tools. Positions available in Engineering, Product, Design, and Customer Success.',
            hiringOrganization: {
              '@type': 'Organization',
              name: 'EvalShare',
              sameAs: 'https://www.evalshare.com',
              logo: 'https://www.evalshare.com/logo.png'
            },
            jobLocation: {
              '@type': 'Place',
              address: {
                '@type': 'PostalAddress',
                addressLocality: 'San Francisco',
                addressRegion: 'CA',
                addressCountry: 'US'
              }
            },
            employmentType: ['FULL_TIME', 'REMOTE'],
            datePosted: '2026-01-01'
          })}
        </script>
      </Helmet>
      
      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-20">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Briefcase className="w-4 h-4" />
              <span>Careers</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Join Our Mission to Help
              <br />
              <span className="text-brand-orange">Millions Succeed</span>
            </h1>
            <p className="text-xl text-gray-600 max-w-2xl mx-auto mb-8">
              We're building the future of AI-powered career tools. Join our team and make a real impact on millions of job seekers worldwide.
            </p>
          </div>
        </div>

        {/* Benefits Section */}
        <div className="py-16 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Benefits & Perks</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                We take care of our team so they can take care of our users.
              </p>
            </div>
            <div className="grid md:grid-cols-2 lg:grid-cols-4 gap-6">
              {benefits.map((benefit, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm border hover:shadow-md transition-shadow"
                >
                  <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center mb-4">
                    <benefit.icon className="w-6 h-6 text-brand-orange" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-2">{benefit.title}</h3>
                  <p className="text-gray-600 text-sm">{benefit.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Job Openings Section */}
        <div className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">Open Positions</h2>
              <p className="text-lg text-gray-600 max-w-2xl mx-auto">
                Find your perfect role and start making an impact.
              </p>
            </div>

            {/* Filters */}
            <div className="flex flex-col md:flex-row gap-4 mb-8">
              <div className="flex-1">
                <div className="relative">
                  <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-gray-400" />
                  <Input
                    placeholder="Search jobs..."
                    value={searchTerm}
                    onChange={(e) => setSearchTerm(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </div>
              <div className="flex gap-2 flex-wrap">
                {departments.map((dept) => (
                  <Button
                    key={dept}
                    variant={selectedDepartment === dept ? 'default' : 'outline'}
                    onClick={() => setSelectedDepartment(dept)}
                    className={selectedDepartment === dept ? 'bg-brand-orange' : ''}
                  >
                    {dept === 'all' ? 'All Departments' : dept}
                  </Button>
                ))}
              </div>
            </div>

            {/* Job List */}
            <div className="space-y-4">
              {filteredJobs.map((job) => (
                <div
                  key={job.id}
                  className="bg-white rounded-xl border p-6 hover:shadow-md transition-shadow"
                >
                  <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
                    <div className="flex-1">
                      <div className="flex items-center gap-2 mb-2">
                        <h3 className="font-semibold text-lg text-gray-900">{job.title}</h3>
                        <Badge variant="secondary">{job.department}</Badge>
                      </div>
                      <div className="flex flex-wrap gap-4 text-sm text-gray-600 mb-2">
                        <span className="flex items-center gap-1">
                          <MapPin className="w-4 h-4" />
                          {job.location}
                        </span>
                        <span className="flex items-center gap-1">
                          <DollarSign className="w-4 h-4" />
                          {job.salary}
                        </span>
                        <span className="flex items-center gap-1">
                          <Users className="w-4 h-4" />
                          {job.type}
                        </span>
                      </div>
                      <p className="text-gray-600 text-sm mb-4">{job.description}</p>
                      <div className="space-y-2">
                        <h4 className="font-medium text-gray-900 text-sm">Requirements:</h4>
                        <ul className="space-y-1">
                          {job.requirements.map((req, index) => (
                            <li key={index} className="flex items-start gap-2 text-sm text-gray-600">
                              <Star className="w-4 h-4 text-brand-orange mt-0.5 shrink-0" />
                              <span>{req}</span>
                            </li>
                          ))}
                        </ul>
                      </div>
                    </div>
                    <div className="flex flex-col gap-2">
                      <Button className="bg-brand-orange hover:bg-brand-orange/90 gap-2">
                        Apply Now
                        <ArrowRight className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>

            {filteredJobs.length === 0 && (
              <div className="text-center py-12">
                <p className="text-gray-600 text-lg">No positions found matching your criteria.</p>
              </div>
            )}
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-16 bg-gradient-to-r from-brand-orange to-orange-600">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold text-white mb-6">
              Don't See the Right Role?
            </h2>
            <p className="text-lg text-white/90 mb-8 max-w-2xl mx-auto">
              We're always looking for talented people. Send us your resume and we'll keep you in mind for future opportunities.
            </p>
            <Link
              to="/en/contact"
              className="inline-flex items-center justify-center gap-2 bg-white text-brand-orange px-8 py-4 rounded-xl font-semibold text-lg shadow-lg hover:bg-white/90 transition-all"
            >
              Get in Touch
              <ArrowRight className="w-5 h-5" />
            </Link>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
