import { CheckCircle, ClipboardList, ArrowRight } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { Link } from 'react-router-dom';

const checklistItems = [
  {
    title: 'Match the job description',
    description:
      'Scan the posting and make sure your title, skills, and keywords reflect the target role.',
  },
  {
    title: 'Use a clean, ATS-safe layout',
    description:
      'Stick to a simple one-column layout with clear section headings and standard fonts.',
  },
  {
    title: 'Lead with impact, not tasks',
    description:
      'Start bullets with strong verbs and quantify outcomes, focusing on business impact.',
  },
  {
    title: 'Prioritize US-friendly content',
    description:
      'Emphasize impact, ownership, and metrics; avoid long lists of responsibilities without results.',
  },
  {
    title: 'Remove personal details',
    description:
      'Do not include photo, age, marital status, or other information US employers do not expect.',
  },
  {
    title: 'Check grammar and tone',
    description:
      'Read your resume out loud or use tools to ensure the language sounds natural and confident.',
  },
];

export default function ResourcesChecklistEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Pre-Submission Resume Checklist | EvalShare</title>
        <meta
          name="description"
          content="A practical, US-style resume checklist to review before you submit. Make sure your resume is ATS-friendly, impact-driven, and tailored to the job."
        />
        <meta
          name="keywords"
          content="resume checklist, ATS checklist, US resume review, job application tips"
        />
        <link rel="canonical" href="https://www.evalshare.com/en/resources/checklist" />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        <section className="bg-gradient-to-br from-slate-50 to-orange-50/50 py-12 md:py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-orange-100 text-orange-700 text-xs font-semibold mb-6">
              <ClipboardList className="w-4 h-4" />
              <span>Free Resource</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-slate-900 mb-4">
              Pre-Submission Resume Checklist
            </h1>
            <p className="text-lg text-slate-600 max-w-2xl">
              A short, practical checklist tailored for the US market. Use this before you click
              submit so you do not lose interviews because of avoidable resume issues.
            </p>
          </div>
        </section>

        <section className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
            <div className="bg-white rounded-2xl shadow-sm border border-slate-100 p-6 md:p-8">
              <h2 className="text-xl md:text-2xl font-semibold text-slate-900 mb-4">
                Core checklist before sending your resume
              </h2>
              <p className="text-slate-600 mb-6">
                Go through each item and make sure you can honestly answer yes. Recruiters and ATS
                systems make decisions in seconds, so small improvements here have an outsized
                impact.
              </p>
              <div className="space-y-4">
                {checklistItems.map((item) => (
                  <div key={item.title} className="flex gap-3 items-start">
                    <div className="mt-1">
                      <CheckCircle className="w-5 h-5 text-emerald-500" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-slate-900 mb-1">{item.title}</h3>
                      <p className="text-sm text-slate-600 leading-relaxed">{item.description}</p>
                    </div>
                  </div>
                ))}
              </div>
            </div>

            <div className="bg-slate-900 rounded-2xl p-6 md:p-8 text-white flex flex-col md:flex-row items-start md:items-center justify-between gap-6">
              <div>
                <h2 className="text-xl md:text-2xl font-semibold mb-2">
                  Want an automated checklist instead?
                </h2>
                <p className="text-sm md:text-base text-slate-200 max-w-xl">
                  Upload your resume to run a full ATS-style scan. Get a structured checklist with
                  scores for formatting, keywords, and role fit.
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
                  to="/en/templates"
                  className="inline-flex items-center justify-center gap-2 border border-slate-600 text-white px-5 py-3 rounded-xl text-sm font-semibold hover:bg-white/5 transition-colors"
                >
                  Browse resume templates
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

