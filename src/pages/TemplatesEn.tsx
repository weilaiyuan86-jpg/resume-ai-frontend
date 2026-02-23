/**
 * English Version of Templates Page
 * Simply wraps the main Templates component with English language setting
 */

import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import TemplatesPage from './Templates';

export default function TemplatesEnPage() {
  const { i18n } = useTranslation();

  useEffect(() => {
    // Set language to English when this page loads
    i18n.changeLanguage('en');
    localStorage.setItem('i18nextLng', 'en');

    return () => {
      // Reset to Chinese when leaving (optional, based on requirements)
      // i18n.changeLanguage('zh');
      // localStorage.setItem('i18nextLng', 'zh');
    };
  }, [i18n]);

  return <TemplatesPage />;
}
