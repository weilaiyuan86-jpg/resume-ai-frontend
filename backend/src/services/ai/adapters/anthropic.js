/**
 * Anthropic Claude 适配器
 * Anthropic Claude Adapter
 */

import Anthropic from '@anthropic-ai/sdk';
import { BaseAdapter } from './base.js';

export class AnthropicAdapter extends BaseAdapter {
  constructor(apiKey) {
    super({ name: 'Anthropic' });
    
    if (!apiKey) {
      throw new Error('Anthropic API key is not configured');
    }

    this.client = new Anthropic({
      apiKey,
      timeout: 60000,
    });
  }

  formatMessages(messages) {
    // Claude 使用不同的角色名称
    let system = '';
    const conversation = [];

    for (const msg of messages) {
      if (msg.role === 'system') {
        system = msg.content;
      } else {
        conversation.push({
          role: msg.role === 'assistant' ? 'assistant' : 'user',
          content: msg.content,
        });
      }
    }

    return { system, conversation };
  }

  async chat({ model, messages, temperature = 0.3, maxTokens = 4096, json = false }) {
    try {
      const { system, conversation } = this.formatMessages(messages);

      const response = await this.client.messages.create({
        model,
        max_tokens: maxTokens,
        temperature,
        system: system || undefined,
        messages: conversation,
      });

      let content = response.content[0]?.text || '';

      // 如果要求 JSON，尝试提取 JSON 部分
      if (json && content) {
        const jsonMatch = content.match(/\{[\s\S]*\}/);
        if (jsonMatch) {
          content = jsonMatch[0];
        }
      }

      return content;
    } catch (error) {
      return this.handleError(error);
    }
  }

  async *stream({ model, messages, temperature = 0.3, maxTokens = 4096 }) {
    try {
      const { system, conversation } = this.formatMessages(messages);

      const stream = await this.client.messages.create({
        model,
        max_tokens: maxTokens,
        temperature,
        system: system || undefined,
        messages: conversation,
        stream: true,
      });

      for await (const event of stream) {
        if (event.type === 'content_block_delta') {
          const text = event.delta?.text;
          if (text) {
            yield text;
          }
        }
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  handleError(error) {
    if (error.status === 401) {
      throw new Error('Anthropic API 密钥无效');
    }
    if (error.status === 429) {
      throw new Error('Anthropic 请求频率超限，请稍后重试');
    }
    if (error.status === 413) {
      throw new Error('输入内容过长，请缩短后重试');
    }
    if (error.status === 529) {
      throw new Error('Anthropic 服务过载，请稍后重试');
    }
    throw new Error(`Anthropic API 错误: ${error.message}`);
  }

  isAvailable() {
    return !!this.client;
  }
}
