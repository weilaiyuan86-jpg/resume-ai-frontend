import { createRequire } from 'module';
import mammoth from 'mammoth';

const require = createRequire(import.meta.url);
const pdfParse = require('pdf-parse');

/**
 * 解析 PDF 文件
 * @param {Buffer} buffer - 文件缓冲区
 * @returns {Promise<string>} 提取的文本
 */
async function parsePDF(buffer) {
  try {
    const data = await pdfParse(buffer);
    return data.text || '';
  } catch (error) {
    throw new Error(`PDF parsing failed: ${error.message}`);
  }
}

/**
 * 解析 Word 文档 (DOC/DOCX)
 * @param {Buffer} buffer - 文件缓冲区
 * @returns {Promise<string>} 提取的文本
 */
async function parseWord(buffer) {
  try {
    const result = await mammoth.extractRawText({ buffer });
    return result.value || '';
  } catch (error) {
    throw new Error(`Word parsing failed: ${error.message}`);
  }
}

/**
 * 解析文件
 * @param {Buffer} buffer - 文件缓冲区
 * @param {string} mimeType - 文件 MIME 类型
 * @returns {Promise<{ success: boolean, content?: string, error?: string }>}
 */
export async function parseFile(buffer, mimeType) {
  try {
    let content = '';

    switch (mimeType) {
      case 'application/pdf':
        content = await parsePDF(buffer);
        break;
      case 'application/msword':
      case 'application/vnd.openxmlformats-officedocument.wordprocessingml.document':
        content = await parseWord(buffer);
        break;
      default:
        // 尝试作为纯文本解析
        content = buffer.toString('utf-8');
    }

    // 清理文本
    content = content
      .replace(/\r\n/g, '\n')  // 统一换行符
      .replace(/\r/g, '\n')
      .replace(/\n{3,}/g, '\n\n')  // 移除多余空行
      .trim();

    if (!content || content.length < 50) {
      return {
        success: false,
        error: 'Extracted content is too short or empty. Please check if the file is corrupted.',
      };
    }

    return {
      success: true,
      content,
    };
  } catch (error) {
    return {
      success: false,
      error: error.message || 'Failed to parse file',
    };
  }
}

/**
 * 验证文件类型
 * @param {string} mimeType - 文件 MIME 类型
 * @returns {boolean}
 */
export function isValidFileType(mimeType) {
  const validTypes = [
    'application/pdf',
    'application/msword',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document',
    'text/plain',
  ];
  return validTypes.includes(mimeType);
}

/**
 * 获取文件扩展名
 * @param {string} mimeType - 文件 MIME 类型
 * @returns {string}
 */
export function getFileExtension(mimeType) {
  const extensions = {
    'application/pdf': '.pdf',
    'application/msword': '.doc',
    'application/vnd.openxmlformats-officedocument.wordprocessingml.document': '.docx',
    'text/plain': '.txt',
  };
  return extensions[mimeType] || '';
}
