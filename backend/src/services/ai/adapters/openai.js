/**
 * OpenAI 适配器
 * OpenAI Adapter
 */

import OpenAI from 'openai';
import { BaseAdapter } from './base.js';

export class OpenAIAdapter extends BaseAdapter {
  constructor(apiKey) {
    super({ name: 'OpenAI' });
    
    if (!apiKey || apiKey === 'sk-placeholder-key-for-development') {
      throw new Error('OpenAI API key is not configured');
    }

    this.client = new OpenAI({
      apiKey,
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
    if (error.code === 'insufficient_quota') {
      throw new Error('OpenAI API 配额不足，请检查账户余额');
    }
    if (error.code === 'invalid_api_key') {
      throw new Error('OpenAI API 密钥无效');
    }
    if (error.code === 'rate_limit_exceeded') {
      throw new Error('OpenAI 请求频率超限，请稍后重试');
    }
    if (error.code === 'context_length_exceeded') {
      throw new Error('输入内容过长，请缩短后重试');
    }
    throw new Error(`OpenAI API 错误: ${error.message}`);
  }

  isAvailable() {
    return !!this.client;
  }
}
