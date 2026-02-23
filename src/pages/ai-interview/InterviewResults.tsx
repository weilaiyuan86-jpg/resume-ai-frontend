/**
 * AI 面试结果组件
 * AI Interview Results Component
 * 
 * 负责显示面试报告和评分
 */

import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  CheckCircle2,
  AlertCircle,
  Download,
  Share2,
  RotateCcw,
} from 'lucide-react';

interface InterviewReport {
  overallScore: number;
  totalDuration: number;
  strengths: string[];
  improvements: string[];
}

interface InterviewResultsProps {
  report: InterviewReport | null;
  onRestart: () => void;
}

export function InterviewResults({ report, onRestart }: InterviewResultsProps) {
  if (!report) {
    return null;
  }

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600';
    if (score >= 60) return 'text-yellow-600';
    return 'text-red-600';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return '优秀';
    if (score >= 60) return '良好';
    if (score >= 40) return '一般';
    return '需改进';
  };

  const formatDuration = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins}分${secs}秒`;
  };

  return (
    <div className="space-y-6">
      {/* 总体评分 */}
      <Card className="bg-gradient-to-br from-brand-orange/10 to-brand-orange/5">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl">面试完成！</CardTitle>
          <CardDescription>
            总时长：{formatDuration(report.totalDuration)}
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="text-center">
            <div className={`text-6xl font-bold ${getScoreColor(report.overallScore)} mb-2`}>
              {report.overallScore}
            </div>
            <Badge className="text-lg px-4 py-2">
              {getScoreLabel(report.overallScore)}
            </Badge>
          </div>
        </CardContent>
      </Card>

      {/* 优势 */}
      {report.strengths.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <CheckCircle2 className="w-5 h-5 text-green-600" />
              <CardTitle>你的优势</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.strengths.map((strength, index) => (
                <li key={index} className="flex items-start gap-2">
                  <CheckCircle2 className="w-4 h-4 text-green-600 mt-0.5 flex-shrink-0" />
                  <span>{strength}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* 改进建议 */}
      {report.improvements.length > 0 && (
        <Card>
          <CardHeader>
            <div className="flex items-center gap-2">
              <AlertCircle className="w-5 h-5 text-amber-600" />
              <CardTitle>改进建议</CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            <ul className="space-y-2">
              {report.improvements.map((improvement, index) => (
                <li key={index} className="flex items-start gap-2">
                  <AlertCircle className="w-4 h-4 text-amber-600 mt-0.5 flex-shrink-0" />
                  <span>{improvement}</span>
                </li>
              ))}
            </ul>
          </CardContent>
        </Card>
      )}

      {/* 操作按钮 */}
      <div className="flex items-center justify-center gap-4">
        <Button onClick={onRestart} variant="outline">
          <RotateCcw className="w-4 h-4 mr-2" />
          重新面试
        </Button>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          下载报告
        </Button>
        <Button variant="outline">
          <Share2 className="w-4 h-4 mr-2" />
          分享结果
        </Button>
      </div>
    </div>
  );
}

export default InterviewResults;
