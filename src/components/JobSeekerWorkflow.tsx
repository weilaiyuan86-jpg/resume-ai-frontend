/**
 * 求职工作流组件
 * Job Seeker Workflow Component
 * 
 * 功能：
 * - 展示完整的求职流程
 * - 追踪用户进度
 * - 智能推荐下一步操作
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import {
  CheckCircle,
  Clock,
  Loader2,
  ArrowRight,
  TrendingUp,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

type StepStatus = 'pending' | 'in-progress' | 'completed';

interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  icon: string;
  link: string;
  status: StepStatus;
  dependencies?: string[];
  estimatedTime?: string;
  benefits?: string[];
}

interface JobSeekerWorkflowProps {
  userId?: string;
}

export function JobSeekerWorkflow({ userId }: JobSeekerWorkflowProps) {
  const { t } = useTranslation();
  
  const defaultWorkflowSteps: WorkflowStep[] = [
    {
      id: 'ats-check',
      title: t('workflow.steps.atsCheck.title'),
      description: t('workflow.steps.atsCheck.description'),
      icon: 'FileCheck',
      link: '/ats-checker',
      status: 'pending',
      estimatedTime: t('workflow.steps.atsCheck.estimatedTime'),
      benefits: t('workflow.steps.atsCheck.benefits', { returnObjects: true }) as string[],
    },
    {
      id: 'resume-optimize',
      title: t('workflow.steps.resumeOptimize.title'),
      description: t('workflow.steps.resumeOptimize.description'),
      icon: 'Wand2',
      link: '/resume-editor',
      status: 'pending',
      dependencies: ['ats-check'],
      estimatedTime: t('workflow.steps.resumeOptimize.estimatedTime'),
      benefits: t('workflow.steps.resumeOptimize.benefits', { returnObjects: true }) as string[],
    },
    {
      id: 'cover-letter',
      title: t('workflow.steps.coverLetter.title'),
      description: t('workflow.steps.coverLetter.description'),
      icon: 'Mail',
      link: '/cover-letter',
      status: 'pending',
      dependencies: ['resume-optimize'],
      estimatedTime: t('workflow.steps.coverLetter.estimatedTime'),
      benefits: t('workflow.steps.coverLetter.benefits', { returnObjects: true }) as string[],
    },
    {
      id: 'job-tracker',
      title: t('workflow.steps.jobTracker.title'),
      description: t('workflow.steps.jobTracker.description'),
      icon: 'ClipboardList',
      link: '/job-tracker',
      status: 'pending',
      dependencies: ['resume-optimize'],
      estimatedTime: t('workflow.steps.jobTracker.estimatedTime'),
      benefits: t('workflow.steps.jobTracker.benefits', { returnObjects: true }) as string[],
    },
    {
      id: 'interview-prep',
      title: t('workflow.steps.interviewPrep.title'),
      description: t('workflow.steps.interviewPrep.description'),
      icon: 'MessageSquare',
      link: '/ai-interview',
      status: 'pending',
      dependencies: ['job-tracker'],
      estimatedTime: t('workflow.steps.interviewPrep.estimatedTime'),
      benefits: t('workflow.steps.interviewPrep.benefits', { returnObjects: true }) as string[],
    },
  ];

  const [steps, setSteps] = useState<WorkflowStep[]>(defaultWorkflowSteps);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      loadUserProgress(userId);
    } else {
      setLoading(false);
    }
  }, [userId, t]);

  const loadUserProgress = async (userId: string) => {
    try {
      const response = await fetch(`/api/user/workflow-progress?userId=${userId}`);
      if (response.ok) {
        const data = await response.json() as {
          steps?: Array<{ id: string; status: StepStatus }>;
        };
        setSteps(prevSteps =>
          prevSteps.map(step => {
            const userStep = data.steps?.find((s) => s.id === step.id);
            if (userStep) {
              return { ...step, status: userStep.status };
            }
            return step;
          })
        );
      }
    } catch (error) {
      console.error('Failed to load user progress:', error);
    } finally {
      setLoading(false);
    }
  };

  const updateStepStatus = async (stepId: string, status: StepStatus) => {
    setSteps(prevSteps => prevSteps.map(step => {
      if (step.id === stepId) {
        return { ...step, status };
      }
      const nextStepIndex = prevSteps.findIndex(s => s.id === stepId) + 1;
      if (nextStepIndex < prevSteps.length && status === 'completed') {
        const nextStep = prevSteps[nextStepIndex];
        if (nextStep.dependencies?.includes(stepId)) {
          return { ...nextStep, status: 'in-progress' };
        }
      }
      return step;
    }));

    if (userId) {
      try {
        await fetch('/api/user/workflow-progress', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
          },
          body: JSON.stringify({
            userId,
            stepId,
            status,
          }),
        });
      } catch (error) {
        console.error('Failed to save progress:', error);
      }
    }
  };

  const completedSteps = steps.filter(s => s.status === 'completed').length;
  const progress = (completedSteps / steps.length) * 100;

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-8 h-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Progress Overview */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <div>
              <CardTitle>{t('workflow.title')}</CardTitle>
              <CardDescription>
                {t('workflow.subtitle')}
              </CardDescription>
            </div>
            <div className="text-right">
              <div className="text-2xl font-bold">{Math.round(progress)}%</div>
              <div className="text-sm text-muted-foreground">{t('workflow.progress')}</div>
            </div>
          </div>
          <Progress value={progress} className="mt-4" />
        </CardHeader>
      </Card>

      {/* Workflow Steps */}
      <div className="relative">
        {/* Progress Line */}
        <div className="absolute left-8 top-0 bottom-0 w-0.5 bg-gradient-to-b from-green-500 via-primary to-muted" />

        <div className="space-y-6">
          {steps.map((step, index) => (
            <WorkflowStepCard
              key={step.id}
              step={step}
              isLast={index === steps.length - 1}
              onNext={() => updateStepStatus(step.id, 'completed')}
              onStart={() => updateStepStatus(step.id, 'in-progress')}
            />
          ))}
        </div>
      </div>

      {/* Completion Reward */}
      {completedSteps === steps.length && (
        <Card className="bg-green-50 border-green-200">
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle className="w-6 h-6 text-green-600" />
              <CardTitle className="text-green-900">{t('workflow.congratulations.title')}</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <p className="text-green-800">
              {t('workflow.congratulations.message')}
            </p>
          </CardContent>
        </Card>
      )}
    </div>
  );
}

interface WorkflowStepCardProps {
  step: WorkflowStep;
  isLast?: boolean;
  onNext: () => void;
  onStart: () => void;
}

function WorkflowStepCard({ step, onNext, onStart }: WorkflowStepCardProps) {
  const { t } = useTranslation();
  const [showDetails, setShowDetails] = useState(false);
  
  const statusConfig = {
    'pending': {
      bg: 'bg-muted',
      text: 'text-muted-foreground',
      border: 'border-muted',
      icon: Clock,
    },
    'in-progress': {
      bg: 'bg-primary',
      text: 'text-primary-foreground',
      border: 'border-primary',
      icon: Loader2,
    },
    'completed': {
      bg: 'bg-green-100',
      text: 'text-green-600',
      border: 'border-green-200',
      icon: CheckCircle,
    },
  };
  
  const config = statusConfig[step.status];
  const StatusIcon = config.icon;

  const getStatusLabel = (status: StepStatus) => {
    switch (status) {
      case 'completed': return t('workflow.status.completed');
      case 'in-progress': return t('workflow.status.inProgress');
      default: return t('workflow.status.pending');
    }
  };

  return (
    <div className="relative">
      <div className="flex gap-4">
        {/* Status Icon */}
        <div className={`
          relative z-10 w-16 h-16 rounded-full flex items-center justify-center flex-shrink-0
          ${config.bg} ${config.text}
          ${step.status === 'completed' ? 'ring-4 ring-green-100' : ''}
        `}>
          <StatusIcon className={`w-8 h-8 ${step.status === 'in-progress' ? 'animate-spin' : ''}`} />
        </div>

        {/* Content Card */}
        <Card className={`flex-1 ${config.border} transition-all hover:shadow-md`}>
          <CardHeader className="pb-3">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <CardTitle className="text-lg">{step.title}</CardTitle>
                <Badge variant={step.status === 'completed' ? 'default' : 'secondary'} className={
                  step.status === 'completed' ? 'bg-green-600' : ''
                }>
                  {getStatusLabel(step.status)}
                </Badge>
              </div>
              {step.estimatedTime && (
                <span className="text-sm text-muted-foreground">
                  {t('workflow.actions.estimated')} {step.estimatedTime}
                </span>
              )}
            </div>
            <CardDescription>{step.description}</CardDescription>
          </CardHeader>
          
          <CardContent>
            {/* Benefits List */}
            {step.benefits && (
              <div className="flex flex-wrap gap-2 mb-4">
                {step.benefits.map((benefit, index) => (
                  <Badge key={index} variant="outline" className="gap-1">
                    <TrendingUp className="w-3 h-3" />
                    {benefit}
                  </Badge>
                ))}
              </div>
            )}

            {/* Action Buttons */}
            <div className="flex gap-2">
              {step.status === 'pending' && (
                <Button onClick={onStart} variant="outline" size="sm">
                  {t('workflow.actions.start')}
                  <ArrowRight className="w-3 h-3 ml-2" />
                </Button>
              )}
              
              {step.status === 'in-progress' && (
                <>
                  <Button onClick={onNext} size="sm">
                    {t('workflow.actions.markComplete')}
                    <CheckCircle className="w-3 h-3 ml-2" />
                  </Button>
                  <Button onClick={() => window.open(step.link, '_blank')} variant="outline" size="sm">
                    {t('workflow.actions.goToFeature')}
                  </Button>
                </>
              )}
              
              {step.status === 'completed' && (
                <Button onClick={() => window.open(step.link, '_blank')} variant="outline" size="sm">
                  {t('workflow.actions.useAgain')}
                </Button>
              )}
              
              <Button
                variant="ghost"
                size="sm"
                onClick={() => setShowDetails(!showDetails)}
              >
                {showDetails ? t('workflow.actions.collapse') : t('workflow.actions.details')}
              </Button>
            </div>

            {/* Details */}
            {showDetails && (
              <div className="mt-4 pt-4 border-t space-y-2">
                <p className="text-sm font-medium">{t('workflow.details.title')}:</p>
                <p className="text-sm text-muted-foreground">{step.description}</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  );
}

export default JobSeekerWorkflow;
