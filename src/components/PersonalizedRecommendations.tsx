/**
 * 个性化推荐组件
 * Personalized Recommendation Component
 * 
 * 基于用户行为和画像推荐相关功能
 */

import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Sparkles, FileText, MessageSquare, DollarSign, TrendingUp, X } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';

interface Recommendation {
  id: string;
  type: 'feature' | 'content' | 'upgrade';
  title: string;
  description: string;
  icon: React.ElementType;
  href: string;
  reason: string;
  priority: number;
}

interface UserProfile {
  industry?: string;
  experience?: number;
  visitedPages: string[];
  usedFeatures: string[];
  lastActivity?: Date;
}

interface PersonalizedRecommendationsProps {
  userProfile?: Partial<UserProfile>;
  className?: string;
}

export function PersonalizedRecommendations({ 
  userProfile,
  className = '' 
}: PersonalizedRecommendationsProps) {
  const [dismissed, setDismissed] = useState<string[]>([]);

  const recommendations = generateRecommendations(userProfile).filter(
    (r) => !dismissed.includes(r.id)
  );

  const handleDismiss = (id: string) => {
    setDismissed(prev => [...prev, id]);
  };

  return (
    <div className={`space-y-4 ${className}`}>
      <div className="flex items-center gap-2 mb-4">
        <Sparkles className="w-5 h-5 text-brand-orange" />
        <h3 className="font-semibold">为你推荐</h3>
      </div>

      <div className="grid gap-4">
        {recommendations.slice(0, 3).map((rec) => (
          <Card key={rec.id} className="relative group hover:shadow-md transition-shadow">
            <Button
              variant="ghost"
              size="icon"
              className="absolute top-2 right-2 w-6 h-6 opacity-0 group-hover:opacity-100 transition-opacity"
              onClick={() => handleDismiss(rec.id)}
            >
              <X className="w-4 h-4" />
            </Button>
            
            <CardContent className="p-4">
              <div className="flex items-start gap-3">
                <div className="w-10 h-10 rounded-lg bg-brand-orange/10 flex items-center justify-center flex-shrink-0">
                  <rec.icon className="w-5 h-5 text-brand-orange" />
                </div>
                <div className="flex-1 min-w-0">
                  <h4 className="font-medium mb-1">{rec.title}</h4>
                  <p className="text-sm text-muted-foreground mb-2">{rec.description}</p>
                  <div className="flex items-center justify-between">
                    <Badge variant="outline" className="text-xs">
                      {rec.reason}
                    </Badge>
                    <Button variant="ghost" size="sm" asChild>
                      <Link to={rec.href}>
                        去看看
                        <TrendingUp className="w-3 h-3 ml-1" />
                      </Link>
                    </Button>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        ))}
      </div>
    </div>
  );
}

/**
 * 生成推荐逻辑
 */
function generateRecommendations(userProfile?: Partial<UserProfile>): Recommendation[] {
  const recommendations: Recommendation[] = [];

  // 基于访问历史推荐
  if (userProfile?.visitedPages?.includes('/ats-checker')) {
    recommendations.push({
      id: 'resume-editor',
      type: 'feature',
      title: '简历优化',
      description: '基于 ATS 检测结果，智能优化简历内容',
      icon: FileText,
      href: '/resume-editor',
      reason: '刚使用过 ATS 检测',
      priority: 1,
    });
  }

  if (userProfile?.visitedPages?.includes('/salary-guide')) {
    recommendations.push({
      id: 'interview-prep',
      type: 'feature',
      title: '面试准备',
      description: '获取对应薪资水平的面试技巧',
      icon: MessageSquare,
      href: '/interview-prep',
      reason: '浏览过薪资数据',
      priority: 2,
    });
  }

  // 基于行业推荐
  if (userProfile?.industry === 'tech') {
    recommendations.push({
      id: 'tech-interview',
      type: 'content',
      title: '技术面试题库',
      description: '10 万 + 真实技术面试题目',
      icon: Sparkles,
      href: '/interview-prep?category=tech',
      reason: '科技行业从业者',
      priority: 3,
    });
  }

  // 基于经验推荐
  if ((userProfile?.experience ?? 0) < 2) {
    recommendations.push({
      id: 'entry-cover-letter',
      type: 'feature',
      title: '求职信生成',
      description: '为应届生定制专业求职信',
      icon: FileText,
      href: '/cover-letter',
      reason: '职场新人',
      priority: 4,
    });
  }

  // 基于使用功能推荐升级
  if (userProfile?.usedFeatures?.length ?? 0 >= 3) {
    recommendations.push({
      id: 'upgrade-pro',
      type: 'upgrade',
      title: '升级专业版',
      description: '解锁无限次使用和高级功能',
      icon: TrendingUp,
      href: '/pricing',
      reason: '高频用户',
      priority: 5,
    });
  }

  // 默认推荐
  if (recommendations.length === 0) {
    recommendations.push(
      {
        id: 'ats-checker',
        type: 'feature',
        title: 'ATS 检测',
        description: '检测简历 ATS 兼容性',
        icon: FileText,
        href: '/ats-checker',
        reason: '热门功能',
        priority: 6,
      },
      {
        id: 'resume-editor',
        type: 'feature',
        title: '简历编辑',
        description: 'AI 智能优化简历',
        icon: Sparkles,
        href: '/resume-editor',
        reason: '新用户推荐',
        priority: 7,
      },
      {
        id: 'salary-guide',
        type: 'content',
        title: '薪资指南',
        description: '了解行业薪资水平',
        icon: DollarSign,
        href: '/salary-guide',
        reason: '求职必备',
        priority: 8,
      }
    );
  }

  // 按优先级排序
  return recommendations.sort((a, b) => a.priority - b.priority);
}

/**
 * 获取用户画像
 */
export function getUserProfile(): UserProfile {
  if (typeof window === 'undefined') {
    return {
      visitedPages: [],
      usedFeatures: [],
      lastActivity: new Date(),
    };
  }

  const safeParseArray = (key: string): string[] => {
    const raw = localStorage.getItem(key);
    if (!raw) return [];
    try {
      const parsed = JSON.parse(raw);
      return Array.isArray(parsed) ? parsed : [];
    } catch {
      localStorage.removeItem(key);
      return [];
    }
  };

  const visitedPages = safeParseArray('visitedPages');
  const usedFeatures = safeParseArray('usedFeatures');

  return {
    visitedPages,
    usedFeatures,
    lastActivity: new Date(),
  };
}

/**
 * 记录用户行为
 */
interface UserAction {
  action: string;
  data?: Record<string, unknown>;
  timestamp: string;
}

export function trackUserAction(action: string, data?: Record<string, unknown>) {
  if (typeof window === 'undefined') return;

  let actions: UserAction[] = [];
  const raw = localStorage.getItem('userActions');

  if (raw) {
    try {
      const parsed = JSON.parse(raw);
      if (Array.isArray(parsed)) {
        actions = parsed;
      }
    } catch {
      actions = [];
    }
  }

  actions.push({ action, data, timestamp: new Date().toISOString() });

  if (actions.length > 100) {
    actions.splice(0, actions.length - 100);
  }

  localStorage.setItem('userActions', JSON.stringify(actions));
}

export default {
  PersonalizedRecommendations,
  getUserProfile,
  trackUserAction,
};
