/**
 * 多地区定价配置
 * 支持不同地区的差异化定价和货币
 */

import type { Region } from './region';
import { getUserRegion } from './region';

export interface PricingPlan {
  code: string;
  name: string;
  nameEn: string;
  description: string;
  descriptionEn: string;
  monthlyPrice: number;
  yearlyPrice: number;
  currency: string;
  features: string[];
  featuresEn: string[];
  isPopular: boolean;
  isNew?: boolean;
  badge?: string;
  badgeEn?: string;
}

export interface RegionPricing {
  currency: string;
  currencySymbol: string;
  plans: PricingPlan[];
  vatRate?: number;
  includeTax: boolean;
  paymentMethods: string[];
}

// 基础功能列表
const freeFeatures = [
  '每月 3 次 ATS 简历检测',
  '每月 1 次 AI 智能润色',
  '5 份简历存储',
  '5 个基础模板',
  '社区支持',
  '✨ 7天免费试用Pro版',
];

const freeFeaturesEn = [
  '3 ATS checks per month',
  '1 AI polish per month',
  '5 resume storage',
  '5 basic templates',
  'Community support',
];

const proFeatures = [
  '无限次 ATS 简历检测',
  '无限次 AI 智能润色',
  '每月 20 次 AI 简历生成',
  '无限简历存储',
  '全部 50+ 专业模板',
  '每月 20 次 AI 模拟面试',
  '求职信生成器',
  '薪资洞察数据',
  'LinkedIn 优化',
  '优先客服支持',
];

const proFeaturesEn = [
  'Unlimited ATS checks',
  'Unlimited AI polish',
  '20 AI resume generations/month',
  'Unlimited resume storage',
  'All 50+ premium templates',
  '20 AI mock interviews/month',
  'Cover letter generator',
  'Salary insights',
  'LinkedIn optimization',
  'Priority support',
];

const careerFeatures = [
  '全部 Pro 功能',
  '无限次 AI 面试 + 分析',
  '每月 2 次 1对1 职业咨询',
  '每月 2 次专家简历精修',
  '每月 1 次真人模拟面试',
  '优先内推机会',
  '专属求职教练',
  '微信 1对1 客服',
  '简历定制服务 8 折',
];

const careerFeaturesEn = [
  'All Pro features',
  'Unlimited AI interviews + analysis',
  '2x 1-on-1 career consulting/month',
  '2x expert resume reviews/month',
  '1x live mock interview/month',
  'Priority referral access',
  'Dedicated career coach',
  '1-on-1 WeChat support',
  '20% off resume services',
];

// 各地区定价配置
export const pricingByRegion: Record<Region, RegionPricing> = {
  CN: {
    currency: 'CNY',
    currencySymbol: '¥',
    includeTax: true,
    vatRate: 0.13,
    paymentMethods: ['alipay', 'wechat_pay', 'stripe', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: '免费版',
        nameEn: 'Free',
        description: '初学者入门体验',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'CNY',
        features: freeFeatures,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: '专业版',
        nameEn: 'Pro',
        description: '适合积极求职的专业人士',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 29,
        yearlyPrice: 199,
        currency: 'CNY',
        features: proFeatures,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badge: '最受欢迎',
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: '求职加速版',
        nameEn: 'Career Accelerator',
        description: 'VIP服务，助你快速斩获Offer',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 99,
        yearlyPrice: 699,
        currency: 'CNY',
        features: careerFeatures,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badge: '最佳价值',
        badgeEn: 'Best Value',
      },
    ],
  },
  
  TW: {
    currency: 'TWD',
    currencySymbol: 'NT$',
    includeTax: true,
    vatRate: 0.05,
    paymentMethods: ['stripe', 'line_pay', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: '免費版',
        nameEn: 'Free',
        description: '初學者入門體驗',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'TWD',
        features: freeFeatures.map(f => f.replace('每月', '每月').replace('次', '次')),
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: '專業版',
        nameEn: 'Pro',
        description: '適合積極求職的專業人士',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 129,
        yearlyPrice: 899,
        currency: 'TWD',
        features: proFeatures.map(f => f.replace('每月', '每月').replace('次', '次')),
        featuresEn: proFeaturesEn,
        isPopular: true,
        badge: '最受歡迎',
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: '求職加速版',
        nameEn: 'Career Accelerator',
        description: 'VIP服務，助你快速斬獲Offer',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 449,
        yearlyPrice: 3199,
        currency: 'TWD',
        features: careerFeatures.map(f => f.replace('每月', '每月').replace('次', '次')),
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badge: '最佳價值',
        badgeEn: 'Best Value',
      },
    ],
  },
  
  HK: {
    currency: 'HKD',
    currencySymbol: 'HK$',
    includeTax: false,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: '免費版',
        nameEn: 'Free',
        description: '初學者入門體驗',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'HKD',
        features: freeFeatures,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: '專業版',
        nameEn: 'Pro',
        description: '適合積極求職的專業人士',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 35,
        yearlyPrice: 239,
        currency: 'HKD',
        features: proFeatures,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badge: '最受歡迎',
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: '求職加速版',
        nameEn: 'Career Accelerator',
        description: 'VIP服務，助你快速斬獲Offer',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 119,
        yearlyPrice: 839,
        currency: 'HKD',
        features: careerFeatures,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badge: '最佳價值',
        badgeEn: 'Best Value',
      },
    ],
  },
  
  SG: {
    currency: 'SGD',
    currencySymbol: 'S$',
    includeTax: true,
    vatRate: 0.09,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: 'Free',
        nameEn: 'Free',
        description: 'Getting started with resume optimization',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'SGD',
        features: freeFeaturesEn,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'Pro',
        nameEn: 'Pro',
        description: 'For active job seekers',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 5.9,
        yearlyPrice: 39.9,
        currency: 'SGD',
        features: proFeaturesEn,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'Career Accelerator',
        nameEn: 'Career Accelerator',
        description: 'VIP service to land your dream job',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 19.9,
        yearlyPrice: 139.9,
        currency: 'SGD',
        features: careerFeaturesEn,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badgeEn: 'Best Value',
      },
    ],
  },
  
  US: {
    currency: 'USD',
    currencySymbol: '$',
    includeTax: false,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: 'Free',
        nameEn: 'Free',
        description: 'Getting started with resume optimization',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'USD',
        features: freeFeaturesEn,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'Pro',
        nameEn: 'Pro',
        description: 'For active job seekers',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 9.9,
        yearlyPrice: 79,
        currency: 'USD',
        features: proFeaturesEn,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'Career Accelerator',
        nameEn: 'Career Accelerator',
        description: 'VIP service to land your dream job',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 29,
        yearlyPrice: 249,
        currency: 'USD',
        features: careerFeaturesEn,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badgeEn: 'Best Value',
      },
    ],
  },
  
  GB: {
    currency: 'GBP',
    currencySymbol: '£',
    includeTax: true,
    vatRate: 0.20,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: 'Free',
        nameEn: 'Free',
        description: 'Getting started with resume optimization',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'GBP',
        features: freeFeaturesEn,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'Pro',
        nameEn: 'Pro',
        description: 'For active job seekers',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 7.9,
        yearlyPrice: 63,
        currency: 'GBP',
        features: proFeaturesEn,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'Career Accelerator',
        nameEn: 'Career Accelerator',
        description: 'VIP service to land your dream job',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 22.9,
        yearlyPrice: 199,
        currency: 'GBP',
        features: careerFeaturesEn,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badgeEn: 'Best Value',
      },
    ],
  },
  
  CA: {
    currency: 'CAD',
    currencySymbol: 'C$',
    includeTax: true,
    vatRate: 0.13,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: 'Free',
        nameEn: 'Free',
        description: 'Getting started with resume optimization',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'CAD',
        features: freeFeaturesEn,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'Pro',
        nameEn: 'Pro',
        description: 'For active job seekers',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 12.9,
        yearlyPrice: 99,
        currency: 'CAD',
        features: proFeaturesEn,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'Career Accelerator',
        nameEn: 'Career Accelerator',
        description: 'VIP service to land your dream job',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 38.9,
        yearlyPrice: 319,
        currency: 'CAD',
        features: careerFeaturesEn,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badgeEn: 'Best Value',
      },
    ],
  },
  
  AU: {
    currency: 'AUD',
    currencySymbol: 'A$',
    includeTax: true,
    vatRate: 0.10,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: 'Free',
        nameEn: 'Free',
        description: 'Getting started with resume optimization',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'AUD',
        features: freeFeaturesEn,
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'Pro',
        nameEn: 'Pro',
        description: 'For active job seekers',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 14.9,
        yearlyPrice: 119,
        currency: 'AUD',
        features: proFeaturesEn,
        featuresEn: proFeaturesEn,
        isPopular: true,
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'Career Accelerator',
        nameEn: 'Career Accelerator',
        description: 'VIP service to land your dream job',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 44.9,
        yearlyPrice: 379,
        currency: 'AUD',
        features: careerFeaturesEn,
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badgeEn: 'Best Value',
      },
    ],
  },
  
  JP: {
    currency: 'JPY',
    currencySymbol: '¥',
    includeTax: true,
    vatRate: 0.10,
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    plans: [
      {
        code: 'free',
        name: '無料版',
        nameEn: 'Free',
        description: '初心者向けの入門プラン',
        descriptionEn: 'Getting started',
        monthlyPrice: 0,
        yearlyPrice: 0,
        currency: 'JPY',
        features: [
          '月次 3 回の ATS 履歴書チェック',
          '月次 1 回の AI 添削',
          '5 件の履歴書保存',
          '5 つの基本テンプレート',
          'コミュニティサポート',
        ],
        featuresEn: freeFeaturesEn,
        isPopular: false,
      },
      {
        code: 'pro',
        name: 'プロ版',
        nameEn: 'Pro',
        description: '積極的に求職活動をしている方へ',
        descriptionEn: 'For active job seekers',
        monthlyPrice: 1490,
        yearlyPrice: 11990,
        currency: 'JPY',
        features: [
          '無制限の ATS 履歴書チェック',
          '無制限の AI 添削',
          '月次 20 回の AI 履歴書生成',
          '無制限の履歴書保存',
          '50 以上のプレミアムテンプレート',
          '月次 20 回の AI 模擬面接',
          'カバーレター生成',
          '給与インサイト',
          'LinkedIn 最適化',
          '優先サポート',
        ],
        featuresEn: proFeaturesEn,
        isPopular: true,
        badge: '人気 No.1',
        badgeEn: 'Most Popular',
      },
      {
        code: 'career',
        name: 'キャリア加速版',
        nameEn: 'Career Accelerator',
        description: 'VIPサービスで夢の仕事を手に入れる',
        descriptionEn: 'VIP service to land your dream job',
        monthlyPrice: 4490,
        yearlyPrice: 37990,
        currency: 'JPY',
        features: [
          'プロ版の全機能',
          '無制限の AI 面接 + 分析',
          '月次 2 回の 1対1 キャリア相談',
          '月次 2 回の専門家による履歴書添削',
          '月次 1 回の生模擬面接',
          '優先紹介機会',
          '専属キャリアコーチ',
          '1対1 サポート',
          '履歴書サービス 20% OFF',
        ],
        featuresEn: careerFeaturesEn,
        isPopular: false,
        badge: 'お得なプラン',
        badgeEn: 'Best Value',
      },
    ],
  },
};

/**
 * 获取地区定价
 */
export function getPricingByRegion(region?: Region): RegionPricing {
  const r: Region = region || getUserRegion();
  return pricingByRegion[r] || pricingByRegion['US'];
}

/**
 * 计算显示价格（含/不含税）
 */
export function calculateDisplayPrice(
  basePrice: number,
  region?: Region,
  includeTax?: boolean
): { price: number; taxAmount?: number; totalPrice?: number } {
  const r: Region = region || getUserRegion();
  const pricing = pricingByRegion[r] || pricingByRegion['US'];
  
  if (!pricing.includeTax || !pricing.vatRate) {
    return { price: basePrice };
  }
  
  const shouldIncludeTax = includeTax !== undefined ? includeTax : pricing.includeTax;
  
  if (shouldIncludeTax) {
    // 价格已含税
    const priceWithoutTax = basePrice / (1 + pricing.vatRate);
    const taxAmount = basePrice - priceWithoutTax;
    return {
      price: basePrice,
      taxAmount,
      totalPrice: basePrice,
    };
  } else {
    // 价格不含税，需要加税
    const taxAmount = basePrice * pricing.vatRate;
    return {
      price: basePrice,
      taxAmount,
      totalPrice: basePrice + taxAmount,
    };
  }
}

/**
 * 价值计算器 - 帮助用户理解付费的价值
 * @param targetSalary 目标年薪（元）
 * @param planPrice 套餐价格（元/月）
 */
export function calculateValueROI(targetSalary: number, planPrice: number): {
  potentialEarnings: string;
  timeSaved: string;
  interviewRateIncrease: string;
  roi: string;
  breakEven: string;
} {
  // 假设：使用工具后面试成功率提升30%，平均节省20小时准备时间
  const successRateIncrease = 0.3;
  const hoursSaved = 20;
  const hourlyRate = targetSalary / 2000; // 按2000工作小时/年计算
  
  const potentialEarnings = targetSalary * successRateIncrease;
  const timeValue = hoursSaved * hourlyRate;
  const totalValue = potentialEarnings + timeValue;
  const roi = ((totalValue - planPrice * 12) / (planPrice * 12)) * 100;
  const breakEven = Math.ceil(planPrice / (potentialEarnings / 12));
  
  return {
    potentialEarnings: `¥${potentialEarnings.toLocaleString()}`,
    timeSaved: `${hoursSaved}小时`,
    interviewRateIncrease: '+30%',
    roi: `${Math.round(roi)}%`,
    breakEven: `${breakEven}个月`,
  };
}

/**
 * 获取推荐套餐
 * @param userType 用户类型
 */
export function getRecommendedPlan(userType: 'student' | 'new_grad' | 'experienced' | 'executive'): string {
  switch (userType) {
    case 'student':
      return 'free';
    case 'new_grad':
      return 'pro';
    case 'experienced':
      return 'pro';
    case 'executive':
      return 'career';
    default:
      return 'free';
  }
}

/**
 * 试用优惠信息
 */
export const TRIAL_OFFER = {
  duration: 7,
  features: [
    '完整的Pro版功能体验',
    '无限次ATS检测',
    'AI智能润色',
    '专业模板库访问',
  ],
  cancellation: '试用期间可随时取消，不收取任何费用',
  reminder: '试用结束前2天会发送提醒邮件',
};

export default {
  pricingByRegion,
  getPricingByRegion,
  calculateDisplayPrice,
  calculateValueROI,
  getRecommendedPlan,
  TRIAL_OFFER,
};
