/**
 * AI 面试设置组件
 * AI Interview Settings Component
 * 
 * 负责面试类别和难度选择
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Briefcase, Code, Layers, MessageCircle, Zap } from 'lucide-react';

interface InterviewSettingsProps {
  category: string;
  difficulty: string;
  questionCount: number;
  isEnglish: boolean;
  onCategoryChange: (category: string) => void;
  onDifficultyChange: (difficulty: string) => void;
  onQuestionCountChange: (count: number) => void;
  onStartInterview: () => void;
}

const interviewCategories = [
  { id: 'behavioral', name: '行为面试', nameEn: 'Behavioral', icon: Briefcase },
  { id: 'technical', name: '技术面试', nameEn: 'Technical', icon: Code },
  { id: 'system-design', name: '系统设计', nameEn: 'System Design', icon: Layers },
  { id: 'culture-fit', name: '文化匹配', nameEn: 'Culture Fit', icon: MessageCircle },
];

const difficultyLevels = [
  { id: 'easy', name: '简单', nameEn: 'Easy', color: 'bg-green-100 text-green-800' },
  { id: 'medium', name: '中等', nameEn: 'Medium', color: 'bg-yellow-100 text-yellow-800' },
  { id: 'hard', name: '困难', nameEn: 'Hard', color: 'bg-red-100 text-red-800' },
];

export function InterviewSettings({
  category,
  difficulty,
  questionCount,
  isEnglish,
  onCategoryChange,
  onDifficultyChange,
  onQuestionCountChange,
  onStartInterview,
}: InterviewSettingsProps) {
  return (
    <div className="space-y-6">
      {/* 类别选择 */}
      <Card>
        <CardHeader>
          <CardTitle>面试类别</CardTitle>
          <CardDescription>选择你想要练习的面试类型</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 gap-3">
            {interviewCategories.map((cat) => {
              const Icon = cat.icon;
              const isSelected = category === cat.id;
              return (
                <Button
                  key={cat.id}
                  variant={isSelected ? 'default' : 'outline'}
                  className={`h-auto py-4 flex flex-col items-center gap-2 ${
                    isSelected ? 'bg-brand-orange hover:bg-brand-orange/90' : ''
                  }`}
                  onClick={() => onCategoryChange(cat.id)}
                >
                  <Icon className="w-6 h-6" />
                  <span>{isEnglish ? cat.nameEn : cat.name}</span>
                </Button>
              );
            })}
          </div>
        </CardContent>
      </Card>

      {/* 难度选择 */}
      <Card>
        <CardHeader>
          <CardTitle>难度等级</CardTitle>
          <CardDescription>选择适合你的难度</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="flex gap-3">
            {difficultyLevels.map((level) => (
              <Button
                key={level.id}
                variant={difficulty === level.id ? 'default' : 'outline'}
                className={`flex-1 ${
                  difficulty === level.id ? level.color : ''
                }`}
                onClick={() => onDifficultyChange(level.id)}
              >
                {isEnglish ? level.nameEn : level.name}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* 问题数量 */}
      <Card>
        <CardHeader>
          <CardTitle>问题数量</CardTitle>
          <CardDescription>选择面试问题数量</CardDescription>
        </CardHeader>
        <CardContent>
          <Select
            value={questionCount.toString()}
            onValueChange={(value) => onQuestionCountChange(parseInt(value))}
          >
            <SelectTrigger>
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="3">3 个问题（快速练习）</SelectItem>
              <SelectItem value="5">5 个问题（标准面试）</SelectItem>
              <SelectItem value="10">10 个问题（完整面试）</SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* 开始按钮 */}
      <Button
        size="lg"
        className="w-full bg-brand-orange hover:bg-brand-orange/90"
        onClick={onStartInterview}
      >
        <Zap className="w-4 h-4 mr-2" />
        开始面试
      </Button>
    </div>
  );
}

export default InterviewSettings;
