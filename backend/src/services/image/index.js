/**
 * AI 图片生成服务
 * AI Image Generation Service
 * 
 * 支持 DALL-E 3、Pollinations.ai (fallback)
 */

import fs from 'fs/promises';
import path from 'path';
import { fileURLToPath } from 'url';
import { aiService } from '../ai/index.js';
import { query } from '../../database/index.js';

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

// 图片存储目录
const UPLOAD_DIR = process.env.UPLOAD_DIR || path.join(process.cwd(), 'public', 'uploads', 'images');

/**
 * AI 图片生成服务类
 */
class ImageGenerationService {
  constructor() {
    this.ensureUploadDir();
  }

  async ensureUploadDir() {
    try {
      await fs.mkdir(UPLOAD_DIR, { recursive: true });
    } catch (error) {
      console.error('Failed to create upload directory:', error);
    }
  }

  /**
   * 生成文章配图
   * @param {string} title - 文章标题
   * @param {string[]} keywords - 关键词
   * @param {string} category - 文章分类
   * @param {object} options - 生成选项
   */
  async generateArticleImage(title, keywords = [], category = '', options = {}) {
    const { 
      style = 'professional', 
      size = '1024x1024',
      quality = 'standard',
      language = 'zh'
    } = options;

    // 构建优化后的提示词
    const prompt = this.buildImagePrompt(title, keywords, category, style, language);
    
    try {
      // 使用 AI 服务生成图片（通过 DALL-E 3 适配器）
      const result = await this.generateWithDALLE(prompt, { size, quality });
      
      // 保存到本地
      const localPath = await this.saveImageFromUrl(result.url, 'article');
      
      // 记录到数据库
      await this.saveImageRecord({
        original_url: result.url,
        local_path: localPath,
        prompt,
        title,
        keywords,
        category,
        style,
        size,
        model: 'dall-e-3',
      });

      return {
        success: true,
        url: localPath,
        original_url: result.url,
        prompt,
        alt: keywords.join(', ') || title,
      };
    } catch (error) {
      console.error('Image generation error:', error);
      return {
        success: false,
        error: error.message,
      };
    }
  }

  /**
   * 批量生成文章配图
   */
  async generateArticleImages(articleData, count = 3) {
    const { title, keywords = [], category = '' } = articleData;
    
    const images = [];
    const styles = ['professional', 'modern', 'minimalist'];
    
    for (let i = 0; i < count; i++) {
      const result = await this.generateArticleImage(title, keywords, category, {
        style: styles[i % styles.length],
      });
      
      if (result.success) {
        images.push(result);
      }
    }

    return {
      success: images.length > 0,
      images,
      total: images.length,
    };
  }

  /**
   * 根据主题生成 SEO 优化的图片
   */
  async generateSEOImage(topic, keywords = [], options = {}) {
    const prompt = `Create a professional, eye-catching featured image for an article about "${topic}". 
The image should convey: ${keywords.join(', ')}.
Style: Modern, clean, professional, suitable for a career/tech blog.
Text elements: NO text, only visual elements.
Color scheme: Professional blues, oranges, and neutrals.`;

    return this.generateWithDALLE(prompt, options);
  }

  /**
   * 构建图片生成提示词
   */
  buildImagePrompt(title, keywords, category, style, language) {
    const stylePrompts = {
      professional: 'professional business photography style, corporate aesthetic, clean and modern',
      modern: 'modern flat design, minimalist, contemporary digital art',
      minimalist: 'minimalist design, simple composition, clean background',
      illustrated: 'professional illustration, vector art style, clean lines',
      photographic: 'high-quality photography, realistic, professional lighting',
    };

    const categoryPrompts = {
      resume: 'resume, CV, career documents, professional profile',
      interview: 'job interview, meeting, professional discussion',
      career: 'career growth, professional development, success',
      visa: 'visa, passport, international travel, documents',
      tech: 'technology, computers, digital, software',
    };

    const baseStyle = stylePrompts[style] || stylePrompts.professional;
    const categoryContext = categoryPrompts[category] || category;
    
    const mainKeyword = keywords[0] || title;
    
    let prompt = `Create a professional featured image for an article titled "${title}".
Main theme: ${mainKeyword}
${categoryContext ? `Context: ${categoryContext}` : ''}
Style: ${baseStyle}
Requirements:
- NO text or letters in the image
- Clean, professional composition
- Suitable for blog header/featured image
- High quality, eye-catching
- Color scheme: warm oranges and professional blues on clean background`;

    if (language === 'zh') {
      prompt += '\n- Asian professional context where appropriate';
    }

    return prompt;
  }

  /**
   * 使用 DALL-E 3 生成图片
   */
  async generateWithDALLE(prompt, options = {}) {
    const { size = '1024x1024', quality = 'standard' } = options;
    
    // 调用 AI 服务的图像生成适配器
    try {
      const adapter = aiService.getAdapter?.('openai');
      if (!adapter || !adapter.generateImage) {
        throw new Error('DALL-E adapter not available');
      }

      const result = await adapter.generateImage(prompt, {
        model: 'dall-e-3',
        size,
        quality,
        n: 1,
      });

      return {
        url: result.url,
        revised_prompt: result.revised_prompt,
      };
    } catch (error) {
      console.error('DALL-E generation failed:', error);
      
      // 降级方案：使用占位图片服务
      return this.getFallbackImage(prompt);
    }
  }

  /**
   * 降级图片方案
   */
  getFallbackImage(prompt) {
    // 使用 Pollinations.ai 免费 AI 图片生成
    const encodedPrompt = encodeURIComponent(prompt.substring(0, 200));
    return {
      url: `https://image.pollinations.ai/prompt/${encodedPrompt}?width=1024&height=1024&nologo=true`,
      revised_prompt: prompt,
    };
  }

  /**
   * 从 URL 保存图片到本地
   */
  async saveImageFromUrl(url, type = 'article') {
    try {
      const response = await fetch(url);
      if (!response.ok) {
        throw new Error(`Failed to download image: ${response.status}`);
      }

      const buffer = await response.arrayBuffer();
      
      // 生成文件名
      const timestamp = Date.now();
      const random = Math.random().toString(36).substring(2, 8);
      const filename = `${type}_${timestamp}_${random}.png`;
      
      // 按日期组织目录
      const dateDir = new Date().toISOString().split('T')[0];
      const fullDir = path.join(UPLOAD_DIR, dateDir);
      await fs.mkdir(fullDir, { recursive: true });
      
      const filePath = path.join(fullDir, filename);
      await fs.writeFile(filePath, Buffer.from(buffer));

      // 返回相对 URL 路径
      return `/uploads/images/${dateDir}/${filename}`;
    } catch (error) {
      console.error('Save image error:', error);
      // 返回原始 URL
      return url;
    }
  }

  /**
   * 保存图片记录到数据库
   */
  async saveImageRecord(data) {
    await query(
      `INSERT INTO generated_images 
       (original_url, local_path, prompt, title, keywords, category, style, size, model, created_at)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, NOW())`,
      [data.original_url, data.local_path, data.prompt, data.title, 
       JSON.stringify(data.keywords), data.category, data.style, data.size, data.model]
    );
  }

  /**
   * 获取生成的图片列表
   */
  async getGeneratedImages(options = {}) {
    const { page = 1, limit = 20, category } = options;
    const offset = (page - 1) * limit;

    let sql = 'SELECT * FROM generated_images';
    const params = [];
    
    if (category) {
      sql += ' WHERE category = $1';
      params.push(category);
    }
    
    sql += ' ORDER BY created_at DESC LIMIT $' + (params.length + 1) + ' OFFSET $' + (params.length + 2);
    params.push(limit, offset);

    const result = await query(sql, params);
    
    // 获取总数
    const countResult = await query(
      'SELECT COUNT(*) FROM generated_images' + (category ? ' WHERE category = $1' : ''),
      category ? [category] : []
    );

    return {
      images: result.rows,
      pagination: {
        page,
        limit,
        total: parseInt(countResult.rows[0].count),
      },
    };
  }

  /**
   * 删除图片
   */
  async deleteImage(id) {
    const result = await query('SELECT local_path FROM generated_images WHERE id = $1', [id]);
    
    if (result.rows.length > 0) {
      const { local_path } = result.rows[0];
      
      // 删除本地文件
      if (local_path && local_path.startsWith('/uploads/')) {
        const fullPath = path.join(process.cwd(), 'public', local_path);
        try {
          await fs.unlink(fullPath);
        } catch (error) {
          console.error('Delete file error:', error);
        }
      }
      
      // 删除数据库记录
      await query('DELETE FROM generated_images WHERE id = $1', [id]);
    }

    return { success: true };
  }
}

// 导出单例
export const imageService = new ImageGenerationService();
export default imageService;
