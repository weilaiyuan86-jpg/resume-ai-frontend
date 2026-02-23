/**
 * AI 面试历史页面
 * AI Interview History Page
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query';
import { Button } from '@/components/ui/button';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from '@/components/ui/table';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { toast } from 'sonner';
import {
  ArrowLeft,
  FileText,
  TrendingUp,
  Award,
  Clock,
  Trash2,
  Eye,
  Calendar,
  Target,
  Brain,
  Users,
  Code,
  MessageSquare,
} from 'lucide-react';
import { interviewApi, type InterviewSession } from '@/lib/interviewApi';
import {
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  RadarChart,
  PolarGrid,
  PolarAngleAxis,
  PolarRadiusAxis,
  Radar,
} from 'recharts';

const categoryIcons: Record<string, React.ElementType> = {
  Behavioral: Users,
  Technical: Code,
  'Project Experience': FileText,
  Motivation: Target,
  Career: TrendingUp,
  Leadership: Award,
  'Problem Solving': Brain,
  'Company Knowledge': MessageSquare,
};

const categoryNames: Record<string, string> = {
  Behavioral: '行为面试',
  Technical: '技术面试',
  'Project Experience': '项目经验',
  Motivation: '求职动机',
  Career: '职业规划',
  Leadership: '领导力',
  'Problem Solving': '问题解决',
  'Company Knowledge': '公司了解',
};

export default function InterviewHistory() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const [selectedSession, setSelectedSession] = useState<InterviewSession | null>(null);
  const [showDetailDialog, setShowDetailDialog] = useState(false);

  // 获取面试历史
  const { data: historyData, isLoading } = useQuery({
    queryKey: ['interview-history'],
    queryFn: () => interviewApi.getHistory({ limit: 50 }),
  });

  // 获取统计数据
  const { data: statsData } = useQuery({
    queryKey: ['interview-stats'],
    queryFn: () => interviewApi.getStats(),
  });

  // 删除会话
  const deleteMutation = useMutation({
    mutationFn: (sessionId: string) => interviewApi.deleteSession(sessionId),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['interview-history'] });
      queryClient.invalidateQueries({ queryKey: ['interview-stats'] });
      toast.success('记录已删除');
    },
    onError: () => {
      toast.error('删除失败');
    },
  });

  const sessions = historyData?.sessions || [];
  const stats = statsData;

  const getScoreColor = (score: number) => {
    if (score >= 80) return 'text-green-600 bg-green-50';
    if (score >= 70) return 'text-blue-600 bg-blue-50';
    if (score >= 60) return 'text-yellow-600 bg-yellow-50';
    return 'text-red-600 bg-red-50';
  };

  const getScoreLabel = (score: number) => {
    if (score >= 80) return '优秀';
    if (score >= 70) return '良好';
    if (score >= 60) return '中等';
    return '需改进';
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="border-b">
        <div className="max-w-7xl mx-auto px-4 py-4">
          <div className="flex items-center gap-4">
            <Button variant="ghost" size="icon" onClick={() => navigate('/ai-interview')}>
              <ArrowLeft className="w-5 h-5" />
            </Button>
            <div>
              <h1 className="text-2xl font-bold">AI 面试历史</h1>
              <p className="text-sm text-muted-foreground">
                查看你的面试练习记录和进步轨迹
              </p>
            </div>
          </div>
        </div>
      </div>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {/* 统计卡片 */}
        {stats && (
          <div className="grid grid-cols-2 md:grid-cols-5 gap-4 mb-8">
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-primary">
                    {stats.overall.totalSessions}
                  </div>
                  <div className="text-sm text-muted-foreground">总会话数</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-green-600">
                    {stats.overall.avgScore.toFixed(0)}
                  </div>
                  <div className="text-sm text-muted-foreground">平均分</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-blue-600">
                    {stats.overall.bestScore}
                  </div>
                  <div className="text-sm text-muted-foreground">最高分</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-purple-600">
                    {stats.overall.completedSessions}
                  </div>
                  <div className="text-sm text-muted-foreground">已完成</div>
                </div>
              </CardContent>
            </Card>
            <Card>
              <CardContent className="pt-6">
                <div className="text-center">
                  <div className="text-3xl font-bold text-orange-600">
                    {Math.round(stats.overall.totalDuration / 60)}
                  </div>
                  <div className="text-sm text-muted-foreground">总分钟</div>
                </div>
              </CardContent>
            </Card>
          </div>
        )}

        {/* 图表 */}
        <Tabs defaultValue="trend" className="mb-8">
          <TabsList>
            <TabsTrigger value="trend">进步趋势</TabsTrigger>
            <TabsTrigger value="category">类别分析</TabsTrigger>
          </TabsList>

          <TabsContent value="trend">
            <Card>
              <CardHeader>
                <CardTitle>最近 7 天面试趋势</CardTitle>
                <CardDescription>查看你的面试练习频率和平均分变化</CardDescription>
              </CardHeader>
              <CardContent>
                {stats?.trend && stats.trend.length > 0 ? (
                  <ResponsiveContainer width="100%" height={300}>
                    <LineChart data={stats.trend}>
                      <CartesianGrid strokeDasharray="3 3" />
                      <XAxis dataKey="date" />
                      <YAxis />
                      <Tooltip />
                      <Line
                        type="monotone"
                        dataKey="avgScore"
                        stroke="#8884d8"
                        strokeWidth={2}
                        name="平均分"
                      />
                      <Line
                        type="monotone"
                        dataKey="count"
                        stroke="#82ca9d"
                        strokeWidth={2}
                        name="练习次数"
                      />
                    </LineChart>
                  </ResponsiveContainer>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    暂无数据，开始第一次面试练习吧
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="category">
            <Card>
              <CardHeader>
                <CardTitle>类别掌握度分析</CardTitle>
                <CardDescription>不同面试类别的表现对比</CardDescription>
              </CardHeader>
              <CardContent>
                {stats?.byCategory && stats.byCategory.length > 0 ? (
                  <div className="grid md:grid-cols-2 gap-6">
                    {/* 雷达图 */}
                    <ResponsiveContainer width="100%" height={300}>
                      <RadarChart data={stats.byCategory}>
                        <PolarGrid />
                        <PolarAngleAxis dataKey="category" />
                        <PolarRadiusAxis angle={30} domain={[0, 100]} />
                        <Radar
                          name="平均分"
                          dataKey="avgScore"
                          stroke="#8884d8"
                          fill="#8884d8"
                          fillOpacity={0.6}
                        />
                      </RadarChart>
                    </ResponsiveContainer>

                    {/* 列表 */}
                    <div className="space-y-3">
                      {stats.byCategory
                        .sort((a, b) => b.avgScore - a.avgScore)
                        .map((cat) => {
                          const Icon = categoryIcons[cat.category] || FileText;
                          return (
                            <div
                              key={cat.category}
                              className="flex items-center justify-between p-3 border rounded-lg"
                            >
                              <div className="flex items-center gap-3">
                                <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                                  <Icon className="w-5 h-5 text-primary" />
                                </div>
                                <div>
                                  <div className="font-medium">
                                    {categoryNames[cat.category] || cat.category}
                                  </div>
                                  <div className="text-sm text-muted-foreground">
                                    {cat.count} 次练习
                                  </div>
                                </div>
                              </div>
                              <div className="text-right">
                                <div
                                  className={`text-lg font-bold ${getScoreColor(cat.avgScore).split(' ')[0]}`}
                                >
                                  {cat.avgScore.toFixed(0)}
                                </div>
                                <div className="text-xs text-muted-foreground">
                                  {getScoreLabel(cat.avgScore)}
                                </div>
                              </div>
                            </div>
                          );
                        })}
                    </div>
                  </div>
                ) : (
                  <div className="text-center py-12 text-muted-foreground">
                    暂无数据，开始第一次面试练习吧
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>

        {/* 历史列表 */}
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between">
              <div>
                <CardTitle>面试记录</CardTitle>
                <CardDescription>
                  共 {sessions.length} 条记录
                </CardDescription>
              </div>
              <Button onClick={() => navigate('/ai-interview')}>
                开始新面试
              </Button>
            </div>
          </CardHeader>
          <CardContent>
            {isLoading ? (
              <div className="text-center py-12 text-muted-foreground">
                加载中...
              </div>
            ) : sessions.length === 0 ? (
              <div className="text-center py-12 text-muted-foreground">
                暂无面试记录
              </div>
            ) : (
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>日期</TableHead>
                    <TableHead>类别</TableHead>
                    <TableHead>模式</TableHead>
                    <TableHead>问题数</TableHead>
                    <TableHead>时长</TableHead>
                    <TableHead>得分</TableHead>
                    <TableHead>状态</TableHead>
                    <TableHead>操作</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {sessions.map((session) => (
                    <TableRow key={session.id}>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Calendar className="w-4 h-4 text-muted-foreground" />
                          {new Date(session.createdAt).toLocaleDateString('zh-CN')}
                        </div>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          {(() => {
                            const Icon =
                              categoryIcons[session.category] || FileText;
                            return (
                              <Icon className="w-4 h-4 text-muted-foreground" />
                            );
                          })()}
                          {categoryNames[session.category] || session.category}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge variant="outline">
                          {session.mode === 'practice'
                            ? '练习'
                            : session.mode === 'mock'
                            ? '模拟'
                            : '压力'}
                        </Badge>
                      </TableCell>
                      <TableCell>{session.questionsCount}</TableCell>
                      <TableCell>
                        <div className="flex items-center gap-1">
                          <Clock className="w-4 h-4 text-muted-foreground" />
                          {Math.round(session.totalDuration / 60)} 分钟
                        </div>
                      </TableCell>
                      <TableCell>
                        <div
                          className={`inline-flex items-center px-2 py-1 rounded-full text-sm font-medium ${getScoreColor(session.overallScore)}`}
                        >
                          {session.overallScore}
                        </div>
                      </TableCell>
                      <TableCell>
                        <Badge
                          variant={session.completed ? 'default' : 'secondary'}
                          className="bg-green-600"
                        >
                          {session.completed ? '已完成' : '进行中'}
                        </Badge>
                      </TableCell>
                      <TableCell>
                        <div className="flex items-center gap-2">
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => {
                              setSelectedSession(session);
                              setShowDetailDialog(true);
                            }}
                          >
                            <Eye className="w-4 h-4" />
                          </Button>
                          <Button
                            variant="ghost"
                            size="icon"
                            onClick={() => deleteMutation.mutate(session.id)}
                          >
                            <Trash2 className="w-4 h-4 text-red-600" />
                          </Button>
                        </div>
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            )}
          </CardContent>
        </Card>
      </main>

      {/* 详情对话框 */}
      <Dialog open={showDetailDialog} onOpenChange={setShowDetailDialog}>
        <DialogContent className="max-w-2xl">
          <DialogHeader>
            <DialogTitle>面试详情</DialogTitle>
          </DialogHeader>
          {selectedSession && (
            <div className="space-y-4">
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <div className="text-sm text-muted-foreground">类别</div>
                  <div className="font-medium">
                    {categoryNames[selectedSession.category] ||
                      selectedSession.category}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">得分</div>
                  <div
                    className={`text-2xl font-bold ${getScoreColor(selectedSession.overallScore).split(' ')[0]}`}
                  >
                    {selectedSession.overallScore}
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">时长</div>
                  <div className="font-medium">
                    {Math.round(selectedSession.totalDuration / 60)} 分钟
                  </div>
                </div>
                <div>
                  <div className="text-sm text-muted-foreground">问题数</div>
                  <div className="font-medium">{selectedSession.questionsCount}</div>
                </div>
              </div>
              <div className="pt-4 border-t">
                <Button
                  className="w-full"
                  onClick={() => {
                    setShowDetailDialog(false);
                    navigate(`/ai-interview?review=${selectedSession.id}`);
                  }}
                >
                  查看完整报告
                </Button>
              </div>
            </div>
          )}
        </DialogContent>
      </Dialog>
    </div>
  );
}
