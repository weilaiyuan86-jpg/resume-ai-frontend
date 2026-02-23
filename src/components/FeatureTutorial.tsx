/**
 * 功能教程组件
 * Feature Tutorial Component
 * 
 * 功能：
 * - 分步骤教程展示
 * - 支持视频教程
 * - 支持截图展示
 */

import { useState } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { PlayCircle, BookOpen, CheckCircle, ArrowRight } from 'lucide-react';

interface TutorialStep {
  title: string;
  description: string;
  screenshot?: string;
}

interface Tutorial {
  id: string;
  feature: string;
  title: string;
  description: string;
  steps: TutorialStep[];
  videoUrl?: string;
  duration?: string;
}

const tutorials: Tutorial[] = [
  {
    id: 'ats-checker',
    feature: 'ATS 检测',
    title: '如何使用 ATS 简历检测',
    description: '学习如何使用 ATS 检测功能，找出简历中的问题并优化',
    duration: '5 分钟',
    steps: [
      {
        title: '上传简历',
        description: '支持 PDF、Word 格式，大小不超过 5MB。直接拖拽文件到上传区域，或点击选择文件。',
        screenshot: '/tutorials/ats-upload.png',
      },
      {
        title: '查看分析报告',
        description: '查看 28 个维度的详细评分，包括格式兼容性、关键词匹配、内容完整性等。',
        screenshot: '/tutorials/ats-report.png',
      },
      {
        title: '根据建议优化',
        description: '针对每个问题查看具体建议，点击"一键优化"或手动修改简历内容。',
      },
      {
        title: '重新检测',
        description: '优化后重新上传简历，查看分数提升，确保所有问题都已解决。',
      },
    ],
    videoUrl: 'https://www.youtube.com/embed/dQw4w9WgXcQ', // 示例视频
  },
  {
    id: 'resume-editor',
    feature: '简历编辑',
    title: '使用 AI 简历编辑器',
    description: '学习如何使用 AI 编辑器创建专业简历',
    duration: '8 分钟',
    steps: [
      {
        title: '选择模板',
        description: '从 80+ ATS 友好模板中选择适合您行业的模板，支持按行业、风格筛选。',
      },
      {
        title: '填写基本信息',
        description: '输入个人信息、工作经历、教育背景等，系统会实时保存草稿。',
      },
      {
        title: 'AI 智能润色',
        description: '选中需要优化的段落，点击"AI 润色"，系统会基于 STAR 法则优化描述。',
      },
      {
        title: '导出简历',
        description: '完成编辑后，导出为 PDF 格式，确保格式在 ATS 系统中正确解析。',
      },
    ],
  },
  {
    id: 'ai-interview',
    feature: 'AI 面试',
    title: 'AI 模拟面试练习',
    description: '与 AI 进行真实面试场景练习',
    duration: '10 分钟',
    steps: [
      {
        title: '选择面试类型',
        description: '选择行为面试、技术面试或案例面试，也可以自定义面试类型。',
      },
      {
        title: '开始面试',
        description: '系统会提出问题，您可以选择文字、语音或视频方式回答。',
      },
      {
        title: '获取反馈',
        description: '回答后 AI 会立即给出评分和反馈，包括内容完整性、逻辑结构、表达清晰度等。',
      },
      {
        title: '查看历史记录',
        description: '在历史记录中查看所有面试练习，追踪进步情况。',
      },
    ],
  },
];

interface FeatureTutorialProps {
  feature?: string;
  inline?: boolean;
}

export function FeatureTutorial({ feature, inline }: FeatureTutorialProps) {
  const [selectedTutorial, setSelectedTutorial] = useState<Tutorial | null>(null);
  
  const tutorial = feature ? tutorials.find(t => t.feature === feature) : null;
  
  if (!tutorial && !feature) {
    // 显示所有教程列表
    return (
      <div className={inline ? '' : 'max-w-6xl mx-auto p-6'}>
        <div className="mb-6">
          <h2 className="text-2xl font-bold mb-2">功能教程</h2>
          <p className="text-muted-foreground">
            学习如何使用 EvalShare 的各项功能，提升求职成功率
          </p>
        </div>
        
        <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
          {tutorials.map((t) => (
            <TutorialCard
              key={t.id}
              tutorial={t}
              onSelect={() => setSelectedTutorial(t)}
            />
          ))}
        </div>
        
        {selectedTutorial && (
          <TutorialDialog
            tutorial={selectedTutorial}
            open={!!selectedTutorial}
            onOpenChange={(open) => !open && setSelectedTutorial(null)}
          />
        )}
      </div>
    );
  }
  
  if (!tutorial) return null;
  
  return (
    <div className="my-6">
      <Dialog>
        <DialogTrigger asChild>
          <Button variant="outline" className="gap-2">
            <BookOpen className="w-4 h-4" />
            查看使用教程
          </Button>
        </DialogTrigger>
        <DialogContent className="max-w-3xl max-h-[80vh] overflow-y-auto">
          <TutorialDialog tutorial={tutorial} open={true} onOpenChange={() => {}} />
        </DialogContent>
      </Dialog>
    </div>
  );
}

function TutorialCard({ tutorial, onSelect }: { tutorial: Tutorial; onSelect: () => void }) {
  return (
    <Card className="cursor-pointer hover:shadow-lg transition-shadow" onClick={onSelect}>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="w-12 h-12 rounded-lg bg-primary/10 flex items-center justify-center">
            <BookOpen className="w-6 h-6 text-primary" />
          </div>
          {tutorial.videoUrl && (
            <Badge variant="secondary" className="gap-1">
              <PlayCircle className="w-3 h-3" />
              视频
            </Badge>
          )}
        </div>
        <CardTitle className="mt-4">{tutorial.title}</CardTitle>
        <CardDescription>{tutorial.description}</CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between">
          <span className="text-sm text-muted-foreground">
            {tutorial.steps.length} 个步骤 · {tutorial.duration}
          </span>
          <Button size="sm" variant="ghost" className="gap-1">
            开始学习
            <ArrowRight className="w-3 h-3" />
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

function TutorialDialog({ tutorial, open, onOpenChange }: { 
  tutorial: Tutorial; 
  open: boolean; 
  onOpenChange: (open: boolean) => void;
}) {
  const [currentStep, setCurrentStep] = useState(0);
  
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-3xl">
        <DialogHeader>
          <DialogTitle>{tutorial.title}</DialogTitle>
        </DialogHeader>
        
        <div className="space-y-6">
          {/* 视频教程 */}
          {tutorial.videoUrl && currentStep === 0 && (
            <div className="aspect-video rounded-lg overflow-hidden bg-black">
              <iframe
                src={tutorial.videoUrl}
                title={tutorial.title}
                className="w-full h-full"
                allow="accelerometer; autoplay; clipboard-write; encrypted-media; gyroscope; picture-in-picture"
                allowFullScreen
              />
            </div>
          )}
          
          {/* 步骤导航 */}
          <div className="flex items-center gap-2 overflow-x-auto py-2">
            {tutorial.steps.map((_, index) => (
              <button
                key={index}
                onClick={() => setCurrentStep(index)}
                className={`
                  flex-shrink-0 w-8 h-8 rounded-full flex items-center justify-center
                  ${index === currentStep 
                    ? 'bg-primary text-primary-foreground' 
                    : 'bg-muted text-muted-foreground'}
                `}
              >
                {index < currentStep ? (
                  <CheckCircle className="w-4 h-4" />
                ) : (
                  index + 1
                )}
              </button>
            ))}
          </div>
          
          {/* 步骤内容 */}
          {tutorial.videoUrl && currentStep > 0 && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-lg">
                  步骤 {currentStep}: {tutorial.steps[currentStep - 1].title}
                </h4>
                <p className="text-muted-foreground mt-2">
                  {tutorial.steps[currentStep - 1].description}
                </p>
              </div>
              
              {tutorial.steps[currentStep - 1].screenshot && (
                <img
                  src={tutorial.steps[currentStep - 1].screenshot}
                  alt={tutorial.steps[currentStep - 1].title}
                  className="rounded-lg border"
                />
              )}
            </div>
          )}
          
          {!tutorial.videoUrl && (
            <div className="space-y-4">
              <div>
                <h4 className="font-bold text-lg">
                  步骤 {currentStep + 1}: {tutorial.steps[currentStep].title}
                </h4>
                <p className="text-muted-foreground mt-2">
                  {tutorial.steps[currentStep].description}
                </p>
              </div>
              
              {tutorial.steps[currentStep].screenshot && (
                <img
                  src={tutorial.steps[currentStep].screenshot}
                  alt={tutorial.steps[currentStep].title}
                  className="rounded-lg border"
                />
              )}
            </div>
          )}
          
          {/* 导航按钮 */}
          <div className="flex justify-between pt-4 border-t">
            <Button
              variant="outline"
              onClick={() => setCurrentStep(Math.max(0, currentStep - 1))}
              disabled={currentStep === 0}
            >
              上一步
            </Button>
            {currentStep < tutorial.steps.length ? (
              <Button onClick={() => setCurrentStep(currentStep + 1)}>
                {currentStep === tutorial.steps.length - 1 ? '完成' : '下一步'}
              </Button>
            ) : (
              <Button onClick={() => onOpenChange(false)}>
                完成学习
              </Button>
            )}
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default FeatureTutorial;
