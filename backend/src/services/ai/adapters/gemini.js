/**
 * Google Gemini 适配器
 * Google Gemini Adapter
 */

import { GoogleGenerativeAI } from '@google/generative-ai';
import { BaseAdapter } from './base.js';

export class GeminiAdapter extends BaseAdapter {
  constructor(apiKey) {
    super({ name: 'Gemini' });
    
    if (!apiKey) {
      throw new Error('Gemini API key is not configured');
    }

    this.client = new GoogleGenerativeAI(apiKey);
  }

  formatMessages(messages) {
    // Gemini 使用不同的消息格式
    // 系统消息需要特殊处理
    let systemInstruction = '';
    const conversation = [];

    for (const msg of messages) {
      if (msg.role === 'system') {
        systemInstruction = msg.content;
      } else {
        conversation.push({
          role: msg.role === 'assistant' ? 'model' : 'user',
          parts: [{ text: msg.content }],
        });
      }
    }

    return { systemInstruction, conversation };
  }

  async chat({ model, messages, temperature = 0.3, maxTokens = 4096, json = false }) {
    try {
      const { systemInstruction, conversation } = this.formatMessages(messages);

      const genModel = this.client.getGenerativeModel({
        model,
        systemInstruction: systemInstruction || undefined,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
          responseMimeType: json ? 'application/json' : 'text/plain',
        },
      });

      // 如果是单轮对话，直接生成
      if (conversation.length === 1) {
        const result = await genModel.generateContent(conversation[0].parts[0].text);
        return result.response.text();
      }

      // 多轮对话
      const chat = genModel.startChat({
        history: conversation.slice(0, -1),
      });

      const lastMessage = conversation[conversation.length - 1];
      const result = await chat.sendMessage(lastMessage.parts[0].text);
      
      return result.response.text();
    } catch (error) {
      return this.handleError(error);
    }
  }

  async *stream({ model, messages, temperature = 0.3, maxTokens = 4096 }) {
    try {
      const { systemInstruction, conversation } = this.formatMessages(messages);

      const genModel = this.client.getGenerativeModel({
        model,
        systemInstruction: systemInstruction || undefined,
        generationConfig: {
          temperature,
          maxOutputTokens: maxTokens,
        },
      });

      let result;
      if (conversation.length === 1) {
        result = await genModel.generateContentStream(conversation[0].parts[0].text);
      } else {
        const chat = genModel.startChat({
          history: conversation.slice(0, -1),
        });
        result = await chat.sendMessageStream(conversation[conversation.length - 1].parts[0].text);
      }

      for await (const chunk of result.stream) {
        const text = chunk.text();
        if (text) {
          yield text;
        }
      }
    } catch (error) {
      this.handleError(error);
    }
  }

  handleError(error) {
    if (error.message?.includes('API key not valid')) {
      throw new Error('Gemini API 密钥无效');
    }
    if (error.message?.includes('quota')) {
      throw new Error('Gemini API 配额不足');
    }
    if (error.message?.includes('rate limit')) {
      throw new Error('Gemini 请求频率超限，请稍后重试');
    }
    throw new Error(`Gemini API 错误: ${error.message}`);
  }

  isAvailable() {
    return !!this.client;
  }
}
