/**
 * ATS 分析 API 路由
 * ATS Analysis Routes
 */

import express from 'express';
import { optionalAuth } from '../../middleware/auth.js';
import { atsAnalysisService } from '../../services/ats/index.js';
import { entitlementService } from '../../services/entitlementService.js';

const router = express.Router();

/**
 * POST /api/ats/analyze
 * 分析简历的 ATS 兼容性
 */
router.post('/analyze', optionalAuth, async (req, res) => {
  const startTime = Date.now();
  
  try {
    const {
      resumeContent,
      jobDescription,
      jobTitle,
      company,
      keywords,
      language = 'zh',
    } = req.body;

    // 验证输入
    if (!resumeContent || resumeContent.trim().length < 50) {
      return res.status(400).json({
        success: false,
        error: '简历内容过短，无法进行分析',
      });
    }

    const userId = req.user?.id;
    
    // 检查用户权益（登录用户）
    if (userId) {
      const entitlement = await entitlementService.checkEntitlement(userId, 'ats_check');
      
      if (!entitlement.allowed && entitlement.limit !== -1) {
        return res.status(403).json({
          success: false,
          error: 'ATS 检测次数已用完',
          upgradeRequired: true,
          featureName: entitlement.featureName,
          currentUsage: entitlement.currentUsage,
          limit: entitlement.limit,
        });
      }
    }

    // 执行 ATS 分析
    const analysisResult = await atsAnalysisService.analyzeResume({
      resumeContent,
      jobDescription,
      jobTitle,
      company,
      keywords,
      language,
    });

    if (!analysisResult.success) {
      return res.status(500).json({
        success: false,
        error: analysisResult.error,
      });
    }

    // 记录使用量（登录用户）
    if (userId) {
      await entitlementService.recordUsage(userId, 'ats_check', 1);
    }

    // 获取行业基准
    const benchmarks = await atsAnalysisService.getIndustryBenchmarks(jobTitle || '');

    // 添加元数据
    analysisResult.meta = {
      ...analysisResult.meta,
      latencyMs: Date.now() - startTime,
      benchmarks: benchmarks.success ? benchmarks.benchmarks : null,
    };

    res.json({
      success: true,
      data: analysisResult.data,
      meta: analysisResult.meta,
    });
  } catch (error) {
    console.error('ATS analyze error:', error);
    res.status(500).json({
      success: false,
      error: error.message || '分析失败，请稍后重试',
    });
  }
});

/**
 * POST /api/ats/save-history
 * 保存分析历史
 */
router.post('/save-history', optionalAuth, async (req, res) => {
  try {
    const { fileName, jobTitle, score, result } = req.body;
    const userId = req.user?.id || null;
    const anonymousId = req.user?.id ? null : req.ip;

    const saveResult = await atsAnalysisService.saveAnalysis({
      userId,
      anonymousId,
      fileName,
      jobTitle,
      score,
      result,
    });

    if (saveResult.success) {
      res.json({
        success: true,
        id: saveResult.id,
      });
    } else {
      res.status(500).json({
        success: false,
        error: saveResult.error,
      });
    }
  } catch (error) {
    console.error('Save history error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ats/history
 * 获取分析历史
 */
router.get('/history', optionalAuth, async (req, res) => {
  try {
    const userId = req.user?.id || req.ip;
    const limit = parseInt(req.query.limit || '10', 10);

    const result = await atsAnalysisService.getAnalysisHistory({
      userId,
      anonymousId: userId,
      limit,
    });

    if (result.success) {
      res.json({
        success: true,
        history: result.history,
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Get history error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

/**
 * GET /api/ats/benchmarks
 * 获取行业基准分数
 */
router.get('/benchmarks', optionalAuth, async (req, res) => {
  try {
    const { jobTitle = '', industry = '' } = req.query;
    
    const result = await atsAnalysisService.getIndustryBenchmarks(jobTitle, industry);
    
    if (result.success) {
      res.json({
        success: true,
        benchmarks: result.benchmarks,
      });
    } else {
      res.status(500).json({
        success: false,
        error: result.error,
      });
    }
  } catch (error) {
    console.error('Get benchmarks error:', error);
    res.status(500).json({
      success: false,
      error: error.message,
    });
  }
});

export default router;
