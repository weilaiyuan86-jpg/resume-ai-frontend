/**
 * Language Switcher Component
 * Simple language toggle for header (homepage only)
 */

import { useLocation, useNavigate } from 'react-router-dom';
import { Globe } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface LanguageSwitcherProps {
  className?: string;
}

export function LanguageSwitcher({ className }: LanguageSwitcherProps) {
  const location = useLocation();
  const navigate = useNavigate();
  
  const isEnglish = location.pathname.startsWith('/en');
  
  const handleLanguageSwitch = () => {
    const currentPath = location.pathname;
    
    if (isEnglish) {
      // English -> Chinese: /en/xxx -> /xxx
      const newPath = currentPath.replace(/^\/en/, '') || '/';
      navigate(newPath);
    } else {
      // Chinese -> English: /xxx -> /en/xxx
      const newPath = currentPath === '/' ? '/en' : `/en${currentPath}`;
      navigate(newPath);
    }
  };
  
  return (
    <Button
      variant="ghost"
      size="sm"
      onClick={handleLanguageSwitch}
      className={className}
    >
      <Globe className="w-4 h-4 mr-2" />
      <span>{isEnglish ? '中文' : 'English'}</span>
    </Button>
  );
}

export default LanguageSwitcher;
