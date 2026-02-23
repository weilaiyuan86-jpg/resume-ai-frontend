/**
 * 简历相关 API 路由
 * Resume API Routes
 */

import { Router } from 'express';
import { optionalAuth } from '../../middleware/auth.js';
import { recordResumeCreated } from '../../services/userStatsMemory.js';

const router = Router();

const mockResumes = [];

/**
 * 获取用户简历列表
 * GET /api/resume
 */
router.get('/', optionalAuth, async (req, res) => {
  try {
    // TODO: 从数据库获取用户简历
    // const userId = req.user.id;
    // const resumes = await db.resumes.findAll({ where: { userId } });

    res.json({
      success: true,
      data: mockResumes,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取简历列表失败',
      },
    });
  }
});

/**
 * 获取单个简历
 * GET /api/resume/:id
 */
router.get('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    // TODO: 从数据库获取
    // const resume = await db.resumes.findOne({ where: { id, userId: req.user.id } });
    
    const resume = mockResumes.find(r => r.id === id);
    
    if (!resume) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '简历不存在',
        },
      });
    }

    res.json({
      success: true,
      data: resume,
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取简历失败',
      },
    });
  }
});

/**
 * 创建简历
 * POST /api/resume
 */
router.post('/', optionalAuth, async (req, res) => {
  try {
    const resumeData = req.body;
    const userId = req.user?.userId || null;
    
    const newResume = {
      id: `resume_${Date.now()}`,
      userId,
      ...resumeData,
      createdAt: new Date().toISOString(),
      updatedAt: new Date().toISOString(),
    };
    
    mockResumes.push(newResume);

    if (userId) {
      recordResumeCreated(userId);
    }

    res.status(201).json({
      success: true,
      data: newResume,
      message: '简历创建成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建简历失败',
      },
    });
  }
});

/**
 * 更新简历
 * PUT /api/resume/:id
 */
router.put('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    const updates = req.body;
    
    const index = mockResumes.findIndex(r => r.id === id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '简历不存在',
        },
      });
    }

    mockResumes[index] = {
      ...mockResumes[index],
      ...updates,
      updatedAt: new Date().toISOString(),
    };

    res.json({
      success: true,
      data: mockResumes[index],
      message: '简历更新成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '更新简历失败',
      },
    });
  }
});

/**
 * 删除简历
 * DELETE /api/resume/:id
 */
router.delete('/:id', async (req, res) => {
  try {
    const { id } = req.params;
    
    const index = mockResumes.findIndex(r => r.id === id);
    if (index === -1) {
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '简历不存在',
        },
      });
    }

    mockResumes.splice(index, 1);

    res.json({
      success: true,
      message: '简历删除成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '删除简历失败',
      },
    });
  }
});

/**
 * 解析简历文件
 * POST /api/resume/parse
 */
router.post('/parse', async (req, res) => {
  try {
    // TODO: 实现 PDF/DOCX 解析
    // 使用库如: pdf-parse, mammoth 等

    res.json({
      success: true,
      data: {
        text: '解析的简历文本...',
        parsed: {
          name: '',
          email: '',
          phone: '',
          experience: [],
          education: [],
        },
      },
    });
  } catch (error) {
    res.status(400).json({
      success: false,
      error: {
        code: 'UPLOAD_FAILED',
        message: '简历解析失败',
      },
    });
  }
});

export { router as resumeRouter };
