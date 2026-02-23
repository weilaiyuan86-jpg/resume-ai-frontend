/**
 * 用户旅程引导组件
 * 在关键位置显示下一步建议
 */

import { Link } from 'react-router-dom';
import { ArrowRight, CheckCircle2, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface JourneyStep {
  id: string;
  name: string;
  path: string;
  icon: React.ReactNode;
  description: string;
}

interface UserJourneyGuideProps {
  currentStep: string;
  context?: 'home' | 'ats' | 'editor' | 'tracker' | 'interview' | 'templates';
}

const journeySteps: JourneyStep[] = [
  { id: 'ats', name: '简历检测', path: '/ats-checker', icon: '🔍', description: '检测简历问题' },
  { id: 'editor', name: '简历编辑', path: '/resume-editor', icon: '✏️', description: '优化简历内容' },
  { id: 'templates', name: '选择模板', path: '/templates', icon: '📄', description: '美化简历样式' },
  { id: 'tracker', name: '投递追踪', path: '/job-tracker', icon: '📊', description: '管理求职进度' },
  { id: 'interview', name: '模拟面试', path: '/ai-interview', icon: '🎤', description: '准备面试' },
];

export function UserJourneyGuide({ currentStep, context = 'home' }: UserJourneyGuideProps) {
  const currentIndex = journeySteps.findIndex(s => s.id === currentStep);
  const nextStep = journeySteps[currentIndex + 1];

  // 根据上下文显示不同的提示
  const getContextualMessage = () => {
    switch (context) {
      case 'ats':
        return {
          title: '检测完成，下一步优化简历',
          description: '根据诊断报告，使用简历编辑器一键优化',
          action: { text: '去编辑器优化 →', path: '/resume-editor' },
        };
      case 'editor':
        return {
          title: '简历优化完成',
          description: '开始投递并追踪进度，系统化推进求职',
          action: { text: '去投递追踪 →', path: '/job-tracker' },
        };
      case 'tracker':
        return {
          title: '收到面试邀请？',
          description: '使用AI模拟面试练习，提升面试表现',
          action: { text: '去模拟面试 →', path: '/ai-interview' },
        };
      case 'interview':
        return {
          title: '继续完善求职准备',
          description: '回到投递追踪更新面试状态，或优化简历',
          action: { text: '查看投递进度 →', path: '/job-tracker' },
        };
      default:
        return nextStep ? {
          title: `下一步：${nextStep.name}`,
          description: nextStep.description,
          action: { text: `${nextStep.name} →`, path: nextStep.path },
        } : null;
    }
  };

  const message = getContextualMessage();
  if (!message) return null;

  return (
    <div className="bg-gradient-to-r from-brand-orange/5 to-orange-50 border border-brand-orange/20 rounded-2xl p-6">
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-brand-orange/10 rounded-xl flex items-center justify-center flex-shrink-0">
            <Lightbulb className="w-6 h-6 text-brand-orange" />
          </div>
          <div>
            <h3 className="font-semibold text-gray-900 flex items-center gap-2">
              {message.title}
              <span className="px-2 py-0.5 bg-brand-orange text-white text-xs rounded-full">推荐</span>
            </h3>
            <p className="text-sm text-gray-600 mt-1">{message.description}</p>
          </div>
        </div>
        <Link to={message.action.path}>
          <Button className="bg-brand-orange hover:bg-brand-orange/90 text-white gap-2 whitespace-nowrap">
            {message.action.text}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>

      {/* 完整流程指示器 */}
      <div className="mt-6 pt-6 border-t border-brand-orange/10">
        <div className="flex items-center justify-between">
          {journeySteps.map((step, index) => {
            const isActive = step.id === currentStep;
            const isCompleted = index < currentIndex;
            const isNext = index === currentIndex + 1;

            return (
              <div key={step.id} className="flex items-center">
                <Link
                  to={step.path}
                  className={`flex flex-col items-center gap-2 group ${
                    isActive ? 'opacity-100' : isCompleted ? 'opacity-70' : 'opacity-40'
                  } hover:opacity-100 transition-opacity`}
                >
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center text-sm transition-colors ${
                      isActive
                        ? 'bg-brand-orange text-white'
                        : isCompleted
                        ? 'bg-green-500 text-white'
                        : isNext
                        ? 'bg-brand-orange/20 text-brand-orange border-2 border-brand-orange'
                        : 'bg-gray-200 text-gray-500'
                    }`}
                  >
                    {isCompleted ? <CheckCircle2 className="w-4 h-4" /> : <span>{step.icon}</span>}
                  </div>
                  <span className={`text-xs ${isActive ? 'font-medium text-brand-orange' : 'text-gray-500'}`}>
                    {step.name}
                  </span>
                </Link>
                {index < journeySteps.length - 1 && (
                  <div
                    className={`w-8 md:w-12 h-0.5 mx-1 md:mx-2 ${
                      index < currentIndex ? 'bg-green-500' : 'bg-gray-200'
                    }`}
                  />
                )}
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

/**
 * 简洁版下一步提示
 */
interface NextStepHintProps {
  title: string;
  description: string;
  buttonText: string;
  to: string;
  variant?: 'default' | 'orange' | 'blue' | 'green';
}

export function NextStepHint({ title, description, buttonText, to, variant = 'orange' }: NextStepHintProps) {
  const variantStyles = {
    default: 'bg-gray-50 border-gray-200',
    orange: 'bg-gradient-to-r from-brand-orange/5 to-orange-50 border-brand-orange/20',
    blue: 'bg-gradient-to-r from-blue-50 to-blue-100/50 border-blue-200',
    green: 'bg-gradient-to-r from-green-50 to-green-100/50 border-green-200',
  };

  return (
    <div className={`rounded-2xl p-6 border ${variantStyles[variant]}`}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div>
          <h4 className="font-semibold text-gray-900">{title}</h4>
          <p className="text-sm text-gray-600 mt-1">{description}</p>
        </div>
        <Link to={to}>
          <Button
            className={
              variant === 'orange'
                ? 'bg-brand-orange hover:bg-brand-orange/90 text-white'
                : variant === 'blue'
                ? 'bg-blue-600 hover:bg-blue-700 text-white'
                : variant === 'green'
                ? 'bg-green-600 hover:bg-green-700 text-white'
                : ''
            }
          >
            {buttonText}
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        </Link>
      </div>
    </div>
  );
}
