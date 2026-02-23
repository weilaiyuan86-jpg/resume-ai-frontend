/**
 * 管理后台 - 数据分析页面
 * Analytics Dashboard
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Badge } from '@/components/ui/badge';
import {
  TrendingUp,
  Users,
  FileText,
  DollarSign,
  Activity,
  ArrowUpRight,
  ArrowDownRight,
} from 'lucide-react';

interface AnalyticsData {
  users: {
    total: number;
    newToday: number;
    activeToday: number;
    growth: number;
  };
  features: {
    atsChecks: number;
    resumeEdits: number;
    coverLetters: number;
    aiInterviews: number;
  };
  revenue: {
    today: number;
    thisMonth: number;
    growth: number;
  };
  conversion: {
    rate: number;
    freeToPro: number;
    trialToPro: number;
  };
}

export default function AnalyticsDashboard() {
  const [data, setData] = useState<AnalyticsData | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    // 模拟数据（实际应从 API 获取）
    setTimeout(() => {
      setData({
        users: {
          total: 12847,
          newToday: 128,
          activeToday: 342,
          growth: 12.5,
        },
        features: {
          atsChecks: 1247,
          resumeEdits: 892,
          coverLetters: 456,
          aiInterviews: 234,
        },
        revenue: {
          today: 2847,
          thisMonth: 48920,
          growth: 8.3,
        },
        conversion: {
          rate: 4.2,
          freeToPro: 3.8,
          trialToPro: 12.5,
        },
      });
      setLoading(false);
    }, 1000);
  }, []);

  if (loading || !data) {
    return <div className="animate-pulse space-y-4">加载中...</div>;
  }

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <h1 className="text-2xl font-bold">数据分析</h1>
        <Badge variant="outline">实时更新</Badge>
      </div>

      {/* 核心指标 */}
      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <MetricCard
          title="总用户数"
          value={data.users.total.toLocaleString()}
          trend={data.users.growth}
          icon={Users}
        />
        <MetricCard
          title="今日新增"
          value={data.users.newToday.toLocaleString()}
          subValue={`${data.users.activeToday} 活跃`}
          icon={Activity}
        />
        <MetricCard
          title="今日收入"
          value={`$${data.revenue.today.toLocaleString()}`}
          subValue={`本月 $${data.revenue.thisMonth.toLocaleString()}`}
          trend={data.revenue.growth}
          icon={DollarSign}
        />
        <MetricCard
          title="转化率"
          value={`${data.conversion.rate}%`}
          subValue={`免费→付费 ${data.conversion.freeToPro}%`}
          icon={TrendingUp}
        />
      </div>

      {/* 功能使用统计 */}
      <Tabs defaultValue="overview" className="space-y-4">
        <TabsList>
          <TabsTrigger value="overview">总览</TabsTrigger>
          <TabsTrigger value="features">功能使用</TabsTrigger>
          <TabsTrigger value="conversion">转化分析</TabsTrigger>
          <TabsTrigger value="retention">留存分析</TabsTrigger>
        </TabsList>

        <TabsContent value="overview" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>功能使用统计</CardTitle>
              <CardDescription>今日各功能使用情况</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
                <FeatureStat
                  name="ATS 检测"
                  value={data.features.atsChecks}
                  icon={FileText}
                />
                <FeatureStat
                  name="简历编辑"
                  value={data.features.resumeEdits}
                  icon={FileText}
                />
                <FeatureStat
                  name="求职信"
                  value={data.features.coverLetters}
                  icon={FileText}
                />
                <FeatureStat
                  name="AI 面试"
                  value={data.features.aiInterviews}
                  icon={FileText}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="features" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>功能使用趋势</CardTitle>
              <CardDescription>最近 7 天功能使用情况</CardDescription>
            </CardHeader>
            <CardContent>
              {/* 这里可以添加图表组件 */}
              <div className="h-64 bg-muted rounded-lg flex items-center justify-center">
                图表区域（可使用 Recharts）
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="conversion" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>转化漏斗</CardTitle>
              <CardDescription>用户转化路径分析</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <ConversionStep
                  step="访问用户"
                  count={10000}
                  percentage={100}
                />
                <ConversionStep
                  step="注册用户"
                  count={3500}
                  percentage={35}
                />
                <ConversionStep
                  step="试用用户"
                  count={1200}
                  percentage={12}
                />
                <ConversionStep
                  step="付费用户"
                  count={420}
                  percentage={4.2}
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        <TabsContent value="retention" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>用户留存</CardTitle>
              <CardDescription>不同时间段的用户留存率</CardDescription>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                <RetentionStat day="1 日留存" rate={65} />
                <RetentionStat day="7 日留存" rate={42} />
                <RetentionStat day="30 日留存" rate={28} />
                <RetentionStat day="90 日留存" rate={18} />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}

/**
 * 指标卡片组件
 */
interface MetricCardProps {
  title: string;
  value: string;
  subValue?: string;
  trend?: number;
  icon: React.ElementType;
}

function MetricCard({ title, value, subValue, trend, icon: Icon }: MetricCardProps) {
  return (
    <Card>
      <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
        <CardTitle className="text-sm font-medium">{title}</CardTitle>
        <Icon className="w-4 h-4 text-muted-foreground" />
      </CardHeader>
      <CardContent>
        <div className="text-2xl font-bold">{value}</div>
        {subValue && <p className="text-xs text-muted-foreground mt-1">{subValue}</p>}
        {trend !== undefined && (
          <div className={`flex items-center mt-1 text-xs ${trend >= 0 ? 'text-green-600' : 'text-red-600'}`}>
            {trend >= 0 ? <ArrowUpRight className="w-3 h-3" /> : <ArrowDownRight className="w-3 h-3" />}
            <span className="ml-1">{Math.abs(trend)}%</span>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * 功能统计组件
 */
interface FeatureStatProps {
  name: string;
  value: number;
  icon: React.ElementType;
}

function FeatureStat({ name, value, icon: Icon }: FeatureStatProps) {
  return (
    <div className="flex items-center gap-3 p-4 bg-muted rounded-lg">
      <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center">
        <Icon className="w-5 h-5 text-brand-orange" />
      </div>
      <div>
        <p className="text-sm font-medium">{name}</p>
        <p className="text-lg font-bold">{value.toLocaleString()}</p>
      </div>
    </div>
  );
}

/**
 * 转化步骤组件
 */
interface ConversionStepProps {
  step: string;
  count: number;
  percentage: number;
}

function ConversionStep({ step, count, percentage }: ConversionStepProps) {
  return (
    <div className="space-y-2">
      <div className="flex items-center justify-between text-sm">
        <span className="font-medium">{step}</span>
        <span className="text-muted-foreground">
          {count.toLocaleString()} ({percentage}%)
        </span>
      </div>
      <div className="h-2 bg-muted rounded-full overflow-hidden">
        <div
          className="h-full bg-brand-orange transition-all"
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  );
}

/**
 * 留存统计组件
 */
interface RetentionStatProps {
  day: string;
  rate: number;
}

function RetentionStat({ day, rate }: RetentionStatProps) {
  return (
    <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
      <span className="font-medium">{day}</span>
      <div className="flex items-center gap-2">
        <div className="h-2 w-32 bg-muted-foreground/20 rounded-full overflow-hidden">
          <div
            className="h-full bg-green-600"
            style={{ width: `${rate}%` }}
          />
        </div>
        <span className="text-sm font-medium w-12 text-right">{rate}%</span>
      </div>
    </div>
  );
}
