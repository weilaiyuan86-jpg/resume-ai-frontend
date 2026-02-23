/**
 * 智能推荐组件
 * Smart Recommendations Component
 * 
 * 功能：
 * - 基于用户行为推荐功能
 * - 基于用户画像推荐内容
 * - 基于使用情况推荐升级
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  FileCheck,
  Wand2,
  MessageSquare,
  Star,
  TrendingUp,
  Target,
  ArrowRight,
  Sparkles,
  Zap,
  Lightbulb,
} from 'lucide-react';
import { useTranslation } from 'react-i18next';

type RecType = 'feature' | 'content' | 'upgrade';
type Priority = 'high' | 'medium' | 'low';

interface Recommendation {
  id: string;
  type: RecType;
  title: string;
  description: string;
  icon: string;
  actionUrl: string;
  confidence: number;
  reason: string;
  priority?: Priority;
}

interface SmartRecommendationsProps {
  userId?: string;
  limit?: number;
  showTitle?: boolean;
}

export function SmartRecommendations({ userId, limit = 3, showTitle = true }: SmartRecommendationsProps) {
  const { t } = useTranslation();
  const [recommendations, setRecommendations] = useState<Recommendation[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (userId) {
      fetchRecommendations(userId);
    } else {
      setRecommendations(getGenericRecommendations(t));
      setLoading(false);
    }
  }, [userId, t]);

  const fetchRecommendations = async (userId: string) => {
    try {
      const response = await fetch(`/api/recommendations/personalized?userId=${userId}`);
      if (response.ok) {
        const result = await response.json();
        setRecommendations(result.data.recommendations || []);
      } else {
        setRecommendations(getGenericRecommendations(t));
      }
    } catch (error) {
      console.error('Failed to fetch recommendations:', error);
      setRecommendations(getGenericRecommendations(t));
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <Card>
        <CardHeader>
          <CardTitle>{t('recommendations.loadingTitle')}</CardTitle>
          <CardDescription>{t('recommendations.loadingDesc')}</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="space-y-4">
            {[1, 2, 3].map(i => (
              <div key={i} className="flex items-center gap-4 p-4 border rounded-lg animate-pulse">
                <div className="w-10 h-10 rounded-full bg-muted" />
                <div className="flex-1 space-y-2">
                  <div className="h-4 bg-muted rounded w-3/4" />
                  <div className="h-3 bg-muted rounded w-1/2" />
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    );
  }

  const sortedRecommendations = [...recommendations]
    .sort((a, b) => b.confidence - a.confidence)
    .slice(0, limit);

  if (sortedRecommendations.length === 0) {
    return null;
  }

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center gap-2">
          <Sparkles className="w-5 h-5 text-primary" />
          {showTitle && (
            <>
              <CardTitle>{t('recommendations.title')}</CardTitle>
              <CardDescription>{t('recommendations.subtitle')}</CardDescription>
            </>
          )}
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        {sortedRecommendations.map(rec => (
          <RecommendationCard key={rec.id} recommendation={rec} />
        ))}
      </CardContent>
    </Card>
  );
}

interface RecommendationCardProps {
  recommendation: Recommendation;
}

function RecommendationCard({ recommendation }: RecommendationCardProps) {
  const { t } = useTranslation();
  
  const iconMap: Record<string, React.ComponentType<{ className?: string }>> = {
    FileCheck,
    Wand2,
    MessageSquare,
    Star,
    TrendingUp,
    Target,
    Lightbulb,
    Zap,
  };
  
  const RecIcon = iconMap[recommendation.icon] || Lightbulb;
  
  const priorityColors: Record<Priority, string> = {
    'high': 'border-red-200 bg-red-50/50',
    'medium': 'border-yellow-200 bg-yellow-50/50',
    'low': 'border-blue-200 bg-blue-50/50',
  };

  return (
    <div className={`
      p-4 border rounded-lg transition-all hover:shadow-md
      ${priorityColors[recommendation.priority || 'medium']}
    `}>
      <div className="flex items-start gap-4">
        <div className={`
          w-10 h-10 rounded-full flex items-center justify-center flex-shrink-0
          ${recommendation.type === 'upgrade' ? 'bg-yellow-100 text-yellow-600' : 'bg-primary/10 text-primary'}
        `}>
          <RecIcon className="w-5 h-5" />
        </div>
        
        <div className="flex-1">
          <div className="flex items-center gap-2 mb-1">
            <h4 className="font-medium">{recommendation.title}</h4>
            {recommendation.type === 'upgrade' && (
              <Badge variant="secondary" className="bg-yellow-100 text-yellow-800">
                <Star className="w-3 h-3 mr-1" />
                {t('recommendations.upgrade')}
              </Badge>
            )}
          </div>
          
          <p className="text-sm text-muted-foreground mb-2">
            {recommendation.description}
          </p>
          
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              💡 {recommendation.reason}
            </p>
            <Button size="sm" variant="ghost" className="h-8" asChild>
              <a href={recommendation.actionUrl}>
                {t('recommendations.view')}
                <ArrowRight className="w-3 h-3 ml-1" />
              </a>
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
}

// 通用推荐（未登录用户）
function getGenericRecommendations(t: (key: string) => string): Recommendation[] {
  return [
    {
      id: 'ats-check',
      type: 'feature',
      title: t('recommendations.items.atsCheck.title'),
      description: t('recommendations.items.atsCheck.description'),
      icon: 'FileCheck',
      actionUrl: '/ats-checker',
      confidence: 0.9,
      reason: t('recommendations.items.atsCheck.reason'),
      priority: 'high',
    },
    {
      id: 'resume-optimize',
      type: 'feature',
      title: t('recommendations.items.resumeOptimize.title'),
      description: t('recommendations.items.resumeOptimize.description'),
      icon: 'Wand2',
      actionUrl: '/resume-editor',
      confidence: 0.85,
      reason: t('recommendations.items.resumeOptimize.reason'),
      priority: 'medium',
    },
    {
      id: 'ai-interview',
      type: 'feature',
      title: t('recommendations.items.aiInterview.title'),
      description: t('recommendations.items.aiInterview.description'),
      icon: 'MessageSquare',
      actionUrl: '/ai-interview',
      confidence: 0.8,
      reason: t('recommendations.items.aiInterview.reason'),
      priority: 'medium',
    },
  ];
}

export default SmartRecommendations;
