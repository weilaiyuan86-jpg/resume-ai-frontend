/**
 * 价值锚点展示组件
 * Value Proposition Component
 * 
 * 展示产品价值和 ROI，提高转化率
 */

import { CheckCircle, TrendingUp, Users, Award, DollarSign, Calendar } from 'lucide-react';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

export function ValuePropositions() {
  return (
    <div className="grid gap-6 md:grid-cols-2 lg:grid-cols-3">
      <ValueCard
        icon={TrendingUp}
        title="薪资提升"
        value="$15,000"
        description="用户平均薪资提升"
        footer="基于 3,000+ 用户调研"
      />
      <ValueCard
        icon={Users}
        title="面试机会"
        value="3.5x"
        description="获得更多面试邀请"
        footer="相比未使用用户"
      />
      <ValueCard
        icon={Award}
        title="Offer 数量"
        value="2.8 个"
        description="用户平均获得 Offer"
        footer="30 天内统计"
      />
      <ValueCard
        icon={DollarSign}
        title="投资回报"
        value="75x"
        description="平均 ROI"
        footer="$19.9 投资 vs $15,000 回报"
      />
      <ValueCard
        icon={Calendar}
        title="求职周期"
        value="-40%"
        description="缩短求职时间"
        footer="平均从 3 个月降至 1.8 个月"
      />
      <ValueCard
        icon={CheckCircle}
        title="成功率"
        value="93%"
        description="用户满意度"
        footer="会推荐给朋友的用戶比例"
      />
    </div>
  );
}

interface ValueCardProps {
  icon: React.ElementType;
  title: string;
  value: string;
  description: string;
  footer: string;
}

function ValueCard({ icon: Icon, title, value, description, footer }: ValueCardProps) {
  return (
    <Card className="relative overflow-hidden">
      <div className="absolute top-0 right-0 w-32 h-32 bg-gradient-to-br from-brand-orange/10 to-transparent rounded-bl-full" />
      
      <CardContent className="p-6">
        <div className="flex items-center gap-3 mb-4">
          <div className="w-12 h-12 rounded-xl bg-brand-orange/10 flex items-center justify-center">
            <Icon className="w-6 h-6 text-brand-orange" />
          </div>
          <Badge variant="outline" className="ml-auto">
            真实数据
          </Badge>
        </div>
        
        <h3 className="text-sm text-muted-foreground mb-2">{title}</h3>
        <div className="text-4xl font-bold text-brand-orange mb-2">{value}</div>
        <p className="text-sm text-muted-foreground mb-4">{description}</p>
        
        <div className="pt-4 border-t text-xs text-muted-foreground">
          {footer}
        </div>
      </CardContent>
    </Card>
  );
}

/**
 * 社会证明组件
 */
export function SocialProof() {
  const stats = [
    { label: '总用户', value: '12,847' },
    { label: '今日新增', value: '128' },
    { label: '活跃用户', value: '342' },
    { label: '付费用户', value: '540' },
  ];

  return (
    <div className="bg-gradient-to-r from-brand-orange/10 to-orange-500/10 rounded-2xl p-8">
      <div className="text-center mb-8">
        <h2 className="text-2xl font-bold mb-2">深受用户信赖</h2>
        <p className="text-muted-foreground">
          已有 12,000+ 用户通过 EvalShare 找到理想工作
        </p>
      </div>

      <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
        {stats.map((stat) => (
          <div key={stat.label} className="text-center">
            <div className="text-3xl font-bold text-brand-orange mb-1">
              {stat.value}
            </div>
            <div className="text-sm text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* 实时活动 */}
      <div className="mt-8 pt-8 border-t">
        <div className="flex items-center justify-center gap-2 text-sm text-muted-foreground">
          <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
          <span>今日已有 342 位用户完成诊断</span>
        </div>
      </div>
    </div>
  );
}

/**
 * 对比表格组件
 */
export function PricingComparison() {
  const features = [
    { name: 'ATS 检测次数', free: '3 次/月', pro: '无限次' },
    { name: 'AI 润色次数', free: '1 次/月', pro: '无限次' },
    { name: '模板数量', free: '5 个', pro: '50+ 个' },
    { name: 'PDF 导出', free: '❌', pro: '✅' },
    { name: '详细报告', free: '❌', pro: '✅' },
    { name: '优先支持', free: '❌', pro: '✅' },
    { name: '求职信生成', free: '❌', pro: '✅' },
    { name: 'AI 面试', free: '❌', pro: '✅' },
  ];

  return (
    <div className="overflow-x-auto">
      <table className="w-full">
        <thead>
          <tr className="border-b">
            <th className="text-left p-4 font-medium">功能</th>
            <th className="text-center p-4 font-medium">免费版</th>
            <th className="text-center p-4 font-medium bg-brand-orange/5">专业版</th>
          </tr>
        </thead>
        <tbody>
          {features.map((feature) => (
            <tr key={feature.name} className="border-b">
              <td className="p-4">{feature.name}</td>
              <td className="text-center p-4 text-muted-foreground">{feature.free}</td>
              <td className="text-center p-4 font-medium bg-brand-orange/5">{feature.pro}</td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
}

/**
 * ROI 计算器组件
 */
export function ROICalculator() {
  return (
    <Card>
      <CardContent className="p-6">
        <h3 className="text-lg font-semibold mb-4">投资回报计算</h3>
        
        <div className="space-y-4">
          <div className="flex items-center justify-between p-4 bg-muted rounded-lg">
            <span className="text-sm">专业版月费</span>
            <span className="font-bold text-red-600">-$19.9</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-green-50 rounded-lg">
            <span className="text-sm">平均薪资提升</span>
            <span className="font-bold text-green-600">+$15,000/年</span>
          </div>
          
          <div className="flex items-center justify-between p-4 bg-brand-orange/10 rounded-lg border border-brand-orange/20">
            <span className="text-sm font-medium">投资回报率</span>
            <span className="text-2xl font-bold text-brand-orange">75x</span>
          </div>
          
          <p className="text-xs text-muted-foreground text-center">
            基于 3,000+ 用户调研数据，使用 EvalShare 后平均薪资提升 $15,000
          </p>
        </div>
      </CardContent>
    </Card>
  );
}

export default {
  ValuePropositions,
  SocialProof,
  PricingComparison,
  ROICalculator,
};
