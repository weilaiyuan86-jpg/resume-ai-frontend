import { Tag, Target, ArrowRight } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const keywordGroups = [
  {
    title: 'Core programming languages',
    items: ['Python', 'Java', 'JavaScript', 'TypeScript', 'Go', 'C++'],
  },
  {
    title: 'Backend frameworks',
    items: ['Node.js', 'Spring Boot', 'Django', 'FastAPI', 'Express', 'Ruby on Rails'],
  },
  {
    title: 'Frontend frameworks',
    items: ['React', 'Next.js', 'Vue.js', 'Angular', 'Tailwind CSS'],
  },
  {
    title: 'Data and analytics',
    items: ['SQL', 'PostgreSQL', 'Snowflake', 'Pandas', 'NumPy', 'dbt'],
  },
  {
    title: 'Cloud and DevOps',
    items: ['AWS', 'GCP', 'Azure', 'Docker', 'Kubernetes', 'CI/CD', 'Terraform'],
  },
  {
    title: 'Product and business skills',
    items: ['A/B testing', 'Experiment design', 'Stakeholder management', 'Roadmapping'],
  },
];

export default function ResourcesTechKeywordsEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Top Keywords for Tech Resumes | EvalShare</title>
        <meta
          name="description"
          content="A curated list of high-signal keywords for US tech resumes. Use them to describe real experience so your resume is both ATS-friendly and compelling to hiring managers."
        />
        <meta
          name="keywords"
          content="tech resume keywords, software engineer resume, data resume, ATS keywords"
        />
        <link
          rel="canonical"
          href="https://www.evalshare.com/en/resources/tech-keywords"
        />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        <section className="bg-gradient-to-br from-indigo-50 to-sky-50 py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-indigo-100 text-indigo-700 text-xs font-semibold mb-6">
              <Target className="w-4 h-4" />
              <span>Keyword Playbook</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Top Keywords for Tech Resumes
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl">
              Use this list to describe real projects and impact. The goal is not to stuff buzzwords,
              but to speak the language of US hiring managers and ATS systems.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-5xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
              <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-4">
                How to use these keywords
              </h2>
              <p className="text-slate-600 text-sm md:text-base mb-4">
                Start from your actual experience, then choose the most accurate keywords below to
                describe tools, methods, and impact. Strong US-style bullets usually combine:
              </p>
              <ul className="list-disc list-inside text-sm text-slate-600 space-y-1">
                <li>a clear action verb</li>
                <li>the technology or method you used</li>
                <li>a concrete result or business metric</li>
              </ul>
            </div>

            <div className="grid md:grid-cols-2 gap-6">
              {keywordGroups.map((group) => (
                <div
                  key={group.title}
                  className="bg-white rounded-2xl border border-slate-100 p-6 shadow-xs"
                >
                  <h3 className="text-sm font-semibold text-slate-900 mb-3">
                    {group.title}
                  </h3>
                  <div className="flex flex-wrap gap-2">
                    {group.items.map((item) => (
                      <span
                        key={item}
                        className="inline-flex items-center gap-1 px-3 py-1 rounded-full bg-slate-50 text-slate-700 border border-slate-200 text-xs"
                      >
                        <Tag className="w-3 h-3 text-slate-400" />
                        {item}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="text-xl md:text-2xl font-semibold mb-2">
                  Check if your resume uses the right keywords
                </h2>
                <p className="text-sm md:text-base text-slate-200 max-w-xl">
                  Upload your resume and a target job description. EvalShare will highlight keyword
                  gaps and suggest stronger, US-style bullet points.
                </p>
              </div>
              <div className="flex flex-col sm:flex-row gap-3 w-full md:w-auto">
                <Link
                  to="/en/ats-checker"
                  className="inline-flex items-center justify-center gap-2 bg-white text-slate-900 px-5 py-3 rounded-xl text-sm font-semibold shadow-sm hover:bg-slate-50 transition-colors"
                >
                  Run free ATS check
                  <ArrowRight className="w-4 h-4" />
                </Link>
                <Link
                  to="/en/ai-interview"
                  className="inline-flex items-center justify-center gap-2 border border-slate-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-white/5 transition-colors"
                >
                  Practice interview answers
                </Link>
              </div>
            </div>
          </div>
        </section>
      </main>

      <FooterEn />
    </div>
  );
}

