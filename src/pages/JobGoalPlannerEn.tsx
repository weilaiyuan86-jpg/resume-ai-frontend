import { useState } from 'react';
import { Link } from 'react-router-dom';
import {
  Target,
  Building2,
  MapPin,
  Clock,
  Zap,
  Calendar,
  TrendingUp,
} from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { Progress } from '@/components/ui/progress';
import { Badge } from '@/components/ui/badge';

const STORAGE_KEY_PLAN = 'jobGoalPlan';

type StoredPlan = {
  targetRole?: string;
  targetCompanies?: string;
  targetCity?: string;
  deadlineMonths?: number;
  dailyHours?: number;
  notes?: string;
};

const defaultSkills = [
  { name: 'Algorithms & Data Structures', current: 60, target: 90 },
  { name: 'System Design', current: 40, target: 80 },
  { name: 'Behavioral Interview', current: 55, target: 85 },
  { name: 'Storytelling', current: 70, target: 90 },
  { name: 'English Communication', current: 50, target: 80 },
];

const weeklyRoadmap = [
  {
    week: 1,
    title: 'Build core career assets',
    focus: 'Polish resume and LinkedIn',
    tasks: [
      'Run one full ATS check on your current resume',
      'Align LinkedIn headline with target role keywords',
      'Add 2–3 quantified impact bullets for your latest roles',
    ],
  },
  {
    week: 2,
    title: 'Open up your opportunity funnel',
    focus: 'Networking and market exploration',
    tasks: [
      'Reach out to at least 5 people at target companies',
      'Send 3 tailored cold messages for referrals',
      'Collect and compare 10 target job descriptions',
    ],
  },
  {
    week: 3,
    title: 'Enter interview preparation mode',
    focus: 'Algorithms and behavioral interviews',
    tasks: [
      'Solve 20 LeetCode-style questions and log your mistakes',
      'Write 5 STAR-format behavioral stories',
      'Do at least 2 mock interviews (AI or human)',
    ],
  },
  {
    week: 4,
    title: 'Scale high-quality applications',
    focus: 'Targeted applications and cadence',
    tasks: [
      'Create a tailored cover letter or email template for each target company',
      'Apply to 3–5 high-match roles per day',
      'Track your funnel and status inside JobTracker',
    ],
  },
];

const extraTools = [
  {
    title: 'Job application tracker',
    description: 'Manage every application and interview stage in one place.',
    href: '/en/job-tracker',
  },
  {
    title: 'AI interview simulator',
    description: 'Generate role-specific interview questions and get feedback.',
    href: '/en/ai-interview',
  },
  {
    title: 'Cover letter generator',
    description: 'Create a tailored cover letter based on the JD in seconds.',
    href: '/en/cover-letter',
  },
  {
    title: 'Job description analyzer',
    description: 'Extract key requirements and keywords from any job post.',
    href: '/en/job-description',
  },
  {
    title: 'Cold email assistant',
    description: 'Write high-conversion outreach emails for referrals.',
    href: '/en/cold-email',
  },
  {
    title: 'Interview prep checklist',
    description: 'Checklist for each interview round so you don’t miss anything.',
    href: '/en/interview-prep',
  },
  {
    title: 'Salary guide',
    description: 'Understand compensation ranges and negotiation levers.',
    href: '/en/salary-guide',
  },
  {
    title: 'Visa & immigration',
    description: 'Common questions and resources for visa and status topics.',
    href: '/en/visa-info',
  },
];

const loadStoredPlan = (): StoredPlan => {
  if (typeof window === 'undefined') return {};
  try {
    const raw = window.localStorage.getItem(STORAGE_KEY_PLAN);
    if (!raw) return {};
    const parsed = JSON.parse(raw) as StoredPlan;
    return parsed || {};
  } catch {
    return {};
  }
};

const storedPlan = loadStoredPlan();

export default function JobGoalPlannerEn() {
  const { config } = useSiteConfig();
  const jobToolsConfig = config.pages?.jobTools;

  const [targetRole, setTargetRole] = useState(
    storedPlan.targetRole || 'Senior Software Engineer'
  );
  const [targetCompanies, setTargetCompanies] = useState(
    storedPlan.targetCompanies || 'Google, Amazon, Meta'
  );
  const [targetCity, setTargetCity] = useState(
    storedPlan.targetCity || 'San Francisco / Seattle'
  );
  const [deadlineMonths, setDeadlineMonths] = useState(
    typeof storedPlan.deadlineMonths === 'number' ? storedPlan.deadlineMonths : 3
  );
  const [dailyHours, setDailyHours] = useState(
    typeof storedPlan.dailyHours === 'number' ? storedPlan.dailyHours : 2
  );
  const [notes, setNotes] = useState(
    typeof storedPlan.notes === 'string' ? storedPlan.notes : ''
  );
  const [planStarted, setPlanStarted] = useState(false);

  const intensity = deadlineMonths <= 2 ? 'high' : deadlineMonths <= 4 ? 'medium' : 'low';
  const totalWeeks = deadlineMonths * 4;
  const weeklyHours = dailyHours * 7;

  const persistPlan = () => {
    if (typeof window === 'undefined') return;
    const payload = {
      targetRole,
      targetCompanies,
      targetCity,
      deadlineMonths,
      dailyHours,
      notes,
      weeklyRoadmap,
    };
    localStorage.setItem(STORAGE_KEY_PLAN, JSON.stringify(payload));
  };

  const averageSkillProgress =
    defaultSkills.reduce((sum, skill) => sum + skill.current, 0) /
    defaultSkills.length;

  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
          <header className="flex flex-col gap-4 sm:flex-row sm:items-center sm:justify-between">
            <div>
              <div className="inline-flex items-center gap-2 rounded-full bg-primary/10 px-3 py-1 text-xs font-medium text-primary">
                <Target className="w-3 h-3" />
                AI Job Search Roadmap
              </div>
              <h1 className="mt-3 text-2xl sm:text-3xl font-bold tracking-tight">
                Turn your job search into a manageable project
              </h1>
              <p className="mt-2 text-sm text-muted-foreground max-w-2xl">
                Define your target role, timeline, and weekly capacity. AI helps you break the
                journey into week-by-week tasks you can actually execute.
              </p>
            </div>
            <div className="flex flex-col items-end gap-2">
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Calendar className="w-4 h-4" />
                <span>
                  Target timeline: {deadlineMonths} month(s) · about {totalWeeks} weeks
                </span>
              </div>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <Clock className="w-4 h-4" />
                <span>Estimated weekly effort: ~{weeklyHours} hours</span>
              </div>
              <Badge variant="outline" className="text-xs">
                Plan intensity:{' '}
                {intensity === 'high'
                  ? 'Sprint mode'
                  : intensity === 'medium'
                  ? 'Balanced'
                  : 'Steady'}
              </Badge>
            </div>
          </header>

          <section className="grid gap-6 lg:grid-cols-[minmax(0,2fr)_minmax(0,1.3fr)]">
            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <p className="text-xs font-medium text-muted-foreground mb-1">
                  Target profile
                </p>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="space-y-1">
                    <Label className="text-xs">Target role</Label>
                    <div className="relative">
                      <Input
                        value={targetRole}
                        onChange={(e) => setTargetRole(e.target.value)}
                        className="pl-8"
                        placeholder="e.g. Senior Backend Engineer"
                      />
                      <Target className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Target companies</Label>
                    <div className="relative">
                      <Input
                        value={targetCompanies}
                        onChange={(e) => setTargetCompanies(e.target.value)}
                        className="pl-8"
                        placeholder="e.g. Google, Amazon, Netflix"
                      />
                      <Building2 className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="space-y-1">
                    <Label className="text-xs">Location preference</Label>
                    <div className="relative">
                      <Input
                        value={targetCity}
                        onChange={(e) => setTargetCity(e.target.value)}
                        className="pl-8"
                        placeholder="e.g. Bay Area / Remote"
                      />
                      <MapPin className="absolute left-2.5 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                    </div>
                  </div>
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1">
                      <Label className="text-xs">Timeline (months)</Label>
                      <Input
                        type="number"
                        min={1}
                        max={12}
                        value={deadlineMonths}
                        onChange={(e) => setDeadlineMonths(Number(e.target.value) || 1)}
                      />
                    </div>
                    <div className="space-y-1">
                      <Label className="text-xs">Daily hours you can invest</Label>
                      <Input
                        type="number"
                        min={1}
                        max={12}
                        value={dailyHours}
                        onChange={(e) => setDailyHours(Number(e.target.value) || 1)}
                      />
                    </div>
                  </div>
                </div>
                <div className="space-y-1">
                  <Label className="text-xs">Notes for yourself</Label>
                  <Textarea
                    value={notes}
                    onChange={(e) => setNotes(e.target.value)}
                    placeholder="Constraints, non-negotiables, or things you want to remember during this search."
                    rows={3}
                  />
                </div>
              </div>

              <div className="rounded-2xl border border-border bg-card p-5 space-y-4">
                <div className="flex items-center justify-between gap-2">
                  <div>
                    <p className="text-xs font-medium text-muted-foreground">Skill radar</p>
                    <h2 className="mt-1 text-base font-semibold">
                      Current vs target skill levels
                    </h2>
                    <p className="mt-1 text-xs text-muted-foreground">
                      Use this as a sanity check to decide where to invest time before you
                      scale applications.
                    </p>
                  </div>
                  <div className="flex flex-col items-end">
                    <span className="text-xs text-muted-foreground">
                      Avg score now: {Math.round(averageSkillProgress)} / 100
                    </span>
                    <span className="inline-flex items-center gap-1 text-[11px] text-emerald-600">
                      <TrendingUp className="w-3 h-3" />
                      Aim to move by +10–20 points
                    </span>
                  </div>
                </div>
                <div className="space-y-3">
                  {defaultSkills.map((skill) => (
                    <div key={skill.name} className="space-y-1.5">
                      <div className="flex items-center justify-between text-xs">
                        <span>{skill.name}</span>
                        <span className="text-muted-foreground">
                          {skill.current} → {skill.target}
                        </span>
                      </div>
                      <Progress value={skill.current} className="h-2" />
                    </div>
                  ))}
                </div>
              </div>
            </div>

            <div className="space-y-4">
              <div className="rounded-2xl border border-border bg-card p-5 space-y-3">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-2">
                    <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                      <Zap className="w-4 h-4 text-primary" />
                    </div>
                    <div>
                      <p className="text-xs font-medium text-muted-foreground mb-1">
                        Job roadmap · Summary
                      </p>
                      <p className="text-sm font-semibold">
                        {targetRole || 'Target role not set yet'}
                      </p>
                    </div>
                  </div>
                </div>
                <div className="mt-2 space-y-1 text-xs text-muted-foreground">
                  <p>
                    Target companies: {targetCompanies || 'Not set'} · Timeline:{' '}
                    {deadlineMonths || 3} month(s)
                  </p>
                  <p>Recommended daily focus: {dailyHours || 2} hour(s)</p>
                </div>
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 space-y-5">
            <div className="flex items-center justify-between">
              <div>
                <p className="text-xs font-medium text-muted-foreground">
                  Dynamic AI roadmap
                </p>
                <h2 className="mt-1 text-base font-semibold">
                  Week-by-week task timeline for your search
                </h2>
              </div>
              <Badge variant="outline" className="text-[11px]">
                Sync tasks to dashboard and calendar (conceptual)
              </Badge>
            </div>
            <div className="relative">
              <div className="absolute left-4 top-0 bottom-0 w-px bg-border" />
              <div className="space-y-6">
                {weeklyRoadmap.map((item) => (
                  <div key={item.week} className="relative pl-10">
                    <div className="absolute -left-[7px] top-1 w-4 h-4 rounded-full bg-primary text-[10px] text-white flex items-center justify-center">
                      {item.week}
                    </div>
                    <div className="rounded-xl border border-border bg-background/80 p-4">
                      <div className="flex items-center justify-between gap-2">
                        <div>
                          <p className="text-xs font-medium text-muted-foreground">
                            Week {item.week} · {item.focus}
                          </p>
                          <p className="text-sm font-semibold">{item.title}</p>
                        </div>
                        <span className="text-[11px] text-muted-foreground">
                          Est. {weeklyHours} hours this week
                        </span>
                      </div>
                      <ul className="mt-3 space-y-1.5 text-xs text-muted-foreground">
                        {item.tasks.map((task, idx) => (
                          <li key={idx} className="flex items-start gap-2">
                            <span className="mt-1 h-1 w-1 rounded-full bg-primary" />
                            <span>{task}</span>
                          </li>
                        ))}
                      </ul>
                    </div>
                  </div>
                ))}
              </div>
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 space-y-5">
            <div className="flex items-center justify-between">
              <h2 className="text-base font-semibold">
                {jobToolsConfig?.moreToolsTitle || 'More job search tools'}
              </h2>
              <span className="text-xs text-muted-foreground">
                {jobToolsConfig?.moreToolsSubtitle ||
                  'Centralized access to all tools that are not in the main navigation.'}
              </span>
            </div>
            <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-3">
              {extraTools.map((tool) => (
                <Link
                  key={tool.title}
                  to={tool.href}
                  className="group rounded-xl border border-border bg-background/80 p-4 hover:border-brand-orange/60 hover:bg-brand-orange/5 transition-colors"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <h3 className="text-sm font-semibold mb-1">{tool.title}</h3>
                      <p className="text-xs text-muted-foreground">{tool.description}</p>
                    </div>
                  </div>
                </Link>
              ))}
            </div>
          </section>

          <section className="rounded-2xl border border-border bg-card p-5 space-y-4">
            <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
              <div className="space-y-1">
                <h3 className="text-sm font-semibold">
                  {jobToolsConfig?.ctaTitle ||
                    'Ready to run your job search like an engineering project?'}
                </h3>
                <p className="mt-1 text-xs text-muted-foreground">
                  {jobToolsConfig?.ctaDescription ||
                    'Once started, your weekly plan will be saved locally and connected conceptually to your JobTracker and calendar.'}
                </p>
              </div>
            </div>
            <div className="flex flex-col gap-2 items-stretch sm:items-end">
              <Button
                size="lg"
                className="bg-brand-orange hover:bg-brand-orange/90 text-white gap-2 px-6"
                onClick={() => {
                  persistPlan();
                  setPlanStarted(true);
                }}
              >
                {jobToolsConfig?.ctaButtonText || 'Start my plan'}
                <Calendar className="w-4 h-4" />
              </Button>
              {planStarted && (
                <p className="text-[11px] text-emerald-700">
                  Plan saved. You can manage execution in JobTracker and your own calendar.
                </p>
              )}
            </div>
          </section>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
