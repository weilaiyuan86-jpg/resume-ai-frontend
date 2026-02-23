import { useEffect, useMemo, useState } from 'react';
import { Link } from 'react-router-dom';
import { Helmet } from 'react-helmet-async';
import { Briefcase, Building2, CheckCircle2, Clock, Filter, Plus } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from '@/components/ui/select';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';

type JobStatus = 'saved' | 'applied' | 'screening' | 'interview' | 'offer' | 'rejected';

type JobItem = {
  id: string;
  company: string;
  title: string;
  location: string;
  link?: string;
  status: JobStatus;
  appliedAt?: string;
  nextStep?: string;
  notes?: string;
};

const STORAGE_KEY_JOBS = 'jobTrackerEnJobs';

const statusLabels: Record<JobStatus, string> = {
  saved: 'Saved',
  applied: 'Applied',
  screening: 'Screening',
  interview: 'Interview',
  offer: 'Offer',
  rejected: 'Rejected',
};

const statusOrder: JobStatus[] = ['saved', 'applied', 'screening', 'interview', 'offer', 'rejected'];

const statusColors: Record<JobStatus, string> = {
  saved: 'bg-slate-100 text-slate-700',
  applied: 'bg-blue-50 text-blue-700',
  screening: 'bg-amber-50 text-amber-700',
  interview: 'bg-purple-50 text-purple-700',
  offer: 'bg-emerald-50 text-emerald-700',
  rejected: 'bg-rose-50 text-rose-700',
};

const defaultJobs: JobItem[] = [
  {
    id: 'demo-1',
    company: 'Google',
    title: 'Senior Software Engineer',
    location: 'Mountain View, CA',
    link: 'https://careers.google.com/jobs/results',
    status: 'interview',
    appliedAt: '2026-02-01',
    nextStep: 'Onsite loop expected next week',
    notes: 'Passed phone screen, prepare system design stories.',
  },
  {
    id: 'demo-2',
    company: 'Amazon',
    title: 'SDE II',
    location: 'Seattle, WA',
    link: 'https://www.amazon.jobs',
    status: 'screening',
    appliedAt: '2026-01-25',
    nextStep: 'Waiting for HR to schedule OA / phone screen',
    notes: 'Role matches backend experience; customize STAR stories for leadership principles.',
  },
  {
    id: 'demo-3',
    company: 'Meta',
    title: 'Software Engineer',
    location: 'Menlo Park, CA',
    status: 'saved',
    notes: 'Target team: Infra / Developer Productivity.',
  },
];

const loadJobs = (): JobItem[] => {
  if (typeof window === 'undefined') return defaultJobs;
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_JOBS);
    if (!raw) return defaultJobs;
    const parsed = JSON.parse(raw) as JobItem[];
    if (!Array.isArray(parsed) || parsed.length === 0) {
      return defaultJobs;
    }
    return parsed;
  } catch {
    return defaultJobs;
  }
};

export default function JobTrackerEn() {
  const { config } = useSiteConfig();
  const trackerConfig = config.pages?.jobTools;

  const [jobs, setJobs] = useState<JobItem[]>(() => loadJobs());
  const [filterStatus, setFilterStatus] = useState<JobStatus | 'all'>('all');
  const [search, setSearch] = useState('');

  const [company, setCompany] = useState('');
  const [title, setTitle] = useState('');
  const [location, setLocation] = useState('');
  const [link, setLink] = useState('');
  const [status, setStatus] = useState<JobStatus>('saved');
  const [nextStep, setNextStep] = useState('');
  const [notes, setNotes] = useState('');

  useEffect(() => {
    if (typeof window === 'undefined') return;
    window.localStorage.setItem(STORAGE_KEY_JOBS, JSON.stringify(jobs));
  }, [jobs]);

  const visibleJobs = useMemo(() => {
    return jobs.filter((job) => {
      if (filterStatus !== 'all' && job.status !== filterStatus) {
        return false;
      }
      if (!search.trim()) return true;
      const q = search.toLowerCase();
      return (
        job.company.toLowerCase().includes(q) ||
        job.title.toLowerCase().includes(q) ||
        job.location.toLowerCase().includes(q)
      );
    });
  }, [jobs, filterStatus, search]);

  const stats = useMemo(() => {
    const total = jobs.length;
    const applied = jobs.filter((j) => j.status !== 'saved').length;
    const interviews = jobs.filter((j) => j.status === 'interview').length;
    const offers = jobs.filter((j) => j.status === 'offer').length;
    return { total, applied, interviews, offers };
  }, [jobs]);

  const addJob = () => {
    if (!company.trim() || !title.trim()) return;
    const newJob: JobItem = {
      id: `${Date.now()}`,
      company: company.trim(),
      title: title.trim(),
      location: location.trim() || 'Remote / Flexible',
      link: link.trim() || undefined,
      status,
      appliedAt: status === 'saved' ? undefined : new Date().toISOString().slice(0, 10),
      nextStep: nextStep.trim() || undefined,
      notes: notes.trim() || undefined,
    };
    setJobs([newJob, ...jobs]);
    setCompany('');
    setTitle('');
    setLocation('');
    setLink('');
    setStatus('saved');
    setNextStep('');
    setNotes('');
  };

  const updateJobStatus = (id: string, newStatus: JobStatus) => {
    setJobs(
      jobs.map((job) => {
        if (job.id !== id) return job;
        return {
          ...job,
          status: newStatus,
          appliedAt:
            job.appliedAt || (newStatus !== 'saved' ? new Date().toISOString().slice(0, 10) : undefined),
        };
      })
    );
  };

  const deleteJob = (id: string) => {
    setJobs(jobs.filter((j) => j.id !== id));
  };

  return (
    <div className="min-h-screen bg-background">
      <Helmet>
        <title>Free Job Application Tracker | Track Your Job Search | EvalShare</title>
        <meta name="description" content="Free job application tracker to organize your job search. Track applications, interviews, and offers in one dashboard. No signup required - data stored locally in your browser." />
        <meta name="keywords" content="job application tracker, job search organizer, application tracking, interview tracker, job hunt tool" />
        <link rel="canonical" href="https://www.evalshare.com/en/job-tracker" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/job-tracker" />
        <meta property="og:title" content="Free Job Application Tracker | EvalShare" />
        <meta property="og:description" content="Organize your job search. Track applications, interviews, and offers in one simple dashboard." />
        <meta property="og:image" content="https://www.evalshare.com/og-image-job-tracker-en.jpg" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Free Job Application Tracker | EvalShare" />
        <meta name="twitter:description" content="Organize your job search in one dashboard." />
        
        {/* SoftwareApplication Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'SoftwareApplication',
            name: 'EvalShare Job Tracker',
            description: 'Free job application tracking tool to organize your job search pipeline.',
            applicationCategory: 'BusinessApplication',
            operatingSystem: 'Web Browser',
            offers: {
              '@type': 'Offer',
              price: '0',
              priceCurrency: 'USD'
            },
            featureList: [
              'Track job applications',
              'Monitor interview stages',
              'Organize job search pipeline',
              'Local data storage',
              'No signup required'
            ]
          })}
        </script>
      </Helmet>
      
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-8">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Briefcase className="w-3 h-3" />
                Job application tracker
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
                See your entire pipeline in one dashboard
              </h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                Turn scattered spreadsheets and screenshots into a simple board. Track every company, role,
                and interview round in one place.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>
                  {stats.applied} active applications · {stats.interviews} in interview · {stats.offers} offer
                  {stats.offers === 1 ? '' : 's'}
                </span>
              </div>
              <Badge variant="outline" className="text-xs">
                Your data is stored locally in this browser only
              </Badge>
            </div>
          </header>

          <section className="grid gap-6 md:grid-cols-[minmax(0,1.7fr)_minmax(0,1.3fr)]">
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Plus className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Add a new application
                      </p>
                      <p className="text-xs text-muted-foreground">
                        Keep it lightweight. Only add what you will actually use during this search.
                      </p>
                    </div>
                  </div>
                </div>
                <div className="grid gap-3 sm:grid-cols-2">
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Company</label>
                    <Input
                      value={company}
                      onChange={(e) => setCompany(e.target.value)}
                      placeholder="e.g. Google"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Role</label>
                    <Input
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="e.g. Senior Software Engineer"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Location</label>
                    <Input
                      value={location}
                      onChange={(e) => setLocation(e.target.value)}
                      placeholder="City / Remote"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Job link (optional)</label>
                    <Input
                      value={link}
                      onChange={(e) => setLink(e.target.value)}
                      placeholder="https://"
                    />
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Status</label>
                    <Select value={status} onValueChange={(v) => setStatus(v as JobStatus)}>
                      <SelectTrigger className="h-9 text-xs">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        {statusOrder.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">
                            {statusLabels[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                  <div className="space-y-1">
                    <label className="text-xs font-medium">Next step (optional)</label>
                    <Input
                      value={nextStep}
                      onChange={(e) => setNextStep(e.target.value)}
                      placeholder="e.g. Wait for recruiter, schedule mock interview"
                    />
                  </div>
                </div>
                <div className="space-y-1">
                  <label className="text-xs font-medium">Notes (optional)</label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    rows={3}
                    className="text-xs"
                    placeholder="Keep interview feedback, comp signals, or referral details in one place."
                  />
                </div>
                <div className="flex justify-end">
                  <Button
                    size="sm"
                    className="bg-brand-orange hover:bg-brand-orange/90 text-white gap-1.5"
                    onClick={addJob}
                    disabled={!company.trim() || !title.trim()}
                  >
                    <Plus className="w-3 h-3" />
                    Add to board
                  </Button>
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
                <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
                  <div className="flex items-center gap-2">
                    <Filter className="w-4 h-4 text-muted-foreground" />
                    <span className="text-xs font-medium text-muted-foreground">
                      Filter & search
                    </span>
                  </div>
                  <div className="flex flex-wrap gap-2">
                    <Select
                      value={filterStatus}
                      onValueChange={(v) => setFilterStatus(v as JobStatus | 'all')}
                    >
                      <SelectTrigger className="h-8 text-xs w-36">
                        <SelectValue placeholder="All statuses" />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="all" className="text-xs">
                          All statuses
                        </SelectItem>
                        {statusOrder.map((s) => (
                          <SelectItem key={s} value={s} className="text-xs">
                            {statusLabels[s]}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                    <Input
                      value={search}
                      onChange={(e) => setSearch(e.target.value)}
                      placeholder="Search company, role, or location"
                      className="h-8 text-xs w-48"
                    />
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-3 text-xs">
                  <div className="rounded-xl bg-muted/60 p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <Briefcase className="w-3 h-3" />
                      <span>Tracked roles</span>
                    </div>
                    <p className="text-lg font-semibold">{stats.total}</p>
                  </div>
                  <div className="rounded-xl bg-muted/60 p-3 space-y-1.5">
                    <div className="flex items-center gap-1.5 text-muted-foreground">
                      <CheckCircle2 className="w-3 h-3" />
                      <span>In interview</span>
                    </div>
                    <p className="text-lg font-semibold">{stats.interviews}</p>
                  </div>
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-4">
                <div className="flex items-center justify-between">
                  <span className="text-xs font-medium text-muted-foreground">
                    Align with your roadmap
                  </span>
                  <Link
                    to="/en/job-goal-planner"
                    className="text-xs text-brand-orange hover:underline"
                  >
                    Open roadmap
                  </Link>
                </div>
                <p className="text-xs text-muted-foreground">
                  Connect your daily execution with the big picture. Use JobGoalPlanner to define the
                  number of high-quality applications per week, then track them here.
                </p>
                {trackerConfig?.ctaTitle && (
                  <div className="rounded-xl bg-muted/70 p-3 space-y-1">
                    <p className="text-xs font-semibold">{trackerConfig.ctaTitle}</p>
                    <p className="text-[11px] text-muted-foreground">
                      {trackerConfig.ctaDescription}
                    </p>
                  </div>
                )}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-4 sm:p-5 space-y-3">
            <div className="flex items-center justify-between gap-2">
              <div className="flex items-center gap-2">
                <Building2 className="w-4 h-4 text-muted-foreground" />
                <span className="text-xs font-medium text-muted-foreground">
                  Application board
                </span>
              </div>
              <span className="text-[11px] text-muted-foreground">
                Drag-and-drop is not implemented yet – keep things simple and fast.
              </span>
            </div>

            <div className="mt-2 grid gap-3">
              {visibleJobs.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  No applications match the current filters. Add a new job or clear filters.
                </p>
              ) : (
                visibleJobs.map((job) => (
                  <div
                    key={job.id}
                    className="rounded-xl border border-border/80 bg-background/80 p-3 sm:p-4 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3"
                  >
                    <div className="space-y-1">
                      <div className="flex items-center gap-2">
                        <p className="text-sm font-semibold">{job.title}</p>
                        <Badge variant="outline" className="text-[11px]">
                          {job.company}
                        </Badge>
                      </div>
                      <div className="flex flex-wrap items-center gap-2 text-[11px] text-muted-foreground">
                        <span>{job.location}</span>
                        {job.appliedAt && (
                          <>
                            <span>•</span>
                            <span>Applied on {job.appliedAt}</span>
                          </>
                        )}
                        {job.link && (
                          <>
                            <span>•</span>
                            <a
                              href={job.link}
                              target="_blank"
                              rel="noreferrer"
                              className="text-brand-orange hover:underline"
                            >
                              Job post
                            </a>
                          </>
                        )}
                      </div>
                      {job.nextStep && (
                        <p className="text-[11px] text-muted-foreground">
                          Next step: {job.nextStep}
                        </p>
                      )}
                      {job.notes && (
                        <p className="text-[11px] text-muted-foreground">
                          Notes: {job.notes}
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-2 min-w-[160px]">
                      <Badge
                        className={statusColors[job.status]}
                      >
                        {statusLabels[job.status]}
                      </Badge>
                      <div className="flex flex-wrap gap-1.5 justify-end">
                        {statusOrder.map((s) => (
                          <Button
                            key={s}
                            
                            variant={job.status === s ? 'default' : 'outline'}
                            className={`text-[11px] px-2 py-0 h-6 ${
                              job.status === s ? 'bg-brand-orange hover:bg-brand-orange/90 text-white' : ''
                            }`}
                            onClick={() => updateJobStatus(job.id, s)}
                          >
                            {statusLabels[s]}
                          </Button>
                        ))}
                      </div>
                      <Button
                        variant="ghost"
                        
                        className="text-[11px] text-rose-500 hover:text-rose-600 hover:bg-rose-50"
                        onClick={() => deleteJob(job.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  </div>
                ))
              )}
            </div>
          </section>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
