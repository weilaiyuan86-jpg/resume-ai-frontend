/**
 * AI 面试回答组件
 * AI Interview Answer Component
 * 
 * 负责录音、文字输入和回答管理
 */

import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { Card, CardContent } from '@/components/ui/card';
import { Progress } from '@/components/ui/progress';
import {
  Mic,
  MicOff,
  Pause,
  SkipForward,
} from 'lucide-react';

interface InterviewAnswerPanelProps {
  isRecording: boolean;
  isPaused: boolean;
  recordingTime: number;
  textAnswer: string;
  inputMode: 'voice' | 'text';
  onToggleRecording: () => void;
  onPauseRecording: () => void;
  onTextAnswerChange: (text: string) => void;
  onSubmitAnswer: () => void;
  onSkipQuestion: () => void;
  canSubmit: boolean;
}

export function InterviewAnswerPanel({
  isRecording,
  isPaused,
  recordingTime,
  textAnswer,
  inputMode,
  onToggleRecording,
  onPauseRecording,
  onTextAnswerChange,
  onSubmitAnswer,
  onSkipQuestion,
  canSubmit,
}: InterviewAnswerPanelProps) {
  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}:${secs.toString().padStart(2, '0')}`;
  };

  return (
    <Card className="mb-6">
      <CardContent className="pt-6 space-y-4">
        {/* 录音模式 */}
        {inputMode === 'voice' && (
          <div className="text-center space-y-4">
            <div className="text-4xl font-bold text-brand-orange">
              {formatTime(recordingTime)}
            </div>
            <div className="flex items-center justify-center gap-4">
              <Button
                size="lg"
                variant={isRecording ? 'destructive' : 'default'}
                onClick={onToggleRecording}
                className="w-32"
              >
                {isRecording ? (
                  <>
                    <MicOff className="w-4 h-4 mr-2" />
                    停止
                  </>
                ) : (
                  <>
                    <Mic className="w-4 h-4 mr-2" />
                    开始录音
                  </>
                )}
              </Button>
              {isRecording && (
                <Button
                  size="lg"
                  variant="outline"
                  onClick={onPauseRecording}
                >
                  {isPaused ? (
                    <>
                      <Mic className="w-4 h-4 mr-2" />
                      继续
                    </>
                  ) : (
                    <>
                      <Pause className="w-4 h-4 mr-2" />
                      暂停
                    </>
                  )}
                </Button>
              )}
            </div>
            {isRecording && (
              <Progress value={(recordingTime / 180) * 100} className="max-w-md mx-auto" />
            )}
          </div>
        )}

        {/* 文字模式 */}
        {inputMode === 'text' && (
          <div className="space-y-4">
            <Textarea
              placeholder="请输入您的回答..."
              value={textAnswer}
              onChange={(e) => onTextAnswerChange(e.target.value)}
              className="min-h-[200px]"
            />
            <div className="flex items-center justify-between text-sm text-muted-foreground">
              <span>{textAnswer.length} 字</span>
              <span>建议 200-500 字</span>
            </div>
          </div>
        )}

        {/* 操作按钮 */}
        <div className="flex items-center justify-between pt-4 border-t">
          <Button
            variant="outline"
            onClick={onSkipQuestion}
          >
            <SkipForward className="w-4 h-4 mr-2" />
            跳过
          </Button>
          <Button
            onClick={onSubmitAnswer}
            disabled={!canSubmit}
            className="bg-brand-orange hover:bg-brand-orange/90"
          >
            提交回答
          </Button>
        </div>
      </CardContent>
    </Card>
  );
}

export default InterviewAnswerPanel;
