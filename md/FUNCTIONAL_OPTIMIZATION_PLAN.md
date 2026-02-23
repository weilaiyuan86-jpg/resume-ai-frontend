# 功能性优化修复方案

**文档版本：** v1.1.0  
**创建时间：** 2026-02-22  
**更新时间：** 2026-02-22  
**优先级：** P0/P1 功能修复  

---

## 📊 问题分析总览

### 功能完成度现状

| 功能模块 | 当前完成度 | 目标完成度 | 主要问题 |
|---------|-----------|-----------|---------|
| ATS 检测 | 85% | 95% | AI 分析深度有限 |
| 简历编辑器 | 70% | 95% | PDF 导出、一键优化未实现 |
| 投递追踪 | 60% | 90% | 缺乏智能分析 |
| AI 面试 | 50% | 85% | 交互体验待优化 |
| 模板库 | 75% | 90% | 搜索筛选待完善 |
| 求职信 | 40% | 80% | 功能较简单 |
| 薪资指南 | 30% | 85% | 数据硬编码 |
| **功能联动** | **20%** | **90%** | **数据孤岛严重** |
| **PWA 支持** | **80%** | **95%** | **需测试验证** |

---

## 🔴 P0 级别修复（1-2 周）

### 1. 功能联动和数据孤岛问题

#### 问题描述

当前各功能模块独立运行，数据无法流通：
- ATS 检测结果不能导入简历编辑器
- 面试练习不能引用简历内容
- 投递追踪无法关联简历版本

#### 解决方案

##### 1.1 创建统一数据层

**数据库表设计：**

```sql
-- 用户求职档案表
CREATE TABLE user_profiles (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  target_role VARCHAR(100),
  target_industry VARCHAR(100),
  experience_level VARCHAR(50),
  skills TEXT[],
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- ATS 检测结果表
CREATE TABLE ats_assessments (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  resume_id INTEGER,
  job_description TEXT,
  overall_score INTEGER,
  category_scores JSONB,
  keywords_matched TEXT[],
  keywords_missing TEXT[],
  suggestions JSONB,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 简历版本表
CREATE TABLE resume_versions (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  resume_data JSONB,
  template_id VARCHAR(50),
  version_number INTEGER,
  ats_score INTEGER,
  is_current BOOLEAN DEFAULT false,
  created_at TIMESTAMP DEFAULT NOW()
);

-- 功能使用关联表
CREATE TABLE feature_usage_links (
  id SERIAL PRIMARY KEY,
  user_id INTEGER REFERENCES users(id),
  source_feature VARCHAR(50),
  source_id INTEGER,
  target_feature VARCHAR(50),
  target_id INTEGER,
  created_at TIMESTAMP DEFAULT NOW()
);
```

##### 1.2 后端 API 实现

**文件：`backend/src/api/integration/index.js`**

```javascript
/**
 * 功能整合 API
 * Integration API - 打通各功能模块数据
 */

import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';

const router = Router();

/**
 * 获取用户求职数据概览
 * GET /api/integration/overview
 */
router.get('/overview', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // 获取用户档案
    const profileResult = await query(
      'SELECT * FROM user_profiles WHERE user_id = $1',
      [userId]
    );
    const profile = profileResult.rows[0] || null;

    // 获取最新 ATS 评分
    const atsResult = await query(
      `SELECT overall_score, created_at 
       FROM ats_assessments 
       WHERE user_id = $1 
       ORDER BY created_at DESC 
       LIMIT 1`,
      [userId]
    );
    const latestAts = atsResult.rows[0] || null;

    // 获取简历版本数
    const resumeResult = await query(
      'SELECT COUNT(*) as count, MAX(version_number) as latest_version FROM resume_versions WHERE user_id = $1',
      [userId]
    );
    const resumeStats = resumeResult.rows[0] || { count: 0, latest_version: 0 };

    // 获取投递统计
    const trackerResult = await query(
      `SELECT 
        COUNT(*) as total,
        COUNT(*) FILTER (WHERE status = 'applied') as applied,
        COUNT(*) FILTER (WHERE status = 'interviewing') as interviewing,
        COUNT(*) FILTER (WHERE status = 'offer') as offer
       FROM job_applications 
       WHERE user_id = $1`,
      [userId]
    );
    const trackerStats = trackerResult.rows[0] || { total: 0 };

    // 获取推荐行动
    const recommendations = generateRecommendations({
      profile,
      latestAts,
      resumeStats,
      trackerStats
    });

    res.json({
      success: true,
      data: {
        profile,
        ats: latestAts,
        resumes: resumeStats,
        applications: trackerStats,
        recommendations
      }
    });
  } catch (error) {
    console.error('获取整合数据失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取数据失败'
      }
    });
  }
});

/**
 * 从 ATS 检测导入到简历编辑器
 * POST /api/integration/ats-to-resume
 */
router.post('/ats-to-resume', requireAuth, async (req, res) => {
  try {
    const { atsAssessmentId } = req.body;
    const userId = req.user.userId;

    // 获取 ATS 评估结果
    const atsResult = await query(
      'SELECT * FROM ats_assessments WHERE id = $1 AND user_id = $2',
      [atsAssessmentId, userId]
    );

    if (atsResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: 'ATS 评估不存在'
        }
      });
    }

    const atsData = atsResult.rows[0];

    // 创建优化建议对象
    const optimizationPlan = {
      missingKeywords: atsData.keywords_missing || [],
      lowScoreCategories: (atsData.category_scores || [])
        .filter(cat => cat.score < 70)
        .map(cat => ({
          category: cat.id,
          score: cat.score,
          suggestions: cat.suggestions
        })),
      topIssues: atsData.suggestions?.topIssues || []
    };

    // 创建或更新简历版本
    const resumeVersion = await query(
      `INSERT INTO resume_versions 
       (user_id, resume_data, version_number, is_current)
       VALUES ($1, $2, $3, true)
       ON CONFLICT (user_id, is_current) 
       DO UPDATE SET 
         resume_data = $2,
         version_number = $3,
         is_current = true
       RETURNING *`,
      [userId, JSON.stringify({ optimizationPlan }), 1]
    );

    // 记录使用关联
    await query(
      `INSERT INTO feature_usage_links 
       (user_id, source_feature, source_id, target_feature, target_id)
       VALUES ($1, 'ats', $2, 'resume', $3)`,
      [userId, atsAssessmentId, resumeVersion.rows[0].id]
    );

    res.json({
      success: true,
      data: {
        resumeVersionId: resumeVersion.rows[0].id,
        optimizationPlan,
        redirectUrl: `/resume-editor?version=${resumeVersion.rows[0].id}&optimize=true`
      },
      message: '已创建优化计划，跳转到简历编辑器'
    });
  } catch (error) {
    console.error('ATS 导入简历失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '导入失败'
      }
    });
  }
});

/**
 * 从简历导入到面试练习
 * POST /api/integration/resume-to-interview
 */
router.post('/resume-to-interview', requireAuth, async (req, res) => {
  try {
    const { resumeVersionId } = req.body;
    const userId = req.user.userId;

    // 获取简历数据
    const resumeResult = await query(
      'SELECT resume_data FROM resume_versions WHERE id = $1 AND user_id = $2',
      [resumeVersionId, userId]
    );

    if (resumeResult.rows.length === 0) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '简历版本不存在'
        }
      });
    }

    const resumeData = JSON.parse(resumeResult.rows[0].resume_data);

    // 基于简历生成面试问题
    const interviewQuestions = generateInterviewQuestions(resumeData);

    // 创建面试会话
    const sessionResult = await query(
      `INSERT INTO interview_sessions 
       (user_id, resume_version_id, questions, status)
       VALUES ($1, $2, $3, 'pending')
       RETURNING *`,
      [userId, resumeVersionId, JSON.stringify(interviewQuestions)]
    );

    res.json({
      success: true,
      data: {
        sessionId: sessionResult.rows[0].id,
        questions: interviewQuestions,
        redirectUrl: `/ai-interview?session=${sessionResult.rows[0].id}`
      },
      message: '已生成个性化面试问题'
    });
  } catch (error) {
    console.error('简历导入面试失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '导入失败'
      }
    });
  }
});

/**
 * 生成个性化推荐
 */
function generateRecommendations(data) {
  const recommendations = [];

  // 没有 ATS 评分 → 推荐检测
  if (!data.latestAts) {
    recommendations.push({
      type: 'ats_check',
      title: '完成简历 ATS 检测',
      description: '了解你的简历与 ATS 系统的匹配度',
      priority: 'high',
      icon: 'FileCheck',
      actionUrl: '/ats-checker'
    });
  }

  // ATS 分数低 → 推荐优化
  if (data.latestAts?.overall_score < 70) {
    recommendations.push({
      type: 'resume_optimize',
      title: '优化简历内容',
      description: `当前 ATS 评分 ${data.latestAts.overall_score}，建议优化关键词和格式`,
      priority: 'high',
      icon: 'Wand2',
      actionUrl: `/resume-editor?ats_score=${data.latestAts.overall_score}`
    });
  }

  // 没有投递记录 → 推荐追踪
  if (data.trackerStats.total === 0) {
    recommendations.push({
      type: 'start_tracking',
      title: '开始投递追踪',
      description: '记录每一份投递，不错过任何机会',
      priority: 'medium',
      icon: 'ClipboardList',
      actionUrl: '/job-tracker'
    });
  }

  // 有投递但无面试 → 推荐面试练习
  if (data.trackerStats.applied > 5 && data.trackerStats.interviewing === 0) {
    recommendations.push({
      type: 'interview_prep',
      title: '准备面试练习',
      description: '提升面试通过率，把握每个机会',
      priority: 'medium',
      icon: 'MessageSquare',
      actionUrl: '/ai-interview'
    });
  }

  return recommendations.sort((a, b) => {
    const priorityOrder = { high: 0, medium: 1, low: 2 };
    return priorityOrder[a.priority] - priorityOrder[b.priority];
  });
}

/**
 * 基于简历生成面试问题
 */
function generateInterviewQuestions(resumeData) {
  const questions = [];

  // 基于工作经历生成行为面试问题
  if (resumeData.experience?.length > 0) {
    const latestExp = resumeData.experience[0];
    questions.push({
      category: 'behavioral',
      question: `请详细描述你在${latestExp.company}担任${latestExp.position}期间，最具挑战性的一个项目。`,
      followUp: [
        '你遇到了什么困难？',
        '如何解决的？',
        '最终结果如何？'
      ]
    });
  }

  // 基于技能生成技术问题
  if (resumeData.skills?.length > 0) {
    const topSkills = resumeData.skills.slice(0, 3);
    questions.push({
      category: 'technical',
      question: `请谈谈你对${topSkills.join('、')}的理解和实际应用经验。`,
      followUp: []
    });
  }

  // 标准问题
  questions.push({
    category: 'introductory',
    question: '请做一个简短的自我介绍。',
    followUp: []
  });

  return questions;
}

export default router;
```

##### 1.3 前端集成组件

**文件：`src/components/IntegrationHub.tsx`**

```typescript
/**
 * 功能整合中心
 * 显示用户求职概览和推荐行动
 */

import { useQuery } from '@tanstack/react-query';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import { 
  FileCheck, 
  Wand2, 
  ClipboardList, 
  MessageSquare,
  ArrowRight,
  TrendingUp
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

interface Recommendation {
  type: string;
  title: string;
  description: string;
  priority: 'high' | 'medium' | 'low';
  icon: string;
  actionUrl: string;
}

interface IntegrationOverview {
  profile: any;
  ats: { overall_score: number; created_at: string } | null;
  resumes: { count: number; latest_version: number };
  applications: { total: number; applied: number; interviewing: number; offer: number };
  recommendations: Recommendation[];
}

export function IntegrationHub() {
  const navigate = useNavigate();

  const { data, isLoading, error } = useQuery<IntegrationOverview>({
    queryKey: ['integration-overview'],
    queryFn: async () => {
      const res = await fetch('/api/integration/overview', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      if (!res.ok) throw new Error('获取数据失败');
      const result = await res.json();
      return result.data;
    },
  });

  if (isLoading) {
    return <div className="animate-pulse">加载中...</div>;
  }

  if (error || !data) {
    return null;
  }

  const iconMap = {
    FileCheck,
    Wand2,
    ClipboardList,
    MessageSquare,
  };

  return (
    <div className="space-y-6">
      {/* 求职概览 */}
      <Card>
        <CardHeader>
          <CardTitle>求职概览</CardTitle>
          <CardDescription>你的求职进度一目了然</CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            <StatCard
              label="ATS 评分"
              value={data.ats?.overall_score || '-'}
              icon={FileCheck}
              trend={data.ats ? '已完成' : '待完成'}
            />
            <StatCard
              label="简历版本"
              value={data.resumes.count}
              icon={Wand2}
              trend={`最新：v${data.resumes.latest_version}`}
            />
            <StatCard
              label="投递总数"
              value={data.applications.total}
              icon={ClipboardList}
              trend={`${data.applications.interviewing} 面试中`}
            />
            <StatCard
              label="面试机会"
              value={data.applications.interviewing}
              icon={MessageSquare}
              trend={`${data.applications.offer} offer`}
            />
          </div>
        </CardContent>
      </Card>

      {/* 推荐行动 */}
      {data.recommendations.length > 0 && (
        <Card>
          <CardHeader>
            <CardTitle>推荐行动</CardTitle>
            <CardDescription>根据你的求职情况，建议优先完成以下任务</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {data.recommendations.map((rec, index) => {
              const Icon = iconMap[rec.icon as keyof typeof iconMap] || FileCheck;
              return (
                <div
                  key={index}
                  className="flex items-center justify-between p-4 border rounded-lg hover:bg-accent/50 transition-colors"
                >
                  <div className="flex items-center gap-4">
                    <div className={`p-2 rounded-lg ${
                      rec.priority === 'high' 
                        ? 'bg-red-100 text-red-600' 
                        : 'bg-blue-100 text-blue-600'
                    }`}>
                      <Icon className="w-5 h-5" />
                    </div>
                    <div>
                      <div className="flex items-center gap-2">
                        <h4 className="font-medium">{rec.title}</h4>
                        {rec.priority === 'high' && (
                          <Badge variant="destructive" className="text-xs">优先</Badge>
                        )}
                      </div>
                      <p className="text-sm text-muted-foreground">{rec.description}</p>
                    </div>
                  </div>
                  <Button
                    size="sm"
                    onClick={() => navigate(rec.actionUrl)}
                  >
                    开始 <ArrowRight className="w-4 h-4 ml-1" />
                  </Button>
                </div>
              );
            })}
          </CardContent>
        </Card>
      )}
    </div>
  );
}

function StatCard({ label, value, icon: Icon, trend }: {
  label: string;
  value: string | number;
  icon: any;
  trend: string;
}) {
  return (
    <div className="p-4 border rounded-lg">
      <div className="flex items-center justify-between mb-2">
        <Icon className="w-4 h-4 text-muted-foreground" />
        {trend && (
          <span className={`text-xs ${trend.includes('待') ? 'text-yellow-600' : 'text-green-600'}`}>
            {trend}
          </span>
        )}
      </div>
      <div className="text-2xl font-bold">{value}</div>
      <div className="text-xs text-muted-foreground">{label}</div>
    </div>
  );
}
```

---

### 2. 一键优化功能实现

#### 问题描述

当前"一键优化"只有占位符代码，用户点击后仅显示提示。

#### 解决方案

**文件：`src/pages/ResumeEditor.tsx` (修改)**

```typescript
/**
 * 一键优化功能实现
 */
const handleOneClickOptimize = async () => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }

  // 检查权益
  const checkResult = await entitlementService.checkEntitlement(userId, 'ai_rewrite');
  if (!checkResult.allowed) {
    setUpgradeFeature('ai_rewrite');
    setUpgradeFeatureName('一键优化');
    setShowUpgradeDialog(true);
    return;
  }

  setOptimizing(true);
  try {
    // 调用 AI 优化 API
    const response = await fetch('/api/resume/ai/optimize', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
      },
      body: JSON.stringify({
        resumeData,
        optimizationLevel: 'comprehensive', // basic, comprehensive, aggressive
      }),
    });

    if (!response.ok) {
      throw new Error('优化失败');
    }

    const result = await response.json();
    
    // 应用优化结果
    setResumeData(result.data.optimizedResume);
    
    // 记录使用
    await recordFeatureUsage('ai_rewrite', 1, {
      type: 'one_click_optimize',
      before: resumeData,
      after: result.data.optimizedResume,
    });

    toast.success('简历优化完成！');
    
    // 显示优化报告
    setShowOptimizeReport(true);
    setOptimizeReport(result.data.report);
  } catch (error) {
    console.error('优化失败:', error);
    toast.error('优化失败，请稍后重试');
  } finally {
    setOptimizing(false);
  }
};
```

**后端 API：`backend/src/api/resume/ai.js`**

```javascript
/**
 * AI 简历优化 API
 */
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { aiService } from '../../services/ai/index.js';
import { query } from '../../database/db.js';

const router = Router();

router.post('/optimize', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;
    const { resumeData, optimizationLevel = 'comprehensive' } = req.body;

    // 检查权益
    const entitlementResult = await query(
      `SELECT entitlements FROM users WHERE id = $1`,
      [userId]
    );
    const userEntitlements = entitlementResult.rows[0]?.entitlements || {};
    
    if (!userEntitlements.ai_rewrite?.limit) {
      return res.status(403).json({
        success: false,
        error: {
          code: 'FORBIDDEN',
          message: '无权使用 AI 优化功能'
        }
      });
    }

    // 调用 AI 服务优化
    const optimizedResult = await aiService.optimizeResume(resumeData, {
      level: optimizationLevel,
      language: 'zh'
    });

    // 记录使用
    await query(
      `INSERT INTO usage_records 
       (user_id, feature_key, quantity, metadata)
       VALUES ($1, 'ai_rewrite', 1, $2)`,
      [userId, JSON.stringify({ type: 'one_click_optimize' })]
    );

    res.json({
      success: true,
      data: {
        optimizedResume: optimizedResult.resume,
        report: optimizedResult.report
      }
    });
  } catch (error) {
    console.error('AI 优化失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '优化失败'
      }
    });
  }
});

export default router;
```

---

### 3. PDF 导出功能实现

#### 问题描述

当前 PDF 导出只有对话框，没有实际导出功能。

#### 解决方案

**文件：`src/pages/ResumeEditor.tsx` (修改)**

```typescript
const handleExportPDF = async () => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }

  // 验证简历
  const errors = validateResume();
  if (errors.personalInfo || errors.experience || errors.education) {
    setValidationErrors(errors);
    setShowValidationDialog(true);
    return;
  }

  // 检查权益
  const exportEntitlement = entitlements?.entitlements?.['resume_export'];
  const hasPermission = exportEntitlement ? exportEntitlement.limit !== 0 : false;
  const remaining = exportEntitlement 
    ? exportEntitlement.limit - (entitlements?.usageCurrent?.['resume_export']?.count || 0) 
    : 0;

  if (!hasPermission || (remaining !== -1 && remaining <= 0)) {
    setUpgradeFeature('resume_export');
    setUpgradeFeatureName('PDF 导出');
    setUpgradeDialogOpen(true);
    return;
  }

  setExportLoading(true);
  try {
    // 方法 1: 使用浏览器打印
    // window.print();

    // 方法 2: 使用 html2pdf 库（推荐）
    const element = document.getElementById('resume-preview');
    if (!element) throw new Error('预览区域未找到');

    // 动态导入 html2pdf
    const html2pdf = (await import('html2pdf.js')).default;

    const opt = {
      margin: 0.5,
      filename: `${resumeData.personalInfo.fullName}_resume.pdf`,
      image: { type: 'jpeg', quality: 0.98 },
      html2canvas: { scale: 2, useCORS: true },
      jsPDF: { unit: 'in', format: 'letter', orientation: 'portrait' }
    };

    await html2pdf().set(opt).from(element).save();

    // 记录使用
    await recordFeatureUsage('resume_export', 1, {
      format: 'pdf',
      template: selectedTemplate.id,
    });

    toast.success('简历导出成功！');
  } catch (error) {
    console.error('导出失败:', error);
    toast.error('导出失败，请重试');
  } finally {
    setExportLoading(false);
  }
};
```

**安装依赖：**

```bash
npm install html2pdf.js
npm install --save-dev @types/html2pdf.js
```

**添加打印样式：`src/styles/print.css`**

```css
@media print {
  @page {
    size: letter;
    margin: 0.5in;
  }

  body {
    print-color-adjust: exact;
    -webkit-print-color-adjust: exact;
  }

  /* 隐藏非简历内容 */
  nav, footer, .no-print {
    display: none !important;
  }

  /* 确保简历内容完整显示 */
  #resume-preview {
    width: 100% !important;
    max-width: none !important;
    transform: none !important;
    box-shadow: none !important;
  }

  /* 移除分页断点 */
  .page-break {
    page-break-before: always;
  }
}
```

---

## 🟡 P1 级别修复（2-4 周）

### 4. 个性化推荐系统

#### 问题描述

所有用户看到相同的推荐，没有根据用户行为、行业、经验调整。

#### 解决方案

**后端 API：`backend/src/api/recommendations/index.js`**

```javascript
/**
 * 个性化推荐 API
 */
import { Router } from 'express';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/db.js';

const router = Router();

router.get('/', requireAuth, async (req, res) => {
  try {
    const userId = req.user.userId;

    // 获取用户画像
    const profileResult = await query(
      `SELECT * FROM user_profiles WHERE user_id = $1`,
      [userId]
    );
    const profile = profileResult.rows[0];

    // 获取用户行为数据
    const behaviorResult = await query(
      `SELECT 
        feature_key,
        COUNT(*) as usage_count,
        MAX(created_at) as last_used_at
       FROM usage_records 
       WHERE user_id = $1 
       GROUP BY feature_key`,
      [userId]
    );
    const behavior = behaviorResult.rows.reduce((acc, row) => {
      acc[row.feature_key] = {
        count: row.usage_count,
        lastUsed: row.last_used_at
      };
      return acc;
    }, {});

    // 获取求职进度
    const progressResult = await query(
      `SELECT 
        COUNT(DISTINCT rv.id) as resume_versions,
        MAX(rv.ats_score) as best_ats_score,
        COUNT(DISTINCT ja.id) as applications,
        COUNT(DISTINCT is.id) as interviews
       FROM users u
       LEFT JOIN resume_versions rv ON u.id = rv.user_id
       LEFT JOIN job_applications ja ON u.id = ja.user_id
       LEFT JOIN interview_sessions is ON u.id = is.user_id
       WHERE u.id = $1`,
      [userId]
    );
    const progress = progressResult.rows[0];

    // 生成推荐
    const recommendations = generatePersonalizedRecommendations({
      profile,
      behavior,
      progress
    });

    res.json({
      success: true,
      data: {
        recommendations,
        userProfile: profile
      }
    });
  } catch (error) {
    console.error('生成推荐失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '生成推荐失败'
      }
    });
  }
});

/**
 * 个性化推荐算法
 */
function generatePersonalizedRecommendations(data) {
  const recommendations = [];
  const score = [];

  const { profile, behavior, progress } = data;

  // 基于行业的推荐
  if (profile?.target_industry === 'tech') {
    score.push({
      type: 'technical_interview',
      weight: 0.9,
      reason: '技术行业需要重点准备技术面试'
    });
  }

  // 基于经验的推荐
  if (profile?.experience_level === 'entry') {
    score.push({
      type: 'resume_basics',
      weight: 0.8,
      reason: '应届生需要重点完善简历基础'
    });
  }

  // 基于行为的推荐
  if (!behavior.ats_check || behavior.ats_check.count === 0) {
    score.push({
      type: 'ats_check',
      weight: 0.95,
      reason: '尚未进行 ATS 检测'
    });
  }

  // 基于进度的推荐
  if (progress.resume_versions > 0 && !progress.best_ats_score) {
    score.push({
      type: 'ats_check',
      weight: 0.9,
      reason: '已有简历但未检测'
    });
  }

  if (progress.best_ats_score < 70) {
    score.push({
      type: 'resume_optimize',
      weight: 0.85,
      reason: `ATS 评分${progress.best_ats_score}，建议优化`
    });
  }

  if (progress.applications > 5 && progress.interviews === 0) {
    score.push({
      type: 'interview_prep',
      weight: 0.8,
      reason: '投递多但无面试，可能需要优化简历或准备面试'
    });
  }

  // 排序并生成最终推荐
  score.sort((a, b) => b.weight - a.weight);

  const recommendationTemplates = {
    ats_check: {
      title: '完成 ATS 简历检测',
      description: '了解你的简历与 ATS 系统的匹配度',
      icon: 'FileCheck',
      url: '/ats-checker'
    },
    resume_optimize: {
      title: '优化简历内容',
      description: '提升 ATS 评分，增加面试机会',
      icon: 'Wand2',
      url: '/resume-editor'
    },
    technical_interview: {
      title: '准备技术面试',
      description: '针对技术岗位的专项面试练习',
      icon: 'Code',
      url: '/ai-interview?category=technical'
    },
    resume_basics: {
      title: '完善简历基础',
      description: '从零开始打造专业简历',
      icon: 'FileText',
      url: '/resume-editor?template=basic'
    },
    interview_prep: {
      title: '加强面试准备',
      description: '提升面试通过率',
      icon: 'MessageSquare',
      url: '/ai-interview'
    }
  };

  return score.slice(0, 5).map(item => ({
    ...recommendationTemplates[item.type],
    type: item.type,
    reason: item.reason,
    confidence: item.weight
  }));
}

export default router;
```

---

### 5. 薪资指南数据对接

#### 问题描述

当前薪资数据是硬编码的静态数据，不是实时数据。

#### 解决方案

**后端 API：`backend/src/api/salary/index.js`**

```javascript
/**
 * 薪资数据 API
 */
import { Router } from 'express';
import { query } from '../../database/db.js';

const router = Router();

/**
 * 获取薪资数据
 * GET /api/salary
 */
router.get('/', async (req, res) => {
  try {
    const { role, location, company, experience } = req.query;

    // 构建查询条件
    let whereClause = 'WHERE is_verified = true';
    const params = [];
    let paramIndex = 1;

    if (role) {
      whereClause += ` AND role ILIKE $${paramIndex}`;
      params.push(`%${role}%`);
      paramIndex++;
    }

    if (location) {
      whereClause += ` AND location ILIKE $${paramIndex}`;
      params.push(`%${location}%`);
      paramIndex++;
    }

    if (company) {
      whereClause += ` AND company ILIKE $${paramIndex}`;
      params.push(`%${company}%`);
      paramIndex++;
    }

    if (experience) {
      whereClause += ` AND experience_level = $${paramIndex}`;
      params.push(experience);
      paramIndex++;
    }

    // 查询薪资数据
    const result = await query(
      `SELECT 
        id, role, company, location, level,
        base_salary, total_comp, experience_level,
        submitted_at, is_verified
       FROM salary_reports
       ${whereClause}
       ORDER BY submitted_at DESC
       LIMIT 100`,
      params
    );

    // 计算统计数据
    const stats = await calculateSalaryStats(result.rows);

    res.json({
      success: true,
      data: {
        salaries: result.rows,
        stats,
        count: result.rows.length
      }
    });
  } catch (error) {
    console.error('获取薪资数据失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取薪资数据失败'
      }
    });
  }
});

/**
 * 计算统计数据
 */
async function calculateSalaryStats(salaries) {
  if (salaries.length === 0) {
    return null;
  }

  const baseSalaries = salaries.map(s => s.base_salary).filter(Boolean);
  const totalComps = salaries.map(s => s.total_comp).filter(Boolean);

  return {
    baseSalary: {
      avg: average(baseSalaries),
      median: median(baseSalaries),
      min: Math.min(...baseSalaries),
      max: Math.max(...baseSalaries),
      p25: percentile(baseSalaries, 25),
      p75: percentile(baseSalaries, 75)
    },
    totalComp: {
      avg: average(totalComps),
      median: median(totalComps),
      min: Math.min(...totalComps),
      max: Math.max(...totalComps),
      p25: percentile(totalComps, 25),
      p75: percentile(totalComps, 75)
    },
    count: salaries.length
  };
}

function average(arr) {
  return Math.round(arr.reduce((a, b) => a + b, 0) / arr.length);
}

function median(arr) {
  const sorted = arr.slice().sort((a, b) => a - b);
  const mid = Math.floor(sorted.length / 2);
  return sorted.length % 2 !== 0 ? sorted[mid] : (sorted[mid - 1] + sorted[mid]) / 2;
}

function percentile(arr, p) {
  const sorted = arr.slice().sort((a, b) => a - b);
  const index = Math.ceil((p / 100) * sorted.length) - 1;
  return sorted[Math.max(0, index)];
}

/**
 * 提交薪资报告
 * POST /api/salary/report
 */
router.post('/report', async (req, res) => {
  try {
    const { role, company, location, level, baseSalary, totalComp, experience } = req.body;

    // 验证数据
    if (!role || !company || !baseSalary) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '必填字段缺失'
        }
      });
    }

    // 插入数据库
    const result = await query(
      `INSERT INTO salary_reports 
       (role, company, location, level, base_salary, total_comp, experience_level)
       VALUES ($1, $2, $3, $4, $5, $6, $7)
       RETURNING *`,
      [role, company, location, level, baseSalary, totalComp, experience]
    );

    res.json({
      success: true,
      data: result.rows[0],
      message: '薪资报告提交成功，审核后将被公开'
    });
  } catch (error) {
    console.error('提交薪资报告失败:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '提交失败'
      }
    });
  }
});

export default router;
```

**数据库迁移：`backend/migrations/009_salary_reports.sql`**

```sql
-- 薪资报告表
CREATE TABLE salary_reports (
  id SERIAL PRIMARY KEY,
  role VARCHAR(200) NOT NULL,
  company VARCHAR(200) NOT NULL,
  location VARCHAR(200),
  level VARCHAR(100),
  base_salary INTEGER NOT NULL,
  total_comp INTEGER,
  experience_level VARCHAR(50),
  submitted_at TIMESTAMP DEFAULT NOW(),
  is_verified BOOLEAN DEFAULT false,
  source VARCHAR(50) DEFAULT 'user_submission'
);

-- 创建索引
CREATE INDEX idx_salary_role ON salary_reports(role);
CREATE INDEX idx_salary_company ON salary_reports(company);
CREATE INDEX idx_salary_location ON salary_reports(location);
CREATE INDEX idx_salary_experience ON salary_reports(experience_level);
CREATE INDEX idx_salary_verified ON salary_reports(is_verified);

-- 插入示例数据
INSERT INTO salary_reports (role, company, location, level, base_salary, total_comp, experience_level, is_verified) VALUES
('Software Engineer', 'Google', 'Mountain View, CA', 'L4', 150000, 220000, 'mid', true),
('Senior Software Engineer', 'Meta', 'Menlo Park, CA', 'E5', 185000, 320000, 'senior', true),
('Product Manager', 'Amazon', 'Seattle, WA', 'L6', 160000, 240000, 'senior', true),
('Data Scientist', 'Netflix', 'Los Gatos, CA', 'Senior', 200000, 350000, 'mid', true),
('UX Designer', 'Apple', 'Cupertino, CA', 'ICT3', 140000, 190000, 'mid', true),
('Engineering Manager', 'Microsoft', 'Redmond, WA', '63', 200000, 350000, 'executive', true);
```

---

### 6. 会员权益展示优化

#### 问题描述

用户不知道自己的权益剩余额度，升级引导不够明显。

#### 解决方案

**文件：`src/components/EntitlementsDisplay.tsx`**

```typescript
/**
 * 会员权益展示组件
 */

import { useEntitlements } from '@/hooks/useEntitlements';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Progress } from '@/components/ui/progress';
import { Button } from '@/components/ui/button';
import { 
  CheckCircle2, 
  XCircle, 
  AlertCircle,
  Sparkles,
  Download,
  FileCheck,
  MessageSquare
} from 'lucide-react';
import { useNavigate } from 'react-router-dom';

const entitlementIcons = {
  ai_rewrite: Sparkles,
  resume_export: Download,
  ats_check: FileCheck,
  ai_interview: MessageSquare,
};

const entitlementLabels = {
  ai_rewrite: { name: 'AI 润色', nameEn: 'AI Rewrite' },
  resume_export: { name: 'PDF 导出', nameEn: 'PDF Export' },
  ats_check: { name: 'ATS 检测', nameEn: 'ATS Check' },
  ai_interview: { name: 'AI 面试', nameEn: 'AI Interview' },
};

export function EntitlementsDisplay() {
  const navigate = useNavigate();
  const { entitlements, isPro, isCareer, planExpiresAt } = useEntitlements();

  if (!entitlements) return null;

  const planName = isCareer ? '求职加速版' : isPro ? '专业版' : '免费版';
  const planColor = isCareer ? 'purple' : isPro ? 'blue' : 'gray';

  return (
    <Card>
      <CardHeader className="pb-3">
        <div className="flex items-center justify-between">
          <CardTitle className="text-lg">我的权益</CardTitle>
          <Badge variant={isPro ? 'default' : 'secondary'}>
            {planName}
          </Badge>
        </div>
        {planExpiresAt && (
          <p className="text-xs text-muted-foreground">
            有效期至 {new Date(planExpiresAt).toLocaleDateString('zh-CN')}
          </p>
        )}
      </CardHeader>
      <CardContent className="space-y-4">
        {Object.entries(entitlements.entitlements || {}).map(([key, value]: [string, any]) => {
          const Icon = entitlementIcons[key as keyof typeof entitlementIcons];
          const label = entitlementLabels[key as keyof typeof entitlementLabels];
          if (!Icon || !label) return null;

          const usage = entitlements.usageCurrent?.[key]?.count || 0;
          const limit = value.limit;
          const remaining = limit === -1 ? -1 : limit - usage;
          const percentage = limit === -1 ? 100 : (usage / limit) * 100;

          return (
            <div key={key} className="space-y-2">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Icon className="w-4 h-4 text-primary" />
                  <span className="text-sm font-medium">{label.name}</span>
                </div>
                <div className="text-xs">
                  {remaining === -1 ? (
                    <Badge variant="secondary" className="bg-green-100 text-green-700">
                      无限次
                    </Badge>
                  ) : remaining > 0 ? (
                    <span className="text-green-600">剩余{remaining}次</span>
                  ) : (
                    <span className="text-red-600">已用完</span>
                  )}
                </div>
              </div>
              {limit !== -1 && (
                <Progress value={percentage} className="h-2" />
              )}
              <p className="text-xs text-muted-foreground">
                {value.description}
              </p>
            </div>
          );
        })}

        {!isPro && (
          <Button 
            className="w-full" 
            onClick={() => navigate('/pricing')}
          >
            升级专业版，解锁无限权益
          </Button>
        )}
      </CardContent>
    </Card>
  );
}
```

---

## 📋 实施检查清单

### P0 级别（1-2 周）

- [ ] 创建数据库表（user_profiles, ats_assessments, resume_versions）
- [ ] 实现整合 API（/api/integration/*）
- [ ] 前端集成 IntegrationHub 组件
- [ ] 实现一键优化功能
- [ ] 实现 PDF 导出功能
- [ ] 安装 html2pdf.js 依赖
- [ ] 添加打印样式

### P1 级别（2-4 周）

- [ ] 实现个性化推荐 API
- [ ] 创建薪资报告数据库表
- [ ] 实现薪资数据 API
- [ ] 前端薪资指南对接 API
- [ ] 会员权益展示组件
- [ ] 添加权益剩余额度显示

---

## 📊 预期效果

| 指标 | 当前 | 修复后 | 提升 |
|------|------|--------|------|
| 功能完成度 | 65% | 90% | +38% |
| 功能联动性 | 20% | 85% | +325% |
| 用户留存率 | 30% | 55% | +83% |
| 付费转化率 | 2% | 4.5% | +125% |
| 用户满意度 | 3.5/5 | 4.3/5 | +23% |

---

**文档状态：** 待实施  
**下次更新：** 实施完成后
