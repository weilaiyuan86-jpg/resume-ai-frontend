/**
 * AI 模型适配器基类
 * Base AI Model Adapter
 */

export class BaseAdapter {
  constructor(config) {
    this.config = config;
    this.name = config.name || 'BaseAdapter';
  }

  /**
   * 发送聊天请求
   * @param {Object} params - 请求参数
   * @returns {Promise<string>} - 响应内容
   */
  async chat(params) {
    throw new Error('chat() method must be implemented by subclass');
  }

  /**
   * 流式聊天请求
   * @param {Object} params - 请求参数
   * @returns {AsyncGenerator<string>} - 流式响应
   */
  async *stream(params) {
    throw new Error('stream() method must be implemented by subclass');
  }

  /**
   * 验证配置
   */
  validateConfig() {
    throw new Error('validateConfig() method must be implemented by subclass');
  }

  /**
   * 格式化消息为适配器特定格式
   */
  formatMessages(messages) {
    return messages;
  }

  /**
   * 解析响应
   */
  parseResponse(response) {
    return response;
  }

  /**
   * 处理错误
   */
  handleError(error) {
    console.error(`[${this.name}] Error:`, error);
    throw error;
  }

  /**
   * 检查是否可用
   */
  isAvailable() {
    return true;
  }
}
