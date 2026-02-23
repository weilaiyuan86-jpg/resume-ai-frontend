/**
 * 个性化推荐 API
 * Personalized Recommendations API
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';

const router = Router();

/**
 * 获取个性化推荐
 * GET /api/recommendations/personalized
 */
router.get('/personalized', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    
    // 获取用户画像
    const profile = await getUserProfile(userId);
    
    // 获取用户行为数据
    const behavior = await getUserBehavior(userId);
    
    // 生成推荐
    const recommendations = generateRecommendations(profile, behavior);
    
    res.json({
      success: true,
      data: {
        profile,
        recommendations,
      },
    });
  } catch (error) {
    console.error('获取个性化推荐失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'GET_RECOMMENDATIONS_ERROR',
        message: '获取推荐失败',
      },
    });
  }
});

/**
 * 获取用户画像
 */
async function getUserProfile(userId) {
  // 获取用户基本信息
  const userResult = await query(
    `SELECT 
       u.id, u.email, u.plan,
       ue.plan_type, ue.plan_expires_at,
       COUNT(DISTINCT a.id) as ats_checks,
       COUNT(DISTINCT r.id) as resumes,
       COUNT(DISTINCT j.id) as applications,
       COUNT(DISTINCT i.id) as interviews
     FROM app_users u
     LEFT JOIN user_entitlements ue ON u.id = ue.user_id
     LEFT JOIN ats_assessments a ON u.id = a.user_id
     LEFT JOIN resume_versions r ON u.id = r.user_id
     LEFT JOIN job_applications j ON u.id = j.user_id
     LEFT JOIN interview_sessions i ON u.id = i.user_id
     WHERE u.id = $1
     GROUP BY u.id, ue.plan_type, ue.plan_expires_at`,
    [userId]
  );
  
  const user = userResult.rows[0];
  
  if (!user) {
    return {
      userId,
      plan: 'free',
      careerStage: 'unknown',
      targetIndustry: 'unknown',
    };
  }
  
  // 推断求职阶段
  const careerStage = inferCareerStage({
    atsChecks: parseInt(user.ats_checks),
    resumes: parseInt(user.resumes),
    applications: parseInt(user.applications),
    interviews: parseInt(user.interviews),
  });
  
  return {
    userId: user.id,
    plan: user.plan_type || user.plan || 'free',
    planExpiresAt: user.plan_expires_at,
    careerStage,
    stats: {
      atsChecks: parseInt(user.ats_checks),
      resumes: parseInt(user.resumes),
      applications: parseInt(user.applications),
      interviews: parseInt(user.interviews),
    },
  };
}

/**
 * 获取用户行为数据
 */
async function getUserBehavior(userId) {
  // 获取最近使用记录
  const usageResult = await query(
    `SELECT 
       feature_key,
       COUNT(*) as usage_count,
       MAX(created_at) as last_used_at
     FROM usage_records
     WHERE user_id = $1
     GROUP BY feature_key`,
    [userId]
  );
  
  const usage = usageResult.rows.reduce((acc, row) => {
    acc[row.feature_key] = {
      count: parseInt(row.usage_count),
      lastUsed: row.last_used_at,
    };
    return acc;
  }, {});
  
  return { usage };
}

/**
 * 推断求职阶段
 */
function inferCareerStage(stats) {
  if (stats.applications > 10 && stats.interviews === 0) {
    return 'actively-seeking-no-response';
  }
  if (stats.applications > 5 && stats.interviews > 0) {
    return 'interviewing';
  }
  if (stats.atsChecks > 0 || stats.resumes > 0) {
    return 'preparing';
  }
  return 'exploring';
}

/**
 * 生成推荐
 */
function generateRecommendations(profile, behavior) {
  const recommendations = [];
  
  // 基于求职阶段推荐
  if (profile.careerStage === 'exploring' || profile.stats.atsChecks === 0) {
    recommendations.push({
      id: 'ats-check',
      type: 'feature',
      title: '进行 ATS 简历检测',
      description: '了解您的简历与 ATS 系统的匹配度',
      icon: 'FileCheck',
      actionUrl: '/ats-checker',
      confidence: 0.95,
      reason: '您还没有进行过 ATS 检测',
      priority: 'high',
    });
  }
  
  if (profile.careerStage === 'preparing') {
    recommendations.push({
      id: 'resume-optimize',
      type: 'feature',
      title: '优化您的简历',
      description: '根据 ATS 检测结果优化简历',
      icon: 'Wand2',
      actionUrl: '/resume-editor',
      confidence: 0.9,
      reason: '优化简历可提升面试率 40%',
      priority: 'high',
    });
  }
  
  if (profile.careerStage === 'actively-seeking-no-response') {
    recommendations.push({
      id: 'resume-optimize',
      type: 'feature',
      title: '重新优化简历',
      description: '投递多但无回复，可能需要优化简历',
      icon: 'Wand2',
      actionUrl: '/resume-editor',
      confidence: 0.85,
      reason: '您的投递回复率较低',
      priority: 'high',
    });
  }
  
  if (profile.careerStage === 'interviewing') {
    recommendations.push({
      id: 'interview-prep',
      type: 'feature',
      title: '准备面试练习',
      description: '提升面试通过率，把握每个机会',
      icon: 'MessageSquare',
      actionUrl: '/ai-interview',
      confidence: 0.9,
      reason: '您有面试安排，建议加强练习',
      priority: 'high',
    });
  }
  
  // 基于使用量推荐升级
  if (profile.plan === 'free' && behavior.usage.ats_check?.count >= 1) {
    recommendations.push({
      id: 'upgrade-pro',
      type: 'upgrade',
      title: '升级专业版',
      description: '解锁无限次 ATS 检测和 AI 润色',
      icon: 'Star',
      actionUrl: '/pricing',
      confidence: 0.8,
      reason: '您的免费额度已用完',
      priority: 'medium',
    });
  }
  
  // 基于功能使用推荐相关功能
  if (behavior.usage.resume_export?.count > 0 && !behavior.usage.cover_letter) {
    recommendations.push({
      id: 'cover-letter',
      type: 'feature',
      title: '生成求职信',
      description: '配合简历使用，提升申请成功率',
      icon: 'Mail',
      actionUrl: '/cover-letter',
      confidence: 0.7,
      reason: '您已导出简历，建议搭配求职信',
      priority: 'low',
    });
  }
  
  return recommendations;
}

export default router;
