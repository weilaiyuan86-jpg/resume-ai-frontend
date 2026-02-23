/**
 * 简历草稿 API
 * Resume Draft API
 * 
 * 支持简历草稿的云端保存和同步
 */

import express from 'express';
import crypto from 'crypto';
import { requireAuth } from '../../middleware/auth.js';
import { query } from '../../database/index.js';

const router = express.Router();
const resumeEncryptionKey = process.env.RESUME_DATA_ENCRYPTION_KEY || '';

const getResumeKey = () => {
  if (!resumeEncryptionKey) {
    return null;
  }
  return crypto.createHash('sha256').update(resumeEncryptionKey).digest();
};

const encryptResumeData = (data) => {
  if (!data) {
    return null;
  }
  const key = getResumeKey();
  if (!key) {
    return data;
  }
  const iv = crypto.randomBytes(12);
  const cipher = crypto.createCipheriv('aes-256-gcm', key, iv);
  const json = JSON.stringify(data);
  const encrypted = Buffer.concat([cipher.update(json, 'utf8'), cipher.final()]);
  const tag = cipher.getAuthTag();
  return {
    encrypted: true,
    iv: iv.toString('base64'),
    ciphertext: encrypted.toString('base64'),
    tag: tag.toString('base64'),
  };
};

const decryptResumeData = (raw) => {
  if (!raw) {
    return null;
  }
  let value = raw;
  if (typeof raw === 'string') {
    try {
      value = JSON.parse(raw);
    } catch (e) {
      return null;
    }
  }
  if (value && value.encrypted && value.ciphertext && value.iv && value.tag) {
    const key = getResumeKey();
    if (!key) {
      return null;
    }
    try {
      const iv = Buffer.from(value.iv, 'base64');
      const tag = Buffer.from(value.tag, 'base64');
      const ciphertext = Buffer.from(value.ciphertext, 'base64');
      const decipher = crypto.createDecipheriv('aes-256-gcm', key, iv);
      decipher.setAuthTag(tag);
      const decrypted = Buffer.concat([decipher.update(ciphertext), decipher.final()]).toString('utf8');
      return JSON.parse(decrypted);
    } catch (error) {
      console.error('Decrypt resume data failed:', error);
      return null;
    }
  }
  return value;
};

// 所有路由需要登录
router.use(requireAuth);

/**
 * POST /api/resume/draft/save
 * 保存简历草稿到云端
 */
router.post('/draft/save', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { resumeData, autoSave = true } = req.body;

    if (!resumeData) {
      console.warn('Resume draft save validation failed', {
        userId,
        ip: req.ip,
      });
      return res.status(400).json({
        success: false,
        error: '简历数据不能为空',
      });
    }

    const storedValue = encryptResumeData(resumeData) || resumeData;

    const existing = await query(
      'SELECT id FROM resume_drafts WHERE user_id = $1',
      [userId]
    );

    let result;
    if (existing.rows.length > 0) {
      result = await query(
        `UPDATE resume_drafts
         SET resume_data = $1,
             updated_at = NOW(),
             auto_save = $2
         WHERE user_id = $3
         RETURNING *`,
        [JSON.stringify(storedValue), autoSave, userId]
      );
    } else {
      result = await query(
        `INSERT INTO resume_drafts
         (user_id, resume_data, auto_save)
         VALUES ($1, $2, $3)
         RETURNING *`,
        [userId, JSON.stringify(storedValue), autoSave]
      );
    }

    console.info('Resume draft saved', {
      userId,
      draftId: result.rows[0].id,
      autoSave,
      ip: req.ip,
    });

    res.json({
      success: true,
      message: autoSave ? '草稿已自动保存' : '草稿已保存',
      data: {
        id: result.rows[0].id,
        updatedAt: result.rows[0].updated_at,
      },
    });
  } catch (error) {
    console.error('Resume draft save error', {
      error: error instanceof Error ? error.message : String(error),
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: error.message || '保存草稿失败',
    });
  }
});

/**
 * GET /api/resume/draft/get
 * 获取用户的简历草稿
 */
router.get('/draft/get', async (req, res) => {
  try {
    const userId = req.user?.id;

    const result = await query(
      'SELECT resume_data, updated_at, auto_save FROM resume_drafts WHERE user_id = $1',
      [userId]
    );

    if (result.rows.length === 0) {
      console.info('Resume draft get: no draft', {
        userId,
        ip: req.ip,
      });
      return res.json({
        success: true,
        data: null,
        message: '暂无草稿',
      });
    }

    const decrypted = decryptResumeData(result.rows[0].resume_data);

    console.info('Resume draft get: success', {
      userId,
      hasData: !!decrypted,
      ip: req.ip,
    });

    res.json({
      success: true,
      data: {
        resumeData: decrypted,
        updatedAt: result.rows[0].updated_at,
        autoSave: result.rows[0].auto_save,
      },
    });
  } catch (error) {
    console.error('Resume draft get error', {
      error: error instanceof Error ? error.message : String(error),
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: error.message || '获取草稿失败',
    });
  }
});

/**
 * POST /api/resume/draft/sync
 * 同步本地和云端草稿（解决冲突）
 */
router.post('/draft/sync', async (req, res) => {
  try {
    const userId = req.user?.id;
    const { localData, cloudUpdatedAt, conflictResolution = 'newer' } = req.body;

    // 获取云端草稿
    const cloudResult = await query(
      'SELECT resume_data, updated_at FROM resume_drafts WHERE user_id = $1',
      [userId]
    );

    if (cloudResult.rows.length === 0) {
      console.info('Resume draft sync: no cloud draft', {
        userId,
        ip: req.ip,
      });
      return res.json({
        success: true,
        action: 'use_local',
        message: '云端无草稿，使用本地数据',
      });
    }

    const cloudData = decryptResumeData(cloudResult.rows[0].resume_data);
    const cloudTime = new Date(cloudResult.rows[0].updated_at).getTime();
    const localTime = new Date(cloudUpdatedAt).getTime();

    let action = '';
    let finalData = null;

    if (conflictResolution === 'local') {
      action = 'use_local';
      finalData = localData;
    } else if (conflictResolution === 'cloud') {
      action = 'use_cloud';
      finalData = cloudData;
    } else if (conflictResolution === 'newer') {
      if (localTime >= cloudTime) {
        action = 'use_local';
        finalData = localData;
      } else {
        action = 'use_cloud';
        finalData = cloudData;
      }
    } else {
      // 需要用户手动选择
      return res.json({
        success: true,
        action: 'need_choice',
        message: '检测到冲突，请选择使用哪个版本',
        data: {
          local: {
            data: localData,
            updatedAt: new Date(localTime).toISOString(),
          },
          cloud: {
            data: cloudData,
            updatedAt: new Date(cloudTime).toISOString(),
          },
        },
      });
    }

    if (finalData) {
      const stored = encryptResumeData(finalData) || finalData;
      await query(
        `INSERT INTO resume_drafts (user_id, resume_data)
         VALUES ($1, $2)
         ON CONFLICT (user_id) DO UPDATE SET resume_data = $2, updated_at = NOW()`,
        [userId, JSON.stringify(stored)]
      );
    }

    console.info('Resume draft sync completed', {
      userId,
      action,
      ip: req.ip,
    });

    res.json({
      success: true,
      action,
      message: action === 'use_local' ? '使用本地数据并已同步到云端' : '使用云端数据',
      data: finalData,
    });
  } catch (error) {
    console.error('Resume draft sync error', {
      error: error instanceof Error ? error.message : String(error),
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: error.message || '同步草稿失败',
    });
  }
});

/**
 * DELETE /api/resume/draft/delete
 * 删除云端草稿
 */
router.delete('/draft/delete', async (req, res) => {
  try {
    const userId = req.user?.id;

    await query('DELETE FROM resume_drafts WHERE user_id = $1', [userId]);

    console.info('Resume draft deleted', {
      userId,
      ip: req.ip,
    });

    res.json({
      success: true,
      message: '草稿已删除',
    });
  } catch (error) {
    console.error('Resume draft delete error', {
      error: error instanceof Error ? error.message : String(error),
      userId: req.user?.id,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: error.message || '删除草稿失败',
    });
  }
});

export default router;
