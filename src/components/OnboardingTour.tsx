/**
 * 新手引导组件
 * Onboarding Tour Component
 * 
 * 功能：
 * - 新用户首次访问时显示引导
 * - 分步骤介绍核心功能
 * - 支持跳过和完成标记
 */

import { useState, useEffect } from 'react';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';
import { Progress } from '@/components/ui/progress';
import {
  FileCheck,
  Wand2,
  ClipboardList,
  MessageSquare,
  Sparkles,
  CheckCircle,
  ArrowRight,
  X,
} from 'lucide-react';

interface OnboardingStep {
  title: string;
  description: string;
  icon: string;
  feature?: string;
}

const onboardingSteps: OnboardingStep[] = [
  {
    title: '欢迎使用 EvalShare',
    description: '这是一个 AI 驱动的智能简历优化平台，帮助您提升面试机会，已帮助 3,000+ 用户获得 Google、Meta 等大厂面试',
    icon: 'Sparkles',
  },
  {
    title: 'ATS 简历检测',
    description: '上传简历，AI 将从 28 个维度深度分析简历与 ATS 系统的兼容性，识别关键词缺口，给出优化建议',
    icon: 'FileCheck',
    feature: 'ats-checker',
  },
  {
    title: 'AI 简历润色',
    description: '基于 STAR 法则优化简历描述，使用数据化语言突出成果，提升专业性和影响力',
    icon: 'Wand2',
    feature: 'resume-editor',
  },
  {
    title: '求职追踪管理',
    description: '记录和管理每一份投递的进度，追踪面试安排，不错过任何机会',
    icon: 'ClipboardList',
    feature: 'job-tracker',
  },
  {
    title: 'AI 模拟面试',
    description: '与 AI 进行真实面试场景练习，获得即时反馈和改进建议，提升面试通过率',
    icon: 'MessageSquare',
    feature: 'ai-interview',
  },
  {
    title: '准备就绪！',
    description: '现在您已经了解了所有功能，开始优化您的简历，开启求职成功之路吧！',
    icon: 'CheckCircle',
  },
];

const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
  Sparkles,
  FileCheck,
  Wand2,
  ClipboardList,
  MessageSquare,
  CheckCircle,
};

export function OnboardingTour() {
  const [isOpen, setIsOpen] = useState(false);
  const [currentStep, setCurrentStep] = useState(0);

  useEffect(() => {
    // 检查是否已完成引导
    const hasCompleted = localStorage.getItem('onboarding-completed');
    const visitCount = parseInt(localStorage.getItem('visit-count') || '0');
    
    // 如果是首次访问或第 3 次访问（给用户体验机会），显示引导
    if (!hasCompleted && visitCount >= 2) {
      requestAnimationFrame(() => {
        setIsOpen(true);
      });
    }
    
    // 更新访问次数
    localStorage.setItem('visit-count', String(visitCount + 1));
  }, []);

  const handleNext = () => {
    if (currentStep < onboardingSteps.length - 1) {
      setCurrentStep(currentStep + 1);
    } else {
      completeOnboarding();
    }
  };

  const handlePrevious = () => {
    if (currentStep > 0) {
      setCurrentStep(currentStep - 1);
    }
  };

  const handleSkip = () => {
    completeOnboarding();
  };

  const completeOnboarding = () => {
    localStorage.setItem('onboarding-completed', 'true');
    setIsOpen(false);
    setCurrentStep(0);
  };

  const handleGoToFeature = (feature?: string) => {
    if (feature) {
      window.location.href = `/${feature}`;
    } else {
      handleNext();
    }
  };

  const currentStepData = onboardingSteps[currentStep];
  const CurrentIcon = iconMap[currentStepData.icon] || Sparkles;

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogContent className="max-w-2xl">
        <DialogHeader>
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                <CurrentIcon className="w-6 h-6 text-primary" />
              </div>
              <div>
                <DialogTitle className="text-xl">
                  {currentStepData.title}
                </DialogTitle>
                <DialogDescription>
                  步骤 {currentStep + 1} / {onboardingSteps.length}
                </DialogDescription>
              </div>
            </div>
            <Button
              variant="ghost"
              size="icon"
              onClick={handleSkip}
              className="h-8 w-8"
            >
              <X className="h-4 w-4" />
            </Button>
          </div>
        </DialogHeader>

        <div className="py-6">
          {/* 进度条 */}
          <Progress 
            value={((currentStep + 1) / onboardingSteps.length) * 100} 
            className="mb-6"
          />

          {/* 内容区域 */}
          <div className="space-y-6">
            <p className="text-lg text-center text-muted-foreground">
              {currentStepData.description}
            </p>

            {/* 功能预览 */}
            {currentStepData.feature && (
              <div className="bg-muted/50 rounded-lg p-6 text-center">
                <p className="text-sm text-muted-foreground mb-4">
                  想要立即体验这个功能吗？
                </p>
                <Button
                  onClick={() => handleGoToFeature(currentStepData.feature)}
                  className="gap-2"
                >
                  立即体验
                  <ArrowRight className="w-4 h-4" />
                </Button>
              </div>
            )}

            {/* 最后一步的特别提示 */}
            {currentStep === onboardingSteps.length - 1 && (
              <div className="bg-green-50 border border-green-200 rounded-lg p-4">
                <div className="flex items-center gap-2 text-green-800">
                  <CheckCircle className="w-5 h-5" />
                  <span className="font-medium">完成引导奖励</span>
                </div>
                <p className="text-sm text-green-700 mt-2">
                  恭喜完成新手引导！您已获得 1 次免费 ATS 检测机会
                </p>
              </div>
            )}
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={handlePrevious}
            disabled={currentStep === 0}
          >
            上一步
          </Button>
          <Button
            variant="outline"
            onClick={handleSkip}
          >
            跳过引导
          </Button>
          <Button
            onClick={handleNext}
            className="gap-2"
          >
            {currentStep === onboardingSteps.length - 1 ? '开始使用' : '下一步'}
            {currentStep < onboardingSteps.length - 1 && (
              <ArrowRight className="w-4 h-4" />
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default OnboardingTour;
