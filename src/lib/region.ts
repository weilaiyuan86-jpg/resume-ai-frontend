/**
 * 地区检测和本地化配置
 * 支持多地区定价、内容本地化
 */

// 支持的地区
export type Region = 'CN' | 'TW' | 'HK' | 'SG' | 'US' | 'GB' | 'CA' | 'AU' | 'JP';

// 地区配置
export interface RegionConfig {
  code: Region;
  name: string;
  nameEn: string;
  language: 'zh' | 'en' | 'ja';
  currency: string;
  currencySymbol: string;
  timezone: string;
  dateFormat: string;
  hreflang: string;
  domain?: string;
  salaryUnit: 'year' | 'month';
  salaryCurrency: string;
  paymentMethods: string[];
  features: {
    stripe: boolean;
    alipay: boolean;
    wechatPay: boolean;
    linePay: boolean;
    paypal: boolean;
    giftCard: boolean;
  };
}

// 地区配置映射
export const regionConfigs: Record<Region, RegionConfig> = {
  CN: {
    code: 'CN',
    name: '中国大陆',
    nameEn: 'Mainland China',
    language: 'zh',
    currency: 'CNY',
    currencySymbol: '¥',
    timezone: 'Asia/Shanghai',
    dateFormat: 'YYYY-MM-DD',
    hreflang: 'zh-CN',
    salaryUnit: 'month',
    salaryCurrency: 'CNY',
    paymentMethods: ['alipay', 'wechat_pay', 'stripe', 'gift_card'],
    features: {
      stripe: true,
      alipay: true,
      wechatPay: true,
      linePay: false,
      paypal: false,
      giftCard: true,
    },
  },
  TW: {
    code: 'TW',
    name: '台湾',
    nameEn: 'Taiwan',
    language: 'zh',
    currency: 'TWD',
    currencySymbol: 'NT$',
    timezone: 'Asia/Taipei',
    dateFormat: 'YYYY/MM/DD',
    hreflang: 'zh-TW',
    salaryUnit: 'month',
    salaryCurrency: 'TWD',
    paymentMethods: ['stripe', 'line_pay', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: true,
      paypal: true,
      giftCard: true,
    },
  },
  HK: {
    code: 'HK',
    name: '香港',
    nameEn: 'Hong Kong',
    language: 'zh',
    currency: 'HKD',
    currencySymbol: 'HK$',
    timezone: 'Asia/Hong_Kong',
    dateFormat: 'DD/MM/YYYY',
    hreflang: 'zh-HK',
    salaryUnit: 'month',
    salaryCurrency: 'HKD',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: true,
      wechatPay: true,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  SG: {
    code: 'SG',
    name: '新加坡',
    nameEn: 'Singapore',
    language: 'en',
    currency: 'SGD',
    currencySymbol: 'S$',
    timezone: 'Asia/Singapore',
    dateFormat: 'DD/MM/YYYY',
    hreflang: 'en-SG',
    salaryUnit: 'year',
    salaryCurrency: 'SGD',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  US: {
    code: 'US',
    name: '美国',
    nameEn: 'United States',
    language: 'en',
    currency: 'USD',
    currencySymbol: '$',
    timezone: 'America/New_York',
    dateFormat: 'MM/DD/YYYY',
    hreflang: 'en-US',
    salaryUnit: 'year',
    salaryCurrency: 'USD',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  GB: {
    code: 'GB',
    name: '英国',
    nameEn: 'United Kingdom',
    language: 'en',
    currency: 'GBP',
    currencySymbol: '£',
    timezone: 'Europe/London',
    dateFormat: 'DD/MM/YYYY',
    hreflang: 'en-GB',
    salaryUnit: 'year',
    salaryCurrency: 'GBP',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  CA: {
    code: 'CA',
    name: '加拿大',
    nameEn: 'Canada',
    language: 'en',
    currency: 'CAD',
    currencySymbol: 'C$',
    timezone: 'America/Toronto',
    dateFormat: 'YYYY-MM-DD',
    hreflang: 'en-CA',
    salaryUnit: 'year',
    salaryCurrency: 'CAD',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  AU: {
    code: 'AU',
    name: '澳大利亚',
    nameEn: 'Australia',
    language: 'en',
    currency: 'AUD',
    currencySymbol: 'A$',
    timezone: 'Australia/Sydney',
    dateFormat: 'DD/MM/YYYY',
    hreflang: 'en-AU',
    salaryUnit: 'year',
    salaryCurrency: 'AUD',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
  JP: {
    code: 'JP',
    name: '日本',
    nameEn: 'Japan',
    language: 'ja',
    currency: 'JPY',
    currencySymbol: '¥',
    timezone: 'Asia/Tokyo',
    dateFormat: 'YYYY/MM/DD',
    hreflang: 'ja-JP',
    salaryUnit: 'year',
    salaryCurrency: 'JPY',
    paymentMethods: ['stripe', 'paypal', 'gift_card'],
    features: {
      stripe: true,
      alipay: false,
      wechatPay: false,
      linePay: false,
      paypal: true,
      giftCard: true,
    },
  },
};

// IP 到地区的映射（简化版，实际应使用 GeoIP 库）
const ipRegionMap: Record<string, Region> = {
  // 中国大陆 IP 段（简化示例）
  '116.': 'CN', '117.': 'CN', '118.': 'CN', '119.': 'CN',
  '120.': 'CN', '121.': 'CN', '122.': 'CN', '123.': 'CN',
  '125.': 'CN', '126.': 'CN', '139.': 'CN', '140.': 'CN',
  '153.': 'CN', '163.': 'CN', '171.': 'CN', '182.': 'CN',
  '183.': 'CN', '202.': 'CN', '203.': 'CN', '210.': 'CN',
  '211.': 'CN', '218.': 'CN', '219.': 'CN', '220.': 'CN',
  '221.': 'CN', '222.': 'CN',
  // 台湾
  '1.34': 'TW', '1.200': 'TW', '27.51': 'TW', '36.224': 'TW',
  '39.9': 'TW', '42.72': 'TW', '49.158': 'TW', '59.115': 'TW',
  '60.248': 'TW', '61.216': 'TW', '61.224': 'TW', '114.24': 'TW',
  // 香港
  '14.192': 'HK', '14.198': 'HK', '23.236': 'HK', '43.224': 'HK',
  '43.242': 'HK', '43.243': 'HK', '45.64': 'HK', '45.112': 'HK',
  '45.116': 'HK', '47.52': 'HK', '47.56': 'HK', '47.88': 'HK',
  '47.92': 'HK', '47.242': 'HK', '47.246': 'HK', '59.148': 'HK',
  '103.1': 'HK', '103.20': 'HK', '103.49': 'HK', '103.253': 'HK',
  // 新加坡（避免与香港/澳大利亚/日本前缀重复）
  '8.128': 'SG', '8.208': 'SG', '8.212': 'SG', '14.100': 'SG',
  '14.102': 'SG',
  // 美国（部分）
  '3.': 'US', '13.': 'US', '34.': 'US', '35.': 'US',
  '50.': 'US', '52.': 'US', '54.': 'US', '174.': 'US',
  '184.': 'US', '198.': 'US', '205.': 'US', '206.': 'US',
  '207.': 'US', '208.': 'US', '209.': 'US', '216.': 'US',
  // 英国（部分）
  '25.': 'GB', '31.': 'GB', '46.': 'GB', '51.': 'GB',
  '77.': 'GB', '80.': 'GB', '81.': 'GB', '82.': 'GB',
  '83.': 'GB', '87.': 'GB', '88.': 'GB', '90.': 'GB',
  '92.': 'GB', '93.': 'GB', '94.': 'GB', '95.': 'GB',
  // 加拿大（部分）
  '24.': 'CA', '38.': 'CA', '45.': 'CA', '47.': 'CA',
  '64.': 'CA', '65.': 'CA', '66.': 'CA', '67.': 'CA',
  '68.': 'CA', '69.': 'CA', '70.': 'CA', '71.': 'CA',
  '72.': 'CA', '99.': 'CA', '100.': 'CA', '129.': 'CA',
  // 澳大利亚（部分，避免与日本前缀重复）
  '1.120': 'AU', '1.144': 'AU', '14.137': 'AU', '14.200': 'AU',
  '27.32': 'AU', '43.245': 'AU', '49.176': 'AU', '49.181': 'AU', '49.195': 'AU',
  // 日本（部分）
  '1.33': 'JP', '1.66': 'JP', '1.112': 'JP', '14.3': 'JP',
  '14.128': 'JP', '27.80': 'JP', '27.81': 'JP', '27.82': 'JP',
  '27.83': 'JP', '27.84': 'JP', '27.85': 'JP', '27.86': 'JP',
  '27.87': 'JP', '27.88': 'JP', '27.89': 'JP', '27.90': 'JP',
  '27.91': 'JP', '27.92': 'JP', '27.93': 'JP', '27.94': 'JP',
  '27.95': 'JP', '27.96': 'JP', '27.97': 'JP', '27.98': 'JP',
  '27.99': 'JP', '27.100': 'JP', '27.101': 'JP', '27.102': 'JP',
  '27.103': 'JP', '27.104': 'JP', '27.105': 'JP', '27.106': 'JP',
  '27.107': 'JP', '27.108': 'JP', '27.109': 'JP', '27.110': 'JP',
  '27.111': 'JP', '27.112': 'JP', '27.113': 'JP', '27.114': 'JP',
  '27.115': 'JP', '27.116': 'JP', '27.117': 'JP', '27.118': 'JP',
  '27.119': 'JP', '27.120': 'JP', '27.121': 'JP', '27.122': 'JP',
  '27.123': 'JP', '27.124': 'JP', '27.125': 'JP', '27.126': 'JP',
  '27.127': 'JP', '27.128': 'JP', '27.129': 'JP', '27.130': 'JP',
  '27.131': 'JP', '27.132': 'JP', '27.133': 'JP', '27.134': 'JP',
  '27.135': 'JP', '27.136': 'JP', '27.137': 'JP', '27.138': 'JP',
  '27.139': 'JP', '27.140': 'JP', '27.141': 'JP', '27.142': 'JP',
  '27.143': 'JP', '27.144': 'JP', '27.145': 'JP', '27.146': 'JP',
  '27.147': 'JP', '27.148': 'JP', '27.149': 'JP', '27.150': 'JP',
  '27.151': 'JP', '27.152': 'JP', '27.153': 'JP', '27.154': 'JP',
  '27.155': 'JP', '27.156': 'JP', '27.157': 'JP', '27.158': 'JP',
  '27.159': 'JP', '27.160': 'JP', '27.161': 'JP', '27.162': 'JP',
  '27.163': 'JP', '27.164': 'JP', '27.165': 'JP', '27.166': 'JP',
  '27.167': 'JP', '27.168': 'JP', '27.169': 'JP', '27.170': 'JP',
  '27.171': 'JP', '27.172': 'JP', '27.173': 'JP', '27.174': 'JP',
  '27.175': 'JP', '27.176': 'JP', '27.177': 'JP', '27.178': 'JP',
  '27.179': 'JP', '27.180': 'JP', '27.181': 'JP', '27.182': 'JP',
  '27.183': 'JP', '27.184': 'JP', '27.185': 'JP', '27.186': 'JP',
  '27.187': 'JP', '27.188': 'JP', '27.189': 'JP', '27.190': 'JP',
  '27.191': 'JP', '27.192': 'JP', '27.193': 'JP', '27.194': 'JP',
  '27.195': 'JP', '27.196': 'JP', '27.197': 'JP', '27.198': 'JP',
  '27.199': 'JP', '27.200': 'JP', '27.201': 'JP', '27.202': 'JP',
  '27.203': 'JP', '27.204': 'JP', '27.205': 'JP', '27.206': 'JP',
  '27.207': 'JP', '27.208': 'JP', '27.209': 'JP', '27.210': 'JP',
  '27.211': 'JP', '27.212': 'JP', '27.213': 'JP', '27.214': 'JP',
  '27.215': 'JP', '27.216': 'JP', '27.217': 'JP', '27.218': 'JP',
  '27.219': 'JP', '27.220': 'JP', '27.221': 'JP', '27.222': 'JP',
  '27.223': 'JP', '27.224': 'JP', '27.225': 'JP', '27.226': 'JP',
  '27.227': 'JP', '27.228': 'JP', '27.229': 'JP', '27.230': 'JP',
  '27.231': 'JP', '27.232': 'JP', '27.233': 'JP', '27.234': 'JP',
  '27.235': 'JP', '27.236': 'JP', '27.237': 'JP', '27.238': 'JP',
  '27.239': 'JP', '27.240': 'JP', '27.241': 'JP', '27.242': 'JP',
  '27.243': 'JP', '27.244': 'JP', '27.245': 'JP', '27.246': 'JP',
  '27.247': 'JP', '27.248': 'JP', '27.249': 'JP', '27.250': 'JP',
  '27.251': 'JP', '27.252': 'JP', '27.253': 'JP', '27.254': 'JP',
  '27.255': 'JP',
};

/**
 * 根据 IP 地址检测地区
 */
export function detectRegionByIP(ip?: string): Region | null {
  if (!ip) return null;
  
  // 检查 IP 前缀匹配
  for (const [prefix, region] of Object.entries(ipRegionMap)) {
    if (ip.startsWith(prefix)) {
      return region;
    }
  }
  
  return null;
}

/**
 * 根据浏览器语言检测地区
 */
export function detectRegionByLanguage(): Region | null {
  if (typeof navigator === 'undefined') return null;
  
  const language = navigator.language || (navigator as Navigator & { userLanguage?: string }).userLanguage || 'en-US';
  
  const langMap: Record<string, Region> = {
    'zh-CN': 'CN',
    'zh-SG': 'SG',
    'zh-TW': 'TW',
    'zh-HK': 'HK',
    'en-US': 'US',
    'en-GB': 'GB',
    'en-CA': 'CA',
    'en-AU': 'AU',
    'ja-JP': 'JP',
  };
  
  // 精确匹配
  if (langMap[language]) {
    return langMap[language];
  }
  
  // 模糊匹配
  if (language.startsWith('zh')) {
    // 根据时区进一步判断
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone.includes('Taipei')) return 'TW';
    if (timezone.includes('Hong_Kong')) return 'HK';
    if (timezone.includes('Singapore')) return 'SG';
    return 'CN';
  }
  
  if (language.startsWith('en')) {
    const timezone = Intl.DateTimeFormat().resolvedOptions().timeZone;
    if (timezone.includes('London')) return 'GB';
    if (timezone.includes('Toronto') || timezone.includes('Vancouver')) return 'CA';
    if (timezone.includes('Sydney') || timezone.includes('Melbourne')) return 'AU';
    return 'US';
  }
  
  if (language.startsWith('ja')) return 'JP';
  
  return null;
}

/**
 * 获取用户地区
 */
export function getUserRegion(): Region {
  // 1. 检查本地存储
  if (typeof localStorage !== 'undefined') {
    const savedRegion = localStorage.getItem('user-region') as Region;
    if (savedRegion && regionConfigs[savedRegion]) {
      return savedRegion;
    }
  }
  
  // 2. 根据浏览器语言检测
  const langRegion = detectRegionByLanguage();
  if (langRegion) return langRegion;
  
  // 3. 默认返回美国
  return 'US';
}

/**
 * 设置用户地区
 */
export function setUserRegion(region: Region): void {
  if (typeof localStorage !== 'undefined') {
    localStorage.setItem('user-region', region);
  }
}

/**
 * 获取地区配置
 */
export function getRegionConfig(region?: Region): RegionConfig {
  const r = region || getUserRegion();
  return regionConfigs[r] || regionConfigs['US'];
}

/**
 * 格式化货币
 */
export function formatCurrency(
  amount: number,
  currency?: string,
  locale?: string
): string {
  const config = getRegionConfig();
  const curr = currency || config.currency;
  const loc = locale || (config.language === 'zh' ? 'zh-CN' : 'en-US');
  
  return new Intl.NumberFormat(loc, {
    style: 'currency',
    currency: curr,
    minimumFractionDigits: 0,
    maximumFractionDigits: 2,
  }).format(amount);
}

/**
 * 格式化日期
 */
export function formatDate(
  date: Date | string,
  region?: Region
): string {
  const config = getRegionConfig(region);
  const d = typeof date === 'string' ? new Date(date) : date;
  
  return new Intl.DateTimeFormat(
    config.hreflang,
    {
      year: 'numeric',
      month: 'long',
      day: 'numeric',
    }
  ).format(d);
}

export default {
  regionConfigs,
  detectRegionByIP,
  detectRegionByLanguage,
  getUserRegion,
  setUserRegion,
  getRegionConfig,
  formatCurrency,
  formatDate,
};
