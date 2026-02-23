/**
 * ATS 文件解析 API
 * ATS File Parser API
 * 
 * POST /api/ats/parse-file
 * 解析 PDF/DOC/DOCX 文件并返回提取的文本内容
 */

import express from 'express';
import { parseFile, isValidFileType } from '../../services/fileParser.js';

const router = express.Router();

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

/**
 * POST /api/ats/parse-file
 * 解析上传的文件
 */
router.post('/parse-file', async (req, res) => {
  try {
    // 检查是否有文件上传
    if (!req.files || !req.files.file) {
      return res.status(400).json({
        success: false,
        message: 'No file uploaded',
      });
    }

    const file = req.files.file;

    // 验证文件大小
    if (file.size > MAX_FILE_SIZE) {
      return res.status(400).json({
        success: false,
        message: 'File too large. Maximum size is 10MB',
      });
    }

    // 验证文件类型
    if (!isValidFileType(file.mimetype)) {
      return res.status(400).json({
        success: false,
        message: 'Invalid file type. Only PDF, DOC, DOCX are supported',
      });
    }

    // 解析文件
    const result = await parseFile(file.data, file.mimetype);

    if (!result.success) {
      return res.status(422).json({
        success: false,
        message: result.error,
      });
    }

    // 返回解析结果
    res.json({
      success: true,
      content: result.content,
      metadata: {
        fileName: file.name,
        fileType: file.mimetype,
        fileSize: file.size,
        charCount: result.content.length,
        wordCount: result.content.split(/\s+/).filter(w => w.length > 0).length,
      },
    });
  } catch (error) {
    console.error('File parse error:', error);
    res.status(500).json({
      success: false,
      message: 'Internal server error during file parsing',
      error: process.env.NODE_ENV === 'development' ? error.message : undefined,
    });
  }
});

export default router;
