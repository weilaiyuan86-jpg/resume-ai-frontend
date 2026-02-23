/**
 * 亚马逊联盟披露组件
 * Amazon Affiliate Disclosure Component
 * 
 * 亚马逊要求必须在页面显著位置声明：
 * "As an Amazon Associate I earn from qualifying purchases."
 */

import { Info } from 'lucide-react';
import { cn } from '@/lib/utils';

interface AmazonAffiliateDisclosureProps {
  /** 自定义样式类 */
  className?: string;
  /** 变体样式 */
  variant?: 'banner' | 'inline' | 'footer' | 'minimal';
  /** 是否显示图标 */
  showIcon?: boolean;
  /** 自定义文本（默认为英文联盟披露） */
  customText?: string;
  /** 中文版本披露 */
  showChinese?: boolean;
}

const disclosureText = {
  en: 'As an Amazon Associate I earn from qualifying purchases.',
  zh: '作为亚马逊联盟合作伙伴，我从符合条件的购买中赚取佣金。',
};

export function AmazonAffiliateDisclosure({
  className,
  variant = 'banner',
  showIcon = true,
  customText,
  showChinese = false,
}: AmazonAffiliateDisclosureProps) {
  const text = customText || disclosureText.en;
  const chineseText = showChinese ? disclosureText.zh : '';

  const variants = {
    banner: 'bg-gradient-to-r from-[#FF9900]/10 to-[#FF9900]/5 border border-[#FF9900]/20',
    inline: 'bg-gray-50 border border-gray-200',
    footer: 'bg-transparent border-t border-gray-200',
    minimal: 'bg-transparent',
  };

  const paddingStyles = {
    banner: 'px-4 py-3 rounded-lg',
    inline: 'px-3 py-2 rounded-md',
    footer: 'py-4',
    minimal: 'py-2',
  };

  const textStyles = {
    banner: 'text-sm text-gray-700',
    inline: 'text-xs text-gray-600',
    footer: 'text-xs text-gray-500',
    minimal: 'text-xs text-gray-400',
  };

  return (
    <div
      className={cn(
        'w-full',
        variants[variant],
        paddingStyles[variant],
        className
      )}
      role="note"
      aria-label="Amazon Affiliate Disclosure"
    >
      <div className="flex items-start gap-2">
        {showIcon && variant !== 'minimal' && (
          <Info className="w-4 h-4 text-[#FF9900] flex-shrink-0 mt-0.5" />
        )}
        <div className={cn('flex-1', textStyles[variant])}>
          <p className="font-medium">{text}</p>
          {showChinese && chineseText && (
            <p className="mt-1 opacity-80">{chineseText}</p>
          )}
        </div>
      </div>
    </div>
  );
}

/**
 * 固定在页面顶部的联盟披露横幅
 * Fixed disclosure banner for top of page
 */
export function AmazonAffiliateBanner({
  className,
  onDismiss,
}: {
  className?: string;
  onDismiss?: () => void;
}) {
  return (
    <div
      className={cn(
        'w-full bg-[#232F3E] text-white py-2 px-4 text-center',
        className
      )}
    >
      <p className="text-xs sm:text-sm">
        <span className="font-semibold">Amazon Affiliate Disclosure:</span>{' '}
        {disclosureText.en}
      </p>
    </div>
  );
}

/**
 * 嵌入在产品卡片中的小型披露
 * Compact disclosure for product cards
 */
export function AmazonAffiliateCompact({ className }: { className?: string }) {
  return (
    <p
      className={cn(
        'text-[10px] text-gray-400 italic',
        className
      )}
    >
      * {disclosureText.en}
    </p>
  );
}

export default AmazonAffiliateDisclosure;
