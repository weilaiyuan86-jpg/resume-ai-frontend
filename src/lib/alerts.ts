/**
 * 性能监控告警配置
 * Performance Monitoring Alert Configuration
 */

import { env } from './env';

// ============================================================================
// 性能阈值配置
// ============================================================================

/**
 * Core Web Vitals 阈值
 * 基于 Google 推荐标准
 */
export const webVitalsThresholds = {
  // LCP: Largest Contentful Paint
  LCP: {
    good: 2500, // < 2.5s 优秀
    needsImprovement: 4000, // 2.5s - 4.0s 需改进
    poor: 4000, // > 4.0s 差
  },
  // FID: First Input Delay
  FID: {
    good: 100, // < 100ms 优秀
    needsImprovement: 300, // 100ms - 300ms 需改进
    poor: 300, // > 300ms 差
  },
  // CLS: Cumulative Layout Shift
  CLS: {
    good: 0.1, // < 0.1 优秀
    needsImprovement: 0.25, // 0.1 - 0.25 需改进
    poor: 0.25, // > 0.25 差
  },
  // INP: Interaction to Next Paint
  INP: {
    good: 200, // < 200ms 优秀
    needsImprovement: 500, // 200ms - 500ms 需改进
    poor: 500, // > 500ms 差
  },
  // FCP: First Contentful Paint
  FCP: {
    good: 1800, // < 1.8s 优秀
    needsImprovement: 3000, // 1.8s - 3.0s 需改进
    poor: 3000, // > 3.0s 差
  },
  // TTFB: Time to First Byte
  TTFB: {
    good: 800, // < 800ms 优秀
    needsImprovement: 1800, // 800ms - 1.8s 需改进
    poor: 1800, // > 1.8s 差
  },
};

/**
 * 资源加载阈值
 */
export const resourceThresholds = {
  // 单个 JS 文件最大体积（KB）
  maxScriptSize: 500,
  // 单个 CSS 文件最大体积（KB）
  maxStylesheetSize: 100,
  // 单张图片最大体积（KB）
  maxImageSize: 500,
  // 单个字体文件最大体积（KB）
  maxFontSize: 200,
  // 单个资源最大加载时间（ms）
  maxResourceDuration: 5000,
  // 页面总资源数量上限
  maxResourceCount: 100,
  // 页面总 JS 体积上限（KB）
  maxTotalScriptSize: 1000,
  // 页面总 CSS 体积上限（KB）
  maxTotalStylesheetSize: 300,
};

/**
 * 页面性能阈值
 */
export const pageThresholds = {
  // 页面完全加载时间上限（ms）
  maxLoadTime: 8000,
  // DOM Ready 时间上限（ms）
  maxDomReadyTime: 3000,
  // 可交互时间上限（ms）
  maxInteractiveTime: 5000,
  // 总阻塞时间上限（ms）
  maxTotalBlockingTime: 500,
};

// ============================================================================
// 告警配置
// ============================================================================

/**
 * 告警级别
 */
export type AlertLevel = 'info' | 'warning' | 'error' | 'critical';

/**
 * 告警配置
 */
export interface AlertConfig {
  /** 告警名称 */
  name: string;
  /** 告警级别 */
  level: AlertLevel;
  /** 告警消息 */
  message: string;
  /** 告警阈值 */
  threshold: number;
  /** 当前值 */
  value?: number;
  /** 是否已发送 */
  sent?: boolean;
  /** 发送时间 */
  sentAt?: number;
}

/**
 * 告警发送配置
 */
export const alertConfig = {
  // 是否启用告警
  enabled: import.meta.env.PROD,
  // 告警发送间隔（ms）- 避免频繁发送
  throttleInterval: 5 * 60 * 1000, // 5 分钟
  // 告警接收者（Webhook URL、邮箱等）
  recipients: {
    // Slack Webhook
    slack: env.VITE_SLACK_WEBHOOK_URL || '',
    // 钉钉 Webhook
    dingtalk: env.VITE_DINGTALK_WEBHOOK_URL || '',
    // 企业微信 Webhook
    wecom: env.VITE_WECOM_WEBHOOK_URL || '',
    // 邮件通知
    email: env.VITE_ALERT_EMAIL || '',
  },
  // 采样率（生产环境降低发送频率）
  sampleRate: 0.1,
};

// ============================================================================
// 告警存储
// ============================================================================

const alertHistory: AlertConfig[] = [];
const lastAlertTime = new Map<string, number>();

/**
 * 检查是否应该发送告警（节流）
 */
function shouldSendAlert(alertName: string): boolean {
  const now = Date.now();
  const lastTime = lastAlertTime.get(alertName) || 0;
  return now - lastTime > alertConfig.throttleInterval;
}

/**
 * 记录告警发送时间
 */
function markAlertSent(alertName: string): void {
  lastAlertTime.set(alertName, Date.now());
}

// ============================================================================
// 告警发送函数
// ============================================================================

/**
 * 发送告警到配置的平台
 */
export async function sendAlert(alert: AlertConfig): Promise<void> {
  if (!alertConfig.enabled) return;

  // 采样检查
  if (Math.random() > alertConfig.sampleRate) return;

  // 节流检查
  if (!shouldSendAlert(alert.name)) {
    console.log(`[Alert] Throttled: ${alert.name}`);
    return;
  }

  // 构建告警消息
  const payload = {
    text: formatAlertMessage(alert),
    attachments: [
      {
        color: getAlertColor(alert.level),
        fields: [
          {
            title: 'Level',
            value: alert.level.toUpperCase(),
            short: true,
          },
          {
            title: 'Threshold',
            value: alert.threshold.toString(),
            short: true,
          },
          {
            title: 'Current Value',
            value: alert.value?.toString() || 'N/A',
            short: true,
          },
          {
            title: 'URL',
            value: window.location.href,
            short: true,
          },
          {
            title: 'Timestamp',
            value: new Date().toISOString(),
            short: false,
          },
        ],
      },
    ],
  };

  try {
    // 发送到 Slack
    if (alertConfig.recipients.slack) {
      await fetch(alertConfig.recipients.slack, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(payload),
      });
    }

    // 发送到钉钉
    if (alertConfig.recipients.dingtalk) {
      await fetch(alertConfig.recipients.dingtalk, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          msgtype: 'markdown',
          markdown: {
            title: `Performance Alert: ${alert.name}`,
            text: formatAlertMessage(alert, 'markdown'),
          },
        }),
      });
    }

    // 标记已发送
    markAlertSent(alert.name);
    alert.sent = true;
    alert.sentAt = Date.now();
    alertHistory.push(alert);

    console.log(`[Alert] Sent: ${alert.name}`);
  } catch (error) {
    console.error('[Alert] Failed to send:', error);
  }
}

/**
 * 格式化告警消息
 */
function formatAlertMessage(alert: AlertConfig, format: 'text' | 'markdown' = 'text'): string {
  const emoji = {
    info: 'ℹ️',
    warning: '⚠️',
    error: '❌',
    critical: '🚨',
  };

  if (format === 'markdown') {
    return `## ${emoji[alert.level]} Performance Alert

**Alert:** ${alert.name}
**Level:** ${alert.level.toUpperCase()}
**Threshold:** ${alert.threshold}
**Current:** ${alert.value ?? 'N/A'}
**URL:** ${window.location.href}
**Time:** ${new Date().toISOString()}`;
  }

  return `${emoji[alert.level]} [${alert.level.toUpperCase()}] ${alert.name}: ${alert.message} (Threshold: ${alert.threshold}, Current: ${alert.value ?? 'N/A'})`;
}

/**
 * 获取告警颜色
 */
function getAlertColor(level: AlertLevel): string {
  switch (level) {
    case 'info':
      return '#36c5f0';
    case 'warning':
      return '#ffaa00';
    case 'error':
      return '#ff0000';
    case 'critical':
      return '#8b0000';
    default:
      return '#808080';
  }
}

// ============================================================================
// 性能检查函数
// ============================================================================

/**
 * 检查 Web Vitals 是否触发告警
 */
export function checkWebVitalsAlert(name: string, value: number): void {
  const thresholds = webVitalsThresholds[name as keyof typeof webVitalsThresholds];
  if (!thresholds) return;

  if (value > thresholds.poor) {
    sendAlert({
      name: `${name} Critical`,
      level: 'critical',
      message: `${name} is critically high`,
      threshold: thresholds.poor,
      value,
    });
  } else if (value > thresholds.needsImprovement) {
    sendAlert({
      name: `${name} Warning`,
      level: 'warning',
      message: `${name} needs improvement`,
      threshold: thresholds.needsImprovement,
      value,
    });
  }
}

/**
 * 检查资源加载是否触发告警
 */
export function checkResourceAlert(
  type: 'script' | 'stylesheet' | 'image' | 'font',
  size: number,
  duration: number
): void {
  const maxSize = resourceThresholds[`max${type.charAt(0).toUpperCase() + type.slice(1)}Size` as keyof typeof resourceThresholds] as number;

  if (size > maxSize * 1024) {
    sendAlert({
      name: `Large ${type}`,
      level: 'warning',
      message: `${type} file is too large`,
      threshold: maxSize * 1024,
      value: size,
    });
  }

  if (duration > resourceThresholds.maxResourceDuration) {
    sendAlert({
      name: `Slow ${type}`,
      level: 'warning',
      message: `${type} file is loading too slowly`,
      threshold: resourceThresholds.maxResourceDuration,
      value: duration,
    });
  }
}

/**
 * 检查页面性能是否触发告警
 */
export function checkPagePerformance(metrics: {
  loadTime?: number;
  domReadyTime?: number;
  totalBlockingTime?: number;
}): void {
  if (metrics.loadTime && metrics.loadTime > pageThresholds.maxLoadTime) {
    sendAlert({
      name: 'Slow Page Load',
      level: 'warning',
      message: 'Page load time is too slow',
      threshold: pageThresholds.maxLoadTime,
      value: metrics.loadTime,
    });
  }

  if (metrics.domReadyTime && metrics.domReadyTime > pageThresholds.maxDomReadyTime) {
    sendAlert({
      name: 'Slow DOM Ready',
      level: 'warning',
      message: 'DOM ready time is too slow',
      threshold: pageThresholds.maxDomReadyTime,
      value: metrics.domReadyTime,
    });
  }

  if (
    metrics.totalBlockingTime &&
    metrics.totalBlockingTime > pageThresholds.maxTotalBlockingTime
  ) {
    sendAlert({
      name: 'High TBT',
      level: 'warning',
      message: 'Total blocking time is too high',
      threshold: pageThresholds.maxTotalBlockingTime,
      value: metrics.totalBlockingTime,
    });
  }
}

// ============================================================================
// 告警历史查询
// ============================================================================

/**
 * 获取告警历史
 */
export function getAlertHistory(): AlertConfig[] {
  return [...alertHistory];
}

/**
 * 清除告警历史
 */
export function clearAlertHistory(): void {
  alertHistory.length = 0;
  lastAlertTime.clear();
}

/**
 * 获取特定告警的最后发送时间
 */
export function getLastAlertTime(alertName: string): number {
  return lastAlertTime.get(alertName) || 0;
}

// ============================================================================
// 导出
// ============================================================================

export default {
  webVitalsThresholds,
  resourceThresholds,
  pageThresholds,
  alertConfig,
  sendAlert,
  checkWebVitalsAlert,
  checkResourceAlert,
  checkPagePerformance,
  getAlertHistory,
  clearAlertHistory,
  getLastAlertTime,
};
