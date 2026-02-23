/**
 * DeepSeek 适配器
 * DeepSeek Adapter
 */

import OpenAI from 'openai';
import { BaseAdapter } from './base.js';

export class DeepSeekAdapter extends BaseAdapter {
  constructor(apiKey) {
    super({ name: 'DeepSeek' });
    
    if (!apiKey) {
      throw new Error('DeepSeek API key is not configured');
    }

    // DeepSeek 使用 OpenAI 兼容的 API 格式
    this.client = new OpenAI({
      apiKey,
      baseURL: 'https://api.deepseek.com/v1',
      timeout: 60000,
    });
  }

  async chat({ model, messages, temperature = 0.3, maxTokens = 4096, json = false }) {
    try {
      const completion = await this.client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        ...(json && { response_format: { type: 'json_object' } }),
      });

      return completion.choices[0]?.message?.content || '';
    } catch (error) {
      return this.handleError(error);
    }
  }

  async *stream({ model, messages, temperature = 0.3, maxTokens = 4096 }) {
    try {
      const stream = await this.client.chat.completions.create({
        model,
        messages,
        temperature,
        max_tokens: maxTokens,
        stream: true,
      });

      for await (const chunk of stream) {
        const content = chunk.choices[0]?.delta?.content;
        if (content) {
          yield content;
        }
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  handleError(error) {
    if (error.status === 402) {
      throw new Error('DeepSeek API 余额不足，请充值');
    }
    if (error.status === 401) {
      throw new Error('DeepSeek API 密钥无效');
    }
    if (error.status === 429) {
      throw new Error('DeepSeek 请求频率超限，请稍后重试');
    }
    if (error.status === 413) {
      throw new Error('输入内容过长，请缩短后重试');
    }
    throw new Error(`DeepSeek API 错误: ${error.message}`);
  }

  isAvailable() {
    return !!this.client;
  }
}
