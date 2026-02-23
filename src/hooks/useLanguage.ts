/**
 * 语言切换 Hook
 * Language Switch Hook
 */

import { useState, useCallback } from 'react';
import i18n from '../i18n';

export type LanguageCode = 'zh' | 'en';

export function useLanguage() {
  const [currentLang, setCurrentLang] = useState<LanguageCode>(() => {
    if (typeof window === 'undefined') return 'zh';
    const stored = localStorage.getItem('i18nextLng') as LanguageCode;
    return stored || 'zh';
  });

  const changeLanguage = useCallback(async (lang: LanguageCode) => {
    try {
      await i18n.changeLanguage(lang);
      setCurrentLang(lang);
      localStorage.setItem('i18nextLng', lang);
      
      // 触发自定义事件
      window.dispatchEvent(new CustomEvent('language-changed', { detail: { lang } }));
    } catch (error) {
      console.error('Failed to change language:', error);
    }
  }, []);

  const toggleLanguage = useCallback(() => {
    const newLang = currentLang === 'zh' ? 'en' : 'zh';
    changeLanguage(newLang);
  }, [currentLang, changeLanguage]);

  return {
    language: currentLang,
    changeLanguage,
    toggleLanguage,
    isChinese: currentLang === 'zh',
    isEnglish: currentLang === 'en',
  };
}

export default useLanguage;
