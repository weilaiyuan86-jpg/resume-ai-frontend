/**
 * 亚马逊商品网格组件
 * Amazon Product Grid Component
 * 
 * 用于展示多个亚马逊商品的网格布局
 */

import { type AmazonProduct, AmazonProductCard } from './AmazonProductCard';
import { AmazonAffiliateDisclosure } from './AmazonAffiliateDisclosure';
import { cn } from '@/lib/utils';

interface AmazonProductGridProps {
  /** 商品列表 */
  products: AmazonProduct[];
  /** 网格列数 */
  columns?: 1 | 2 | 3 | 4;
  /** 卡片变体 */
  cardVariant?: 'standard' | 'horizontal' | 'compact' | 'featured';
  /** 是否显示联盟披露 */
  showDisclosure?: boolean;
  /** 披露位置 */
  disclosurePosition?: 'top' | 'bottom';
  /** 自定义样式 */
  className?: string;
  /** 商品点击回调 */
  onProductClick?: (product: AmazonProduct) => void;
  /** 特色商品索引（用于 featured 变体） */
  featuredIndex?: number;
  /** 标题 */
  title?: string;
  /** 描述 */
  description?: string;
}

export function AmazonProductGrid({
  products,
  columns = 3,
  cardVariant = 'standard',
  showDisclosure = true,
  disclosurePosition = 'top',
  className,
  onProductClick,
  featuredIndex = 0,
  title,
  description,
}: AmazonProductGridProps) {
  const gridCols = {
    1: 'grid-cols-1',
    2: 'grid-cols-1 sm:grid-cols-2',
    3: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3',
    4: 'grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4',
  };

  // 如果有特色商品，将其放在第一位
  const sortedProducts = featuredIndex !== undefined && featuredIndex > 0
    ? [products[featuredIndex], ...products.filter((_, i) => i !== featuredIndex)]
    : products;

  return (
    <div className={className}>
      {/* 标题区域 */}
      {(title || description) && (
        <div className="mb-6">
          {title && (
            <h2 className="text-2xl font-bold text-gray-900">{title}</h2>
          )}
          {description && (
            <p className="mt-2 text-gray-600">{description}</p>
          )}
        </div>
      )}

      {/* 联盟披露 */}
      {showDisclosure && disclosurePosition === 'top' && (
        <AmazonAffiliateDisclosure className="mb-6" variant="banner" showChinese />
      )}

      {/* 商品网格 */}
      <div className={cn('grid gap-6', gridCols[columns])}>
        {sortedProducts.map((product, index) => (
          <AmazonProductCard
            key={product.asin}
            product={product}
            variant={cardVariant === 'featured' && index === 0 ? 'featured' : cardVariant}
            onClick={onProductClick}
            showDisclosure={false}
          />
        ))}
      </div>

      {/* 底部联盟披露 */}
      {showDisclosure && disclosurePosition === 'bottom' && (
        <AmazonAffiliateDisclosure className="mt-6" variant="footer" showChinese />
      )}
    </div>
  );
}

/**
 * 比较表格组件
 * 用于比较多个商品
 */
interface ComparisonTableProps {
  products: AmazonProduct[];
  features: string[];
  onProductClick?: (product: AmazonProduct) => void;
}

export function AmazonComparisonTable({
  products,
  features,
  onProductClick,
}: ComparisonTableProps) {
  return (
    <div className="overflow-x-auto">
      <table className="w-full bg-white rounded-xl border border-gray-200 overflow-hidden">
        <thead className="bg-gray-50">
          <tr>
            <th className="px-4 py-3 text-left text-sm font-semibold text-gray-900">Feature</th>
            {products.map((product) => (
              <th key={product.asin} className="px-4 py-3 text-center">
                <div className="w-24 mx-auto">
                  <img
                    src={product.image}
                    alt={product.title}
                    className="w-full h-auto object-contain"
                  />
                </div>
                <p className="text-xs text-gray-700 mt-2 line-clamp-2">{product.title}</p>
              </th>
            ))}
          </tr>
        </thead>
        <tbody className="divide-y divide-gray-200">
          {/* 价格行 */}
          <tr>
            <td className="px-4 py-3 text-sm font-medium text-gray-900">Price</td>
            {products.map((product) => (
              <td key={product.asin} className="px-4 py-3 text-center">
                <span className="text-lg font-bold text-[#B12704]">
                  {product.currency || '$'}{product.price.toFixed(2)}
                </span>
                {product.originalPrice && (
                  <span className="block text-xs text-gray-500 line-through">
                    {product.currency || '$'}{product.originalPrice.toFixed(2)}
                  </span>
                )}
              </td>
            ))}
          </tr>
          
          {/* 评分行 */}
          <tr>
            <td className="px-4 py-3 text-sm font-medium text-gray-900">Rating</td>
            {products.map((product) => (
              <td key={product.asin} className="px-4 py-3 text-center">
                {product.rating ? (
                  <div className="flex items-center justify-center gap-1">
                    <span className="font-semibold">{product.rating}</span>
                    <span className="text-xs text-gray-500">({product.reviewCount})</span>
                  </div>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
            ))}
          </tr>

          {/* Prime 行 */}
          <tr>
            <td className="px-4 py-3 text-sm font-medium text-gray-900">Prime</td>
            {products.map((product) => (
              <td key={product.asin} className="px-4 py-3 text-center">
                {product.isPrime ? (
                  <span className="text-[#00A8E1] font-bold text-sm">✓ prime</span>
                ) : (
                  <span className="text-gray-400">-</span>
                )}
              </td>
            ))}
          </tr>

          {/* 特性行 */}
          {features.map((feature, idx) => (
            <tr key={idx} className={idx % 2 === 0 ? 'bg-gray-50/50' : ''}>
              <td className="px-4 py-3 text-sm font-medium text-gray-900">{feature}</td>
              {products.map((product) => (
                <td key={product.asin} className="px-4 py-3 text-center text-sm text-gray-600">
                  {product.features?.includes(feature) ? (
                    <span className="text-emerald-500">✓</span>
                  ) : (
                    <span className="text-gray-300">-</span>
                  )}
                </td>
              ))}
            </tr>
          ))}

          {/* CTA 行 */}
          <tr>
            <td className="px-4 py-3"></td>
            {products.map((product) => (
              <td key={product.asin} className="px-4 py-3">
                <a
                  href={product.affiliateUrl}
                  target="_blank"
                  rel="noopener noreferrer sponsored"
                  onClick={() => onProductClick?.(product)}
                  className="block w-full"
                >
                  <button className="w-full py-2 px-3 bg-[#FF9900] hover:bg-[#E88A00] text-white text-sm font-semibold rounded transition-colors">
                    Check Price
                  </button>
                </a>
              </td>
            ))}
          </tr>
        </tbody>
      </table>
    </div>
  );
}

export default AmazonProductGrid;
