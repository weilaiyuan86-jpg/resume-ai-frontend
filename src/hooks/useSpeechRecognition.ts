/**
 * 增强的语音识别 Hook
 * Enhanced Speech Recognition Hook
 * 
 * 支持中英文识别，浏览器原生 + 降级方案
 */

import { useState, useEffect, useCallback, useRef } from 'react';

export interface SpeechRecognitionOptions {
  lang?: 'zh-CN' | 'en-US' | 'en-GB';
  continuous?: boolean;
  interimResults?: boolean;
  onResult?: (transcript: string, isFinal: boolean) => void;
  onError?: (error: string) => void;
  onEnd?: () => void;
}

export interface SpeechRecognitionResult {
  transcript: string;
  isFinal: boolean;
  confidence: number;
}

export interface SpeechRecognitionReturn {
  transcript: string;
  isListening: boolean;
  isSupported: boolean;
  startListening: () => void;
  stopListening: () => void;
  resetTranscript: () => void;
  error: string | null;
  lang: string;
  setLang: (lang: 'zh-CN' | 'en-US') => void;
}

export interface RecognitionResultEvent {
  resultIndex: number;
  results: ArrayLike<{
    isFinal: boolean;
    0: { transcript: string };
  }>;
}

export interface RecognitionErrorEvent {
  error: string;
}

export interface RecognitionLike {
  continuous: boolean;
  interimResults: boolean;
  lang: string;
  start: () => void;
  stop: () => void;
  onresult: ((event: RecognitionResultEvent) => void) | null;
  onerror: ((event: RecognitionErrorEvent) => void) | null;
  onend: (() => void) | null;
  onstart: (() => void) | null;
}

export type SpeechRecognitionConstructor = new () => RecognitionLike;

export interface SpeechRecognitionWindow extends Window {
  SpeechRecognition?: SpeechRecognitionConstructor;
  webkitSpeechRecognition?: SpeechRecognitionConstructor;
}

/**
 * 使用浏览器原生 Speech Recognition API
 */
function useBrowserSpeechRecognition(
  options: SpeechRecognitionOptions = {}
): SpeechRecognitionReturn {
  const {
    lang = 'zh-CN',
    continuous = true,
    interimResults = true,
    onResult,
    onError,
    onEnd,
  } = options;

  const [transcript, setTranscript] = useState('');
  const [isListening, setIsListening] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [currentLang, setLangState] = useState(lang);
  const recognitionRef = useRef<RecognitionLike | null>(null);
  const isMountedRef = useRef(true);

  useEffect(() => {
    isMountedRef.current = true;
    return () => {
      isMountedRef.current = false;
    };
  }, []);

  useEffect(() => {
    const w = window as SpeechRecognitionWindow;
    const SpeechRecognition = w.SpeechRecognition || w.webkitSpeechRecognition;

    if (!SpeechRecognition) {
      if (isMountedRef.current) {
        console.warn('浏览器不支持语音识别');
      }
      return;
    }

    try {
      recognitionRef.current = new SpeechRecognition();
      recognitionRef.current.continuous = continuous;
      recognitionRef.current.interimResults = interimResults;
      recognitionRef.current.lang = currentLang;

      recognitionRef.current.onresult = (event: RecognitionResultEvent) => {
        if (!isMountedRef.current) return;

        let finalTranscript = '';

        for (let i = event.resultIndex; i < event.results.length; i++) {
          const result = event.results[i];
          if (result.isFinal) {
            finalTranscript += result[0].transcript;
            onResult?.(result[0].transcript, true);
          } else {
            onResult?.(result[0].transcript, false);
          }
        }

        if (finalTranscript) {
          setTranscript((prev) => {
            const newTranscript = prev ? `${prev} ${finalTranscript}` : finalTranscript;
            return newTranscript;
          });
        }
      };

      recognitionRef.current.onerror = (event: RecognitionErrorEvent) => {
        if (!isMountedRef.current) return;

        console.error('Speech recognition error:', event.error);
        let errorMessage = '语音识别错误';

        switch (event.error) {
          case 'no-speech':
            errorMessage = '未检测到语音，请重试';
            break;
          case 'audio-capture':
            errorMessage = '无法访问麦克风';
            break;
          case 'not-allowed':
            errorMessage = '麦克风权限被拒绝';
            break;
          case 'network':
            errorMessage = '网络错误';
            break;
          case 'aborted':
            return; // 用户主动停止，不显示错误
          default:
            errorMessage = `识别错误：${event.error}`;
        }

        setError(errorMessage);
        onError?.(errorMessage);
        setIsListening(false);
      };

      recognitionRef.current.onend = () => {
        if (!isMountedRef.current) return;
        setIsListening(false);
        onEnd?.();
      };

      recognitionRef.current.onstart = () => {
        if (!isMountedRef.current) return;
        setIsListening(true);
        setError(null);
      };
    } catch (err) {
      console.error('Failed to initialize speech recognition:', err);
      if (isMountedRef.current) {
        console.warn('语音识别初始化失败');
      }
    }

    return () => {
      if (recognitionRef.current) {
        recognitionRef.current.stop();
      }
    };
  }, [currentLang, continuous, interimResults, onResult, onError, onEnd]);

  const startListening = useCallback(() => {
    if (recognitionRef.current && !isListening) {
      setTranscript('');
      setError(null);
      recognitionRef.current.start();
    }
  }, [isListening]);

  const stopListening = useCallback(() => {
    if (recognitionRef.current && isListening) {
      recognitionRef.current.stop();
    }
  }, [isListening]);

  const resetTranscript = useCallback(() => {
    setTranscript('');
  }, []);

  const setLang = useCallback((newLang: 'zh-CN' | 'en-US') => {
    setLangState(newLang);
    if (recognitionRef.current) {
      recognitionRef.current.lang = newLang;
    }
  }, []);

  const isSupported = typeof window !== 'undefined' && (() => {
    const w = window as SpeechRecognitionWindow;
    return !!(w.SpeechRecognition || w.webkitSpeechRecognition);
  })();

  return {
    transcript,
    isListening,
    isSupported,
    startListening,
    stopListening,
    resetTranscript,
    error,
    lang: currentLang,
    setLang,
  };
}

/**
 * 主 Hook - 自动选择最佳语音识别方案
 */
export function useSpeechRecognition(
  options: SpeechRecognitionOptions = {}
): SpeechRecognitionReturn {
  // 优先使用浏览器原生 API
  return useBrowserSpeechRecognition(options);
}

/**
 * 检查浏览器是否支持语音识别
 */
export function isSpeechRecognitionSupported(): boolean {
  if (typeof window === 'undefined') return false;
  const speechWindow = window as Window & {
    SpeechRecognition?: unknown;
    webkitSpeechRecognition?: unknown;
  };
  return !!speechWindow.SpeechRecognition || !!speechWindow.webkitSpeechRecognition;
}

/**
 * 获取支持的语音识别语言列表
 */
export function getSupportedLanguages(): string[] {
  return ['zh-CN', 'en-US', 'en-GB'];
}

export default useSpeechRecognition;
