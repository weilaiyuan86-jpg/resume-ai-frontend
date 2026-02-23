/**
 * 用户工作流引导系统
 * 实现功能之间的智能联动
 */

import { useNavigate } from 'react-router-dom';
import { toast } from 'sonner';

export interface WorkflowStep {
  id: string;
  title: string;
  description: string;
  action: string;
  nextStep?: string;
  condition?: (userData: UserData) => boolean;
}

export interface UserData {
  hasResume: boolean;
  atsScore?: number;
  lastAction?: string;
  plan: 'free' | 'pro' | 'career';
}

// 智能工作流定义
export const USER_WORKFLOWS = {
  // 新用户入职流程
  newUserOnboarding: [
    {
      id: 'upload_resume',
      title: '上传你的简历',
      description: '支持 PDF、Word、图片格式',
      action: '/resume-editor',
      nextStep: 'ats_check',
    },
    {
      id: 'ats_check',
      title: 'ATS兼容性检测',
      description: '检查简历是否能通过ATS筛选',
      action: '/ats-checker',
      nextStep: 'view_results',
    },
    {
      id: 'view_results',
      title: '查看检测报告',
      description: '了解简历存在的问题',
      action: '/ats-checker/results',
      condition: (userData: any) => userData.atsScore !== undefined,
      nextStep: 'optimize',
    },
    {
      id: 'optimize',
      title: '一键优化简历',
      description: 'AI智能润色你的简历',
      action: '/resume-editor?optimize=true',
      condition: (userData: any) => (userData.atsScore || 0) < 70,
      nextStep: 'select_template',
    },
    {
      id: 'select_template',
      title: '选择专业模板',
      description: '使用ATS友好的模板',
      action: '/templates?recommended=true',
      nextStep: 'prepare_interview',
    },
    {
      id: 'prepare_interview',
      title: '准备面试',
      description: 'AI模拟面试练习',
      action: '/ai-interview',
    },
  ],
  
  // 低分简历优化流程
  lowScoreOptimization: [
    {
      id: 'view_detailed_report',
      title: '查看详细报告',
      description: '28维度全面分析',
      action: '/ats-checker/detailed',
    },
    {
      id: 'fix_critical_issues',
      title: '修复关键问题',
      description: '优先解决影响ATS的问题',
      action: '/resume-editor?focus=ats',
    },
    {
      id: 'ai_rewrite',
      title: 'AI智能改写',
      description: '用数据化语言表达经历',
      action: '/resume-editor?ai=true',
    },
    {
      id: 'keyword_optimization',
      title: '关键词优化',
      description: '匹配目标职位JD',
      action: '/job-description',
    },
  ],
  
  // 求职准备完整流程
  jobSearchPreparation: [
    {
      id: 'create_resume',
      title: '创建简历',
      description: '从零开始或导入现有简历',
      action: '/resume-editor',
    },
    {
      id: 'ats_validation',
      title: 'ATS验证',
      description: '确保简历能被系统解析',
      action: '/ats-checker',
    },
    {
      id: 'generate_cover_letter',
      title: '生成求职信',
      description: '根据简历和目标职位生成',
      action: '/cover-letter',
    },
    {
      id: 'interview_prep',
      title: '面试准备',
      description: '针对性模拟面试',
      action: '/ai-interview',
    },
    {
      id: 'track_applications',
      title: '追踪申请',
      description: '管理求职进度',
      action: '/job-tracker',
    },
  ],
};

// 工作流钩子
export function useWorkflow() {
  const navigate = useNavigate();
  
  const startWorkflow = (workflowType: keyof typeof USER_WORKFLOWS, userData: UserData) => {
    const workflow = USER_WORKFLOWS[workflowType];
    if (!workflow) return;
    
    // 找到第一个满足条件的步骤
    const firstStep = workflow.find(step => !(step as any).condition || (step as any).condition(userData));
    if (firstStep) {
      toast.info(`开始: ${firstStep.title}`, {
        description: firstStep.description,
      });
      navigate(firstStep.action);
    }
  };
  
  const getNextStep = (workflowType: keyof typeof USER_WORKFLOWS, currentStepId: string, userData: UserData) => {
    const workflow = USER_WORKFLOWS[workflowType];
    if (!workflow) return null;
    
    const currentIndex = workflow.findIndex(step => step.id === currentStepId);
    if (currentIndex === -1 || currentIndex >= workflow.length - 1) return null;
    
    const nextStep = workflow[currentIndex + 1];
    if ((nextStep as any).condition && !(nextStep as any).condition(userData)) {
      // 如果下一步有条件但不满足，跳过
      return getNextStep(workflowType, nextStep.id, userData);
    }
    
    return nextStep;
  };
  
  const continueWorkflow = (workflowType: keyof typeof USER_WORKFLOWS, currentStepId: string, userData: UserData) => {
    const nextStep = getNextStep(workflowType, currentStepId, userData);
    if (nextStep) {
      toast.info(`下一步: ${nextStep.title}`, {
        description: nextStep.description,
        action: {
          label: '继续',
          onClick: () => navigate(nextStep.action),
        },
      });
      return nextStep;
    } else {
      toast.success('工作流已完成！', {
        description: '你的求职材料已准备就绪',
      });
      return null;
    }
  };
  
  return {
    startWorkflow,
    getNextStep,
    continueWorkflow,
    workflows: USER_WORKFLOWS,
  };
}

// 智能推荐下一个动作
export function getRecommendedAction(userData: UserData): string | null {
  if (!userData.hasResume) {
    return 'upload_resume';
  }
  
  if (userData.atsScore === undefined) {
    return 'ats_check';
  }
  
  if (userData.atsScore < 60) {
    return 'optimize';
  }
  
  if (userData.lastAction === 'optimized_resume') {
    return 'select_template';
  }
  
  return null;
}
