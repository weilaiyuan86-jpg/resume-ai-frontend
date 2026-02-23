/**
 * 更新日志 API
 * Changelog API
 */

import { Router } from 'express';
import { query } from '../../database/db.js';
import fs from 'fs';
import path from 'path';
import { fileURLToPath } from 'url';

const router = Router();
const __dirname = path.dirname(fileURLToPath(import.meta.url));

// 更新日志文件路径
const CHANGELOG_FILE = path.join(__dirname, 'changelog.json');
const VERSION_FILE = path.join(__dirname, 'version.json');
const CACHE_FILE = path.join(__dirname, 'changelog', 'cache.json');

/**
 * 获取版本号
 * GET /api/changelog/version
 */
router.get('/version', async (req, res) => {
  try {
    // 优先读取缓存
    if (fs.existsSync(CACHE_FILE)) {
      const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
      return res.json({
        success: true,
        data: {
          version: cache.version,
          updatedAt: cache.updatedAt,
        },
      });
    }

    // 读取版本文件
    if (fs.existsSync(VERSION_FILE)) {
      const version = JSON.parse(fs.readFileSync(VERSION_FILE, 'utf8'));
      return res.json({
        success: true,
        data: version,
      });
    }

    // 默认版本
    return res.json({
      success: true,
      data: {
        version: '1.0.0',
        buildDate: new Date().toISOString(),
        environment: 'production',
      },
    });
  } catch (error) {
    console.error('Get version error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取版本号失败',
      },
    });
  }
});

/**
 * 获取更新日志列表
 * GET /api/changelog
 */
router.get('/', async (req, res) => {
  try {
    const { limit = 20, page = 1 } = req.query;
    const limitNum = parseInt(String(limit), 10);
    const pageNum = parseInt(String(page), 10);

    // 优先读取缓存
    if (fs.existsSync(CACHE_FILE)) {
      const cache = JSON.parse(fs.readFileSync(CACHE_FILE, 'utf8'));
      const changelog = cache.changelog || [];
      
      // 分页
      const start = (pageNum - 1) * limitNum;
      const end = start + limitNum;
      const paginatedChangelog = changelog.slice(start, end);

      return res.json({
        success: true,
        data: {
          changelog: paginatedChangelog,
          pagination: {
            total: changelog.length,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(changelog.length / limitNum),
          },
        },
      });
    }

    // 读取更新日志文件
    if (fs.existsSync(CHANGELOG_FILE)) {
      const changelogData = JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf8'));
      const changelog = changelogData.changelog || [];
      
      // 分页
      const start = (pageNum - 1) * limitNum;
      const end = start + limitNum;
      const paginatedChangelog = changelog.slice(start, end);

      return res.json({
        success: true,
        data: {
          changelog: paginatedChangelog,
          pagination: {
            total: changelog.length,
            page: pageNum,
            limit: limitNum,
            totalPages: Math.ceil(changelog.length / limitNum),
          },
        },
      });
    }

    // 默认返回空列表
    return res.json({
      success: true,
      data: {
        changelog: [],
        pagination: {
          total: 0,
          page: pageNum,
          limit: limitNum,
          totalPages: 0,
        },
      },
    });
  } catch (error) {
    console.error('Get changelog error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取更新日志失败',
      },
    });
  }
});

/**
 * 获取特定版本的更新日志
 * GET /api/changelog/:version
 */
router.get('/:version', async (req, res) => {
  try {
    const { version } = req.params;

    // 读取更新日志文件
    if (fs.existsSync(CHANGELOG_FILE)) {
      const changelogData = JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf8'));
      const changelog = changelogData.changelog || [];
      
      // 查找特定版本
      const entry = changelog.find(item => item.version === version);

      if (entry) {
        return res.json({
          success: true,
          data: entry,
        });
      }
    }

    // 未找到
    return res.status(404).json({
      success: false,
      error: {
        code: 'NOT_FOUND',
        message: '未找到该版本的更新日志',
      },
    });
  } catch (error) {
    console.error('Get changelog entry error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取更新日志失败',
      },
    });
  }
});

/**
 * 创建新的更新记录（仅管理员）
 * POST /api/changelog
 */
router.post('/', async (req, res) => {
  try {
    // 这里可以添加管理员权限检查
    // const isAdmin = req.user?.role === 'admin';
    // if (!isAdmin) {
    //   return res.status(403).json({ ... });
    // }

    const { description, type = 'feature', author = 'system' } = req.body;

    if (!description) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '修改描述不能为空',
        },
      });
    }

    // 读取版本文件
    let version = { version: '1.0.0' };
    if (fs.existsSync(VERSION_FILE)) {
      version = JSON.parse(fs.readFileSync(VERSION_FILE, 'utf8'));
    }

    // 读取更新日志文件
    let changelogData = { changelog: [] };
    if (fs.existsSync(CHANGELOG_FILE)) {
      changelogData = JSON.parse(fs.readFileSync(CHANGELOG_FILE, 'utf8'));
    }

    // 创建新记录
    const newEntry = {
      version: version.version,
      date: new Date().toISOString(),
      description,
      type,
      author,
    };

    // 添加到开头
    changelogData.changelog.unshift(newEntry);

    // 限制记录数量
    if (changelogData.changelog.length > 100) {
      changelogData.changelog = changelogData.changelog.slice(0, 100);
    }

    // 写回文件
    fs.writeFileSync(CHANGELOG_FILE, JSON.stringify(changelogData, null, 2), 'utf8');

    // 更新缓存
    const cacheDir = path.join(__dirname, 'changelog');
    if (!fs.existsSync(cacheDir)) {
      fs.mkdirSync(cacheDir, { recursive: true });
    }
    
    const cache = {
      updatedAt: new Date().toISOString(),
      version: version.version,
      changelog: changelogData.changelog,
    };
    fs.writeFileSync(path.join(cacheDir, 'cache.json'), JSON.stringify(cache, null, 2), 'utf8');

    return res.json({
      success: true,
      data: newEntry,
      message: '更新记录已添加',
    });
  } catch (error) {
    console.error('Create changelog entry error:', error);
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '创建更新记录失败',
      },
    });
  }
});

export default router;
