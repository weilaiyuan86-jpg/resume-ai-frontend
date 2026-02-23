/**
 * Region Selector Component
 * Supports multi-region switching with auto-detection
 * Bilingual: English and Chinese
 * Combined language and region switching
 */

import { useState, useEffect } from 'react';
import { Globe, ChevronDown, MapPin, Check } from 'lucide-react';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import {
  getUserRegion,
  setUserRegion,
  getRegionConfig,
  detectRegionByLanguage,
  type Region,
  regionConfigs,
} from '@/lib/region';
import { useLocation, useNavigate } from 'react-router-dom';

interface RegionSelectorProps {
  variant?: 'dropdown' | 'dialog' | 'inline' | 'language-only';
  showIcon?: boolean;
  className?: string;
  isEnglish?: boolean;
}

// Regions grouped by language
const regionGroups = {
  zh: ['CN', 'TW', 'HK', 'SG'] as Region[],
  en: ['US', 'GB', 'CA', 'AU', 'SG'] as Region[],
  ja: ['JP'] as Region[],
};

// Translations
const translations = {
  en: {
    selectRegion: 'Select Your Region',
    detectedRegion: 'Detected Region',
    switchTo: 'Switch to',
    stayCurrent: 'Stay Current',
    description: 'We will show local currency and localized content based on your region',
    currency: 'Currency',
    orSelectOther: 'Or select another region:',
    chinese: 'Chinese',
    english: 'English',
    japanese: 'Japanese',
  },
  zh: {
    selectRegion: '选择您的地区',
    detectedRegion: '检测到的地区',
    switchTo: '切换到',
    stayCurrent: '保持当前',
    description: '我们将根据您的地区显示相应的货币和本地化内容',
    currency: '货币',
    orSelectOther: '或者选择其他地区：',
    chinese: '中文',
    english: 'English',
    japanese: '日本語',
  },
};

export function RegionSelector({
  variant = 'dropdown',
  showIcon = true,
  className,
  isEnglish: propIsEnglish,
}: RegionSelectorProps) {
  const [currentRegion, setCurrentRegion] = useState<Region>(() => getUserRegion());
  const [detectedRegion, setDetectedRegion] = useState<Region | null>(null);
  const [showDetectDialog, setShowDetectDialog] = useState(false);

  // 安全地使用路由钩子
  const location = useLocation();
  const navigate = useNavigate();
  
  // Determine language from URL path (safely)
  const pathIsEnglish = typeof location !== 'undefined' ? location.pathname.startsWith('/en') : false;
  const isEnglish = propIsEnglish ?? pathIsEnglish;
  const t = isEnglish ? translations.en : translations.zh;

  useEffect(() => {
    const savedRegion = currentRegion;

    const detected = detectRegionByLanguage();
    if (detected && detected !== savedRegion) {
      const hasSeenDetect = localStorage.getItem('region-detect-seen');
      if (!hasSeenDetect) {
        window.setTimeout(() => {
          setDetectedRegion(detected);
          setShowDetectDialog(true);
        }, 0);
      }
    }
  }, [currentRegion]);

  const handleRegionChange = (region: Region, targetLanguage?: 'en' | 'zh') => {
    setUserRegion(region);
    setCurrentRegion(region);
    setShowDetectDialog(false);
    
    const isCurrentlyEnglish = location.pathname.startsWith('/en');
    let shouldBeEnglish: boolean;
    
    // If explicit language is specified, use it
    if (targetLanguage) {
      shouldBeEnglish = targetLanguage === 'en';
    } else {
      // Auto-switch language based on region
      const regionConfig = regionConfigs[region];
      if (regionConfig.language === 'zh') {
        shouldBeEnglish = false; // Chinese regions -> Chinese language
      } else if (regionConfig.language === 'en') {
        shouldBeEnglish = true; // English regions -> English language
      } else {
        // For other languages (e.g., Japanese), keep current or default to English
        shouldBeEnglish = isCurrentlyEnglish;
      }
    }
    
    // Navigate to appropriate path if language needs to change
    if (shouldBeEnglish !== isCurrentlyEnglish) {
      const currentPath = location.pathname;
      if (shouldBeEnglish && !isCurrentlyEnglish) {
        // Switch to English
        const enPath = currentPath === '/' ? '/en' : `/en${currentPath}`;
        navigate(enPath, { replace: true });
      } else if (!shouldBeEnglish && isCurrentlyEnglish) {
        // Switch to Chinese
        const zhPath = currentPath.replace('/en', '') || '/';
        navigate(zhPath, { replace: true });
      }
    }
    
    window.location.reload();
  };

  const config = getRegionConfig(currentRegion);

  // Language-only variant (simplified) - ONLY show language switch
  if (variant === 'language-only') {
    return (
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`flex items-center gap-2 ${className}`}
          >
            {showIcon && <Globe className="w-4 h-4" />}
            <span>{isEnglish ? '🇨🇳 中文' : '🇺🇸 English'}</span>
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-40">
          {/* Only show language options, no regions */}
          <DropdownMenuItem
            onClick={() => handleRegionChange(currentRegion, 'zh')}
            className="flex items-center justify-between font-medium"
          >
            <span className="flex items-center gap-2">
              <span>🇨🇳 中文</span>
            </span>
            {isEnglish === false && <Check className="w-4 h-4 text-brand-orange" />}
          </DropdownMenuItem>

          <DropdownMenuItem
            onClick={() => handleRegionChange(currentRegion, 'en')}
            className="flex items-center justify-between font-medium"
          >
            <span className="flex items-center gap-2">
              <span>🇺🇸 English</span>
            </span>
            {isEnglish === true && <Check className="w-4 h-4 text-brand-orange" />}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>
    );
  }

  // Inline variant
  if (variant === 'inline') {
    return (
      <div className={`flex items-center gap-2 text-sm ${className}`}>
        {showIcon && <Globe className="w-4 h-4" />}
        <select
          value={currentRegion}
          onChange={(e) => handleRegionChange(e.target.value as Region)}
          className="bg-transparent border-none focus:outline-none cursor-pointer"
        >
          <optgroup label={t.chinese}>
            {regionGroups.zh.map((code) => (
              <option key={code} value={code}>
                {isEnglish ? regionConfigs[code].nameEn : regionConfigs[code].name} ({regionConfigs[code].currencySymbol})
              </option>
            ))}
          </optgroup>
          <optgroup label={t.english}>
            {regionGroups.en.map((code) => (
              <option key={code} value={code}>
                {regionConfigs[code].nameEn} ({regionConfigs[code].currencySymbol})
              </option>
            ))}
          </optgroup>
          <optgroup label={t.japanese}>
            {regionGroups.ja.map((code) => (
              <option key={code} value={code}>
                {isEnglish ? regionConfigs[code].nameEn : regionConfigs[code].name} ({regionConfigs[code].currencySymbol})
              </option>
            ))}
          </optgroup>
        </select>
      </div>
    );
  }

  // Dropdown variant (default)
  return (
    <>
      <DropdownMenu>
        <DropdownMenuTrigger asChild>
          <Button
            variant="ghost"
            size="sm"
            className={`flex items-center gap-2 ${className}`}
          >
            {showIcon && <Globe className="w-4 h-4" />}
            <span className="hidden sm:inline">
              {isEnglish ? config.nameEn : config.name} ({config.currencySymbol})
            </span>
            <span className="sm:hidden">{config.code}</span>
            <ChevronDown className="w-3 h-3" />
          </Button>
        </DropdownMenuTrigger>
        <DropdownMenuContent align="end" className="w-56">
          {/* Language Switch Section */}
          <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 border-b">
            {isEnglish ? 'Language / Region' : '语言 / 地区'}
          </div>
          
          {/* Language Switch */}
          <DropdownMenuItem
            onClick={() => handleRegionChange(currentRegion, isEnglish ? 'zh' : 'en')}
            className="flex items-center justify-between font-medium"
          >
            <span className="flex items-center gap-2">
              <span>{isEnglish ? '🇨🇳 中文' : '🇺🇸 English'}</span>
            </span>
            <span className="text-xs text-muted-foreground">
              {isEnglish ? 'Switch to Chinese' : 'Switch to English'}
            </span>
          </DropdownMenuItem>

          {/* Region Section - Chinese */}
          <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 mt-2 border-t">
            {t.chinese}
          </div>
          {regionGroups.zh.map((code) => (
            <DropdownMenuItem
              key={code}
              onClick={() => handleRegionChange(code, 'zh')}
              className="flex items-center justify-between"
            >
              <span>{isEnglish ? regionConfigs[code].nameEn : regionConfigs[code].name}</span>
              {currentRegion === code && <Check className="w-4 h-4 text-brand-orange" />}
            </DropdownMenuItem>
          ))}

          {/* Region Section - English */}
          <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 mt-2 border-t">
            {t.english}
          </div>
          {regionGroups.en.map((code) => (
            <DropdownMenuItem
              key={code}
              onClick={() => handleRegionChange(code, 'en')}
              className="flex items-center justify-between"
            >
              <span>{regionConfigs[code].nameEn}</span>
              {currentRegion === code && <Check className="w-4 h-4 text-brand-orange" />}
            </DropdownMenuItem>
          ))}

          {/* Region Section - Japanese */}
          <div className="px-2 py-1.5 text-xs font-semibold text-gray-500 mt-2 border-t">
            {t.japanese}
          </div>
          <DropdownMenuItem
            onClick={() => handleRegionChange('JP', 'en')}
            className="flex items-center justify-between"
          >
            <span>{isEnglish ? regionConfigs.JP.nameEn : regionConfigs.JP.name}</span>
            {currentRegion === 'JP' && <Check className="w-4 h-4 text-brand-orange" />}
          </DropdownMenuItem>
        </DropdownMenuContent>
      </DropdownMenu>

      {/* Auto-detection dialog */}
      {detectedRegion && (
        <Dialog open={showDetectDialog} onOpenChange={setShowDetectDialog}>
          <DialogContent className="sm:max-w-md">
            <DialogHeader>
              <DialogTitle className="flex items-center gap-2">
                <MapPin className="w-5 h-5 text-brand-orange" />
                {isEnglish 
                  ? `Detected: ${regionConfigs[detectedRegion].nameEn}`
                  : `检测到您可能来自 ${regionConfigs[detectedRegion].name}`
                }
              </DialogTitle>
              <DialogDescription>
                {isEnglish 
                  ? `Switch to ${regionConfigs[detectedRegion].nameEn} region? We'll show local currency and content.`
                  : `是否切换到 ${regionConfigs[detectedRegion].name} 区域？我们将显示当地货币和本地化内容。`
                }
              </DialogDescription>
            </DialogHeader>
            
            <div className="flex gap-3 mt-4">
              <Button
                onClick={() => handleRegionChange(detectedRegion)}
                className="flex-1 bg-brand-orange hover:bg-brand-orange/90"
              >
                {isEnglish ? `Switch to ${regionConfigs[detectedRegion].nameEn}` : '是的，切换'}
              </Button>
              <Button
                variant="outline"
                onClick={() => {
                  localStorage.setItem('region-detect-seen', 'true');
                  setShowDetectDialog(false);
                }}
                className="flex-1"
              >
                {isEnglish ? 'Stay Current' : '保持当前'}
              </Button>
            </div>
          </DialogContent>
        </Dialog>
      )}
    </>
  );
}

export default RegionSelector;
