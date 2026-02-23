/**
 * AI 面试问题组件
 * AI Interview Questions Component
 * 
 * 负责显示和管理面试问题
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Lightbulb, Brain, Briefcase, Code, MessageCircle, Layers } from 'lucide-react';

interface InterviewQuestion {
  id: string;
  question: string;
  questionEn?: string | null;
  category: string;
  difficulty: 'easy' | 'medium' | 'hard';
  hints: string[];
  sampleAnswer?: string | null;
}

interface InterviewQuestionsProps {
  questions: InterviewQuestion[];
  currentQuestionIndex: number;
  isEnglish: boolean;
}

export function InterviewQuestions({ questions, currentQuestionIndex, isEnglish }: InterviewQuestionsProps) {
  const currentQuestion = questions[currentQuestionIndex];

  if (!currentQuestion) {
    return null;
  }

  const difficultyColors = {
    easy: 'bg-green-100 text-green-800',
    medium: 'bg-yellow-100 text-yellow-800',
    hard: 'bg-red-100 text-red-800',
  };

  const categoryIcons: Record<string, React.ComponentType<{ className?: string }>> = {
    behavioral: Briefcase,
    technical: Code,
    'system-design': Layers,
    'culture-fit': MessageCircle,
    default: Brain,
  };

  const CategoryIcon = categoryIcons[currentQuestion.category] || categoryIcons.default;

  return (
    <Card className="mb-6">
      <CardHeader>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-2">
            <CategoryIcon className="w-5 h-5 text-brand-orange" />
            <Badge variant="outline" className="capitalize">
              {currentQuestion.category.replace('-', ' ')}
            </Badge>
          </div>
          <Badge className={difficultyColors[currentQuestion.difficulty]}>
            {currentQuestion.difficulty === 'easy' && '简单'}
            {currentQuestion.difficulty === 'medium' && '中等'}
            {currentQuestion.difficulty === 'hard' && '困难'}
          </Badge>
        </div>
        <CardTitle className="text-xl">
          {isEnglish && currentQuestion.questionEn
            ? currentQuestion.questionEn
            : currentQuestion.question}
        </CardTitle>
        <CardDescription>
          问题 {currentQuestionIndex + 1} / {questions.length}
        </CardDescription>
      </CardHeader>
      <CardContent>
        {currentQuestion.hints.length > 0 && (
          <div className="bg-amber-50 border border-amber-200 rounded-lg p-4">
            <div className="flex items-center gap-2 text-amber-800 mb-2">
              <Lightbulb className="w-4 h-4" />
              <span className="font-medium">提示</span>
            </div>
            <ul className="space-y-1 text-sm text-amber-700">
              {currentQuestion.hints.map((hint, index) => (
                <li key={index}>• {hint}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

export default InterviewQuestions;
