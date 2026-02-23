/**
 * 亚马逊商品卡片组件
 * Amazon Product Card Component
 * 
 * 视觉化呈现亚马逊商品，类似 AAWP 或 Lasso 插件效果
 * 支持多种布局：标准卡片、横向卡片、紧凑列表
 */

import { useState } from 'react';
import { 
  ExternalLink, 
  Star, 
  Check, 
  ShoppingCart,
  Heart,
  Share2,
  BadgeCheck,
  TrendingUp,
  Clock
} from 'lucide-react';
import { cn } from '@/lib/utils';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { AmazonAffiliateCompact } from './AmazonAffiliateDisclosure';

export interface AmazonProduct {
  /** ASIN 编码 */
  asin: string;
  /** 商品标题 */
  title: string;
  /** 商品图片 URL */
  image: string;
  /** 当前价格 */
  price: number;
  /** 原价（用于显示折扣） */
  originalPrice?: number;
  /** 货币符号 */
  currency?: string;
  /** 商品评分 (0-5) */
  rating?: number;
  /** 评分数量 */
  reviewCount?: number;
  /** Prime 配送 */
  isPrime?: boolean;
  /** 商品特性列表 */
  features?: string[];
  /** 商品描述 */
  description?: string;
  /** 亚马逊联盟链接 */
  affiliateUrl: string;
  /** 商品分类 */
  category?: string;
  /** 商品标签（如"Best Seller"） */
  badge?: string;
  /** 库存状态 */
  availability?: 'in_stock' | 'low_stock' | 'out_of_stock';
}

interface AmazonProductCardProps {
  product: AmazonProduct;
  /** 卡片变体 */
  variant?: 'standard' | 'horizontal' | 'compact' | 'featured';
  /** 自定义样式 */
  className?: string;
  /** 点击回调 */
  onClick?: (product: AmazonProduct) => void;
  /** 是否显示联盟披露 */
  showDisclosure?: boolean;
}

/**
 * 星级评分组件
 */
function StarRating({ rating, count }: { rating: number; count?: number }) {
  return (
    <div className="flex items-center gap-1">
      <div className="flex">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={cn(
              'w-4 h-4',
              star <= Math.round(rating)
                ? 'fill-[#FF9900] text-[#FF9900]'
                : 'fill-gray-200 text-gray-200'
            )}
          />
        ))}
      </div>
      {count !== undefined && (
        <span className="text-xs text-gray-500">({count.toLocaleString()})</span>
      )}
    </div>
  );
}

/**
 * Prime 标志组件
 */
function PrimeBadge() {
  return (
    <span className="inline-flex items-center gap-0.5 text-[#00A8E1] font-bold text-sm">
      prime
      <Check className="w-3 h-3" />
    </span>
  );
}

/**
 * 价格显示组件
 */
function PriceDisplay({
  price,
  originalPrice,
  currency = '$',
}: {
  price: number;
  originalPrice?: number;
  currency?: string;
}) {
  const discount = originalPrice
    ? Math.round(((originalPrice - price) / originalPrice) * 100)
    : null;

  return (
    <div className="flex items-baseline gap-2">
      <span className="text-2xl font-bold text-[#B12704]">
        {currency}{price.toFixed(2)}
      </span>
      {originalPrice && originalPrice > price && (
        <>
          <span className="text-sm text-gray-500 line-through">
            {currency}{originalPrice.toFixed(2)}
          </span>
          <Badge className="bg-[#B12704] text-white text-xs">
            -{discount}%
          </Badge>
        </>
      )}
    </div>
  );
}

/**
 * 标准商品卡片
 */
function StandardCard({
  product,
  onClick,
  showDisclosure,
}: {
  product: AmazonProduct;
  onClick?: (product: AmazonProduct) => void;
  showDisclosure?: boolean;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);
  const [isHovered, setIsHovered] = useState(false);

  return (
    <div
      className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-xl transition-all duration-300 hover:-translate-y-1"
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      {/* 图片区域 */}
      <div className="relative aspect-square bg-gray-50 p-6 flex items-center justify-center">
        {product.badge && (
          <Badge className="absolute top-3 left-3 bg-[#FF9900] text-white hover:bg-[#FF9900]">
            {product.badge}
          </Badge>
        )}
        
        <img
          src={product.image}
          alt={product.title}
          className={cn(
            'max-h-full max-w-full object-contain transition-transform duration-300',
            isHovered ? 'scale-105' : 'scale-100',
            imageLoaded ? 'opacity-100' : 'opacity-0'
          )}
          onLoad={() => setImageLoaded(true)}
        />
        
        {!imageLoaded && (
          <div className="absolute inset-0 bg-gray-100 animate-pulse" />
        )}

        {/* 悬浮操作按钮 */}
        <div className={cn(
          'absolute top-3 right-3 flex flex-col gap-2 transition-opacity duration-200',
          isHovered ? 'opacity-100' : 'opacity-0'
        )}>
          <button className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-gray-600 hover:text-red-500 hover:bg-gray-50 transition-colors">
            <Heart className="w-4 h-4" />
          </button>
          <button className="w-8 h-8 rounded-full bg-white shadow-md flex items-center justify-center text-gray-600 hover:text-blue-500 hover:bg-gray-50 transition-colors">
            <Share2 className="w-4 h-4" />
          </button>
        </div>
      </div>

      {/* 内容区域 */}
      <div className="p-4 space-y-3">
        {product.category && (
          <span className="text-xs text-gray-500 uppercase tracking-wide">
            {product.category}
          </span>
        )}
        
        <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-[#FF9900] transition-colors">
          {product.title}
        </h3>

        {product.rating !== undefined && (
          <StarRating rating={product.rating} count={product.reviewCount} />
        )}

        <PriceDisplay
          price={product.price}
          originalPrice={product.originalPrice}
          currency={product.currency}
        />

        {product.isPrime && (
          <div className="flex items-center gap-2">
            <PrimeBadge />
            <span className="text-xs text-gray-500">FREE Delivery</span>
          </div>
        )}

        {product.features && product.features.length > 0 && (
          <ul className="space-y-1">
            {product.features.slice(0, 3).map((feature, idx) => (
              <li key={idx} className="text-xs text-gray-600 flex items-start gap-1.5">
                <Check className="w-3 h-3 text-emerald-500 flex-shrink-0 mt-0.5" />
                <span className="line-clamp-1">{feature}</span>
              </li>
            ))}
          </ul>
        )}

        {/* CTA 按钮 */}
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => onClick?.(product)}
          className="block"
        >
          <Button 
            className="w-full bg-[#FF9900] hover:bg-[#E88A00] text-white font-semibold"
          >
            <ShoppingCart className="w-4 h-4 mr-2" />
            Check Price on Amazon
            <ExternalLink className="w-3 h-3 ml-2" />
          </Button>
        </a>

        {showDisclosure && <AmazonAffiliateCompact className="mt-2" />}
      </div>
    </div>
  );
}

/**
 * 横向商品卡片
 */
function HorizontalCard({
  product,
  onClick,
  showDisclosure,
}: {
  product: AmazonProduct;
  onClick?: (product: AmazonProduct) => void;
  showDisclosure?: boolean;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="group bg-white rounded-xl border border-gray-200 overflow-hidden hover:shadow-lg transition-all duration-300">
      <div className="flex flex-col sm:flex-row">
        {/* 图片区域 */}
        <div className="relative sm:w-48 sm:flex-shrink-0 bg-gray-50 p-4 flex items-center justify-center">
          {product.badge && (
            <Badge className="absolute top-2 left-2 bg-[#FF9900] text-white text-xs">
              {product.badge}
            </Badge>
          )}
          
          <img
            src={product.image}
            alt={product.title}
            className={cn(
              'max-h-32 max-w-full object-contain',
              imageLoaded ? 'opacity-100' : 'opacity-0'
            )}
            onLoad={() => setImageLoaded(true)}
          />
          
          {!imageLoaded && (
            <div className="absolute inset-0 bg-gray-100 animate-pulse" />
          )}
        </div>

        {/* 内容区域 */}
        <div className="flex-1 p-4 flex flex-col">
          <div className="flex-1">
            {product.category && (
              <span className="text-xs text-gray-500 uppercase tracking-wide">
                {product.category}
              </span>
            )}
            
            <h3 className="font-semibold text-gray-900 line-clamp-2 leading-tight group-hover:text-[#FF9900] transition-colors mt-1">
              {product.title}
            </h3>

            {product.rating !== undefined && (
              <div className="mt-2">
                <StarRating rating={product.rating} count={product.reviewCount} />
              </div>
            )}

            {product.description && (
              <p className="text-sm text-gray-600 line-clamp-2 mt-2">
                {product.description}
              </p>
            )}

            {product.features && product.features.length > 0 && (
              <div className="hidden sm:flex flex-wrap gap-2 mt-3">
                {product.features.slice(0, 3).map((feature, idx) => (
                  <span key={idx} className="text-xs bg-gray-100 text-gray-700 px-2 py-1 rounded">
                    {feature}
                  </span>
                ))}
              </div>
            )}
          </div>

          <div className="mt-4 pt-4 border-t border-gray-100 flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
            <div>
              <PriceDisplay
                price={product.price}
                originalPrice={product.originalPrice}
                currency={product.currency}
              />
              {product.isPrime && (
                <div className="flex items-center gap-2 mt-1">
                  <PrimeBadge />
                  <span className="text-xs text-gray-500">FREE Delivery</span>
                </div>
              )}
            </div>

            <a
              href={product.affiliateUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              onClick={() => onClick?.(product)}
            >
              <Button 
                className="bg-[#FF9900] hover:bg-[#E88A00] text-white font-semibold"
              >
                <ShoppingCart className="w-4 h-4 mr-2" />
                View on Amazon
                <ExternalLink className="w-3 h-3 ml-2" />
              </Button>
            </a>
          </div>

          {showDisclosure && <AmazonAffiliateCompact className="mt-2" />}
        </div>
      </div>
    </div>
  );
}

/**
 * 紧凑商品卡片（用于列表）
 */
function CompactCard({
  product,
  onClick,
  index,
}: {
  product: AmazonProduct;
  onClick?: (product: AmazonProduct) => void;
  index?: number;
}) {
  return (
    <div className="group bg-white rounded-lg border border-gray-200 p-3 hover:shadow-md transition-all duration-200 hover:border-[#FF9900]/30">
      <div className="flex items-center gap-3">
        {/* 排名 */}
        {index !== undefined && (
          <div className="flex-shrink-0 w-8 h-8 rounded-full bg-gradient-to-br from-[#FF9900] to-[#E88A00] text-white flex items-center justify-center font-bold text-sm">
            {index + 1}
          </div>
        )}

        {/* 图片 */}
        <div className="flex-shrink-0 w-16 h-16 bg-gray-50 rounded-lg p-2 flex items-center justify-center">
          <img
            src={product.image}
            alt={product.title}
            className="max-h-full max-w-full object-contain"
          />
        </div>

        {/* 信息 */}
        <div className="flex-1 min-w-0">
          <h4 className="font-medium text-gray-900 text-sm line-clamp-1 group-hover:text-[#FF9900] transition-colors">
            {product.title}
          </h4>
          {product.rating !== undefined && (
            <div className="mt-0.5">
              <StarRating rating={product.rating} />
            </div>
          )}
          <div className="flex items-center gap-2 mt-1">
            <span className="font-bold text-[#B12704]">
              {product.currency || '$'}{product.price.toFixed(2)}
            </span>
            {product.isPrime && <PrimeBadge />}
          </div>
        </div>

        {/* CTA */}
        <a
          href={product.affiliateUrl}
          target="_blank"
          rel="noopener noreferrer sponsored"
          onClick={() => onClick?.(product)}
          className="flex-shrink-0"
        >
          <Button 
            size="sm"
            className="bg-[#FF9900] hover:bg-[#E88A00] text-white"
          >
            Check Price
            <ExternalLink className="w-3 h-3 ml-1" />
          </Button>
        </a>
      </div>
    </div>
  );
}

/**
 * 特色商品卡片（用于重点推荐）
 */
function FeaturedCard({
  product,
  onClick,
  showDisclosure,
}: {
  product: AmazonProduct;
  onClick?: (product: AmazonProduct) => void;
  showDisclosure?: boolean;
}) {
  const [imageLoaded, setImageLoaded] = useState(false);

  return (
    <div className="relative bg-gradient-to-br from-white to-gray-50 rounded-2xl border-2 border-[#FF9900]/30 overflow-hidden hover:shadow-2xl transition-all duration-300 hover:-translate-y-1">
      {/* 特色标签 */}
      <div className="absolute top-0 left-0 right-0 bg-gradient-to-r from-[#FF9900] to-[#E88A00] text-white py-2 px-4 flex items-center justify-center gap-2">
        <BadgeCheck className="w-4 h-4" />
        <span className="font-semibold text-sm">Editor's Choice</span>
        <TrendingUp className="w-4 h-4" />
      </div>

      <div className="pt-12 p-6">
        <div className="grid md:grid-cols-2 gap-6">
          {/* 图片 */}
          <div className="relative aspect-square bg-white rounded-xl p-6 flex items-center justify-center">
            <img
              src={product.image}
              alt={product.title}
              className={cn(
                'max-h-full max-w-full object-contain',
                imageLoaded ? 'opacity-100' : 'opacity-0'
              )}
              onLoad={() => setImageLoaded(true)}
            />
            {!imageLoaded && (
              <div className="absolute inset-0 bg-gray-100 animate-pulse rounded-xl" />
            )}
          </div>

          {/* 内容 */}
          <div className="flex flex-col justify-center">
            {product.category && (
              <Badge variant="outline" className="w-fit mb-2">
                {product.category}
              </Badge>
            )}

            <h2 className="text-2xl font-bold text-gray-900 leading-tight">
              {product.title}
            </h2>

            {product.rating !== undefined && (
              <div className="mt-3">
                <StarRating rating={product.rating} count={product.reviewCount} />
              </div>
            )}

            <div className="mt-4">
              <PriceDisplay
                price={product.price}
                originalPrice={product.originalPrice}
                currency={product.currency}
              />
            </div>

            {product.isPrime && (
              <div className="flex items-center gap-2 mt-2">
                <PrimeBadge />
                <span className="text-sm text-gray-600">FREE Delivery by Amazon</span>
              </div>
            )}

            {product.description && (
              <p className="text-gray-600 mt-4 leading-relaxed">
                {product.description}
              </p>
            )}

            {product.features && product.features.length > 0 && (
              <ul className="mt-4 space-y-2">
                {product.features.map((feature, idx) => (
                  <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                    <Check className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                    {feature}
                  </li>
                ))}
              </ul>
            )}

            <div className="mt-6 flex flex-col sm:flex-row gap-3">
              <a
                href={product.affiliateUrl}
                target="_blank"
                rel="noopener noreferrer sponsored"
                onClick={() => onClick?.(product)}
                className="flex-1"
              >
                <Button 
                  size="lg"
                  className="w-full bg-[#FF9900] hover:bg-[#E88A00] text-white font-bold"
                >
                  <ShoppingCart className="w-5 h-5 mr-2" />
                  Check Price on Amazon
                  <ExternalLink className="w-4 h-4 ml-2" />
                </Button>
              </a>
            </div>

            {showDisclosure && (
              <div className="mt-4 pt-4 border-t border-gray-200">
                <AmazonAffiliateCompact />
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

export function AmazonProductCard({
  product,
  variant = 'standard',
  className,
  onClick,
  showDisclosure = true,
}: AmazonProductCardProps) {
  return (
    <div className={className}>
      {variant === 'standard' && (
        <StandardCard product={product} onClick={onClick} showDisclosure={showDisclosure} />
      )}
      {variant === 'horizontal' && (
        <HorizontalCard product={product} onClick={onClick} showDisclosure={showDisclosure} />
      )}
      {variant === 'compact' && (
        <CompactCard product={product} onClick={onClick} />
      )}
      {variant === 'featured' && (
        <FeaturedCard product={product} onClick={onClick} showDisclosure={showDisclosure} />
      )}
    </div>
  );
}

export default AmazonProductCard;
