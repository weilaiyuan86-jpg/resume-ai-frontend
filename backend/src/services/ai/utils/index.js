/**
 * AI 服务工具函数
 * AI Service Utilities
 */

/**
 * 输入清理函数 - 防止提示词注入
 */
export function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  
  return input
    // 移除控制字符
    .replace(/[\x00-\x1F\x7F]/g, '')
    // 限制长度
    .slice(0, 50000);
}

/**
 * 安全的 JSON 解析
 */
export function safeJSONParse(content, defaultValue = null) {
  try {
    if (!content || typeof content !== 'string') {
      throw new Error('Empty or invalid content');
    }

    // 尝试直接解析
    try {
      return JSON.parse(content);
    } catch (e) {
      // 尝试提取 JSON 部分
      const jsonMatch = content.match(/\{[\s\S]*\}/);
      if (jsonMatch) {
        return JSON.parse(jsonMatch[0]);
      }
      throw e;
    }
  } catch (error) {
    console.error('JSON parse error:', error.message);
    console.error('Content preview:', content?.slice(0, 200));
    
    if (defaultValue !== null) {
      return defaultValue;
    }
    
    throw new Error(`JSON parse error: ${error.message}`);
  }
}

/**
 * 带重试的异步函数
 */
export async function retryWithBackoff(fn, options = {}) {
  const { maxRetries = 2, delay = 1000, factor = 2 } = options;
  
  let lastError;
  
  for (let attempt = 0; attempt <= maxRetries; attempt++) {
    try {
      return await fn();
    } catch (error) {
      lastError = error;
      
      // 如果是配置错误，不重试
      if (error.message?.includes('API key') || 
          error.message?.includes('not configured')) {
        throw error;
      }
      
      // 最后一次尝试失败，抛出错误
      if (attempt === maxRetries) {
        throw error;
      }
      
      // 计算退避时间
      const waitTime = delay * Math.pow(factor, attempt);
      console.log(`Retry attempt ${attempt + 1}/${maxRetries}, waiting ${waitTime}ms...`);
      await sleep(waitTime);
    }
  }
  
  throw lastError;
}

/**
 * 睡眠函数
 */
export function sleep(ms) {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/**
 * 计算 Token 数量（简单估算）
 */
export function estimateTokens(text) {
  if (typeof text !== 'string') return 0;
  // 简单估算：英文约 4 字符/token，中文约 1 字符/token
  // 这里使用一个粗略的平均值
  return Math.ceil(text.length / 3);
}

/**
 * 截断文本到指定 Token 数
 */
export function truncateToTokens(text, maxTokens) {
  if (typeof text !== 'string') return '';
  
  const estimatedTokens = estimateTokens(text);
  if (estimatedTokens <= maxTokens) return text;
  
  // 根据比例截断
  const ratio = maxTokens / estimatedTokens;
  const targetLength = Math.floor(text.length * ratio);
  
  return text.slice(0, targetLength) + '\n...[内容已截断]';
}

/**
 * 格式化错误响应
 */
export function formatAIError(error) {
  const errorMap = {
    'timeout': { code: 'AI_TIMEOUT', status: 504, message: 'AI 服务响应超时，请稍后重试' },
    'rate limit': { code: 'RATE_LIMITED', status: 429, message: '请求频率超限，请稍后重试' },
    'quota': { code: 'QUOTA_EXCEEDED', status: 429, message: 'API 配额不足' },
    'API key': { code: 'AUTH_FAILED', status: 401, message: 'API 认证失败' },
    'JSON': { code: 'PARSE_ERROR', status: 500, message: 'AI 响应解析失败' },
    'not configured': { code: 'NOT_CONFIGURED', status: 503, message: 'AI 服务未配置' },
    'not available': { code: 'NOT_AVAILABLE', status: 503, message: 'AI 服务暂不可用' },
  };

  const errorMessage = error.message?.toLowerCase() || '';
  
  for (const [key, value] of Object.entries(errorMap)) {
    if (errorMessage.includes(key.toLowerCase())) {
      return { ...value, originalError: error.message };
    }
  }

  return {
    code: 'AI_ERROR',
    status: 500,
    message: error.message || 'AI 服务出错',
    originalError: error.message,
  };
}

/**
 * 流式响应转换器
 */
export async function* transformStream(source, transform) {
  for await (const chunk of source) {
    yield transform(chunk);
  }
}

/**
 * 合并流式文本块
 */
export function mergeStreamChunks(chunks) {
  return chunks.join('');
}
