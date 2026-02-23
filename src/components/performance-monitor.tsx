/**
 * 性能监控浮窗组件
 * Performance Monitor Overlay
 * 
 * 功能：
 * - 开发环境显示性能指标浮窗
 * - 实时显示 Core Web Vitals
 * - 显示资源加载情况
 * - 只在 development 环境显示
 */

import { useEffect, useState, useCallback, useRef } from 'react';
import {
  type WebVitalsMetric,
  type WebVitalName,
  type ResourceMetric,
  type Rating,
  getWebVitalsData,
  getResourceReport,
  formatDuration,
  formatBytes,
  getRatingEmoji,
  getPagePerformanceReport,
} from '@/lib/performance';

// ============================================================================
// 类型定义
// ============================================================================

interface MonitorState {
  webVitals: Partial<Record<WebVitalName, WebVitalsMetric>>;
  resources: ResourceMetric[];
  pageMetrics: ReturnType<typeof getPagePerformanceReport>;
  isExpanded: boolean;
  activeTab: 'vitals' | 'resources' | 'timeline';
}

// ============================================================================
// 辅助组件
// ============================================================================

/**
 * 指标评级颜色
 */
function getRatingColor(rating: Rating): string {
  switch (rating) {
    case 'good':
      return '#52c41a';
    case 'needs-improvement':
      return '#faad14';
    case 'poor':
      return '#f5222d';
    default:
      return '#999';
  }
}

/**
 * 单个指标卡片
 */
function MetricCard({
  name,
  metric,
  description,
}: {
  name: string;
  metric: WebVitalsMetric | undefined;
  description: string;
}) {
  const [isHovered, setIsHovered] = useState(false);

  if (!metric) {
    return (
      <div
        style={{
          padding: '12px',
          background: '#f5f5f5',
          borderRadius: '8px',
          border: '1px solid #e8e8e8',
          opacity: 0.6,
        }}
      >
        <div style={{ fontSize: '12px', color: '#999', marginBottom: '4px' }}>{name}</div>
        <div style={{ fontSize: '18px', color: '#999', fontWeight: 'bold' }}>--</div>
      </div>
    );
  }

  const value = name === 'CLS' ? metric.value.toFixed(3) : metric.value.toFixed(0);
  const unit = name === 'CLS' ? '' : 'ms';
  const emoji = getRatingEmoji(metric.rating);
  const color = getRatingColor(metric.rating);

  return (
    <div
      style={{
        padding: '12px',
        background: '#fff',
        borderRadius: '8px',
        border: `2px solid ${color}`,
        position: 'relative',
        cursor: 'help',
      }}
      onMouseEnter={() => setIsHovered(true)}
      onMouseLeave={() => setIsHovered(false)}
    >
      <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
        {emoji} {name}
      </div>
      <div
        style={{
          fontSize: '20px',
          color,
          fontWeight: 'bold',
          fontFamily: 'monospace',
        }}
      >
        {value}
        <span style={{ fontSize: '12px', color: '#999', marginLeft: '4px' }}>{unit}</span>
      </div>
      {isHovered && (
        <div
          style={{
            position: 'absolute',
            bottom: '100%',
            left: '0',
            right: '0',
            marginBottom: '8px',
            padding: '8px 12px',
            background: '#1f2937',
            color: '#fff',
            borderRadius: '6px',
            fontSize: '12px',
            zIndex: 1001,
            boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          }}
        >
          <div style={{ fontWeight: 'bold', marginBottom: '4px' }}>{name}</div>
          <div style={{ color: '#9ca3af' }}>{description}</div>
          <div style={{ marginTop: '4px', color: color }}>Status: {metric.rating}</div>
        </div>
      )}
    </div>
  );
}

/**
 * 资源加载项
 */
function ResourceItem({ resource, index }: { resource: ResourceMetric; index: number }) {
  const [isExpanded, setIsExpanded] = useState(false);

  const name = resource.name.split('/').pop() || resource.name;
  const isSlow = resource.duration > 1000;
  const isLarge = resource.size > 1024 * 1024; // > 1MB

  return (
    <div
      style={{
        padding: '8px 12px',
        background: index % 2 === 0 ? '#f9f9f9' : '#fff',
        borderBottom: '1px solid #f0f0f0',
        cursor: 'pointer',
      }}
      onClick={() => setIsExpanded(!isExpanded)}
    >
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <div style={{ flex: 1, minWidth: 0, marginRight: '12px' }}>
          <div
            style={{
              fontSize: '12px',
              color: '#1890ff',
              textTransform: 'uppercase',
              fontWeight: 'bold',
            }}
          >
            {resource.initiatorType}
          </div>
          <div
            style={{
              fontSize: '13px',
              color: '#333',
              whiteSpace: 'nowrap',
              overflow: 'hidden',
              textOverflow: 'ellipsis',
            }}
            title={resource.name}
          >
            {name}
          </div>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div
            style={{
              fontSize: '13px',
              fontWeight: 'bold',
              color: isSlow ? '#f5222d' : '#52c41a',
              fontFamily: 'monospace',
            }}
          >
            {formatDuration(resource.duration)}
          </div>
          <div style={{ fontSize: '11px', color: isLarge ? '#faad14' : '#999' }}>
            {formatBytes(resource.size)}
          </div>
        </div>
      </div>

      {isExpanded && (
        <div
          style={{
            marginTop: '8px',
            padding: '8px',
            background: '#f5f5f5',
            borderRadius: '4px',
            fontSize: '11px',
            color: '#666',
          }}
        >
          <div>Full URL: {resource.name}</div>
          <div>Start: {formatDuration(resource.startTime)}</div>
          <div>End: {formatDuration(resource.responseEnd)}</div>
        </div>
      )}
    </div>
  );
}

/**
 * 时间线项
 */
function TimelineItem({
  label,
  value,
  color,
  max,
}: {
  label: string;
  value: number;
  color: string;
  max: number;
}) {
  const percentage = Math.min((value / max) * 100, 100);

  return (
    <div style={{ marginBottom: '12px' }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
        <span style={{ fontSize: '12px', color: '#666' }}>{label}</span>
        <span style={{ fontSize: '12px', fontWeight: 'bold', fontFamily: 'monospace' }}>
          {formatDuration(value)}
        </span>
      </div>
      <div
        style={{
          height: '8px',
          background: '#f0f0f0',
          borderRadius: '4px',
          overflow: 'hidden',
        }}
      >
        <div
          style={{
            width: `${percentage}%`,
            height: '100%',
            background: color,
            borderRadius: '4px',
            transition: 'width 0.3s ease',
          }}
        />
      </div>
    </div>
  );
}

// ============================================================================
// 主组件
// ============================================================================

export function PerformanceMonitor() {
  const isDev = import.meta.env.DEV;

  const [state, setState] = useState<MonitorState>({
    webVitals: {},
    resources: [],
    pageMetrics: null,
    isExpanded: false,
    activeTab: 'vitals',
  });

  const [isMinimized, setIsMinimized] = useState(false);
  const [position, setPosition] = useState({ x: 20, y: 20 });
  const dragRef = useRef({ isDragging: false, startX: 0, startY: 0 });
  const updateIntervalRef = useRef<number | null>(null);

  /**
   * 更新数据
   */
  const updateData = useCallback(() => {
    setState((prev) => ({
      ...prev,
      webVitals: getWebVitalsData(),
      resources: getResourceReport().slice(0, 10),
      pageMetrics: getPagePerformanceReport(),
    }));
  }, []);

  /**
   * 监听 Web Vitals 更新
   */
  useEffect(() => {
    const handler = () => updateData();
    window.addEventListener('web-vital', handler);

    let frameId: number | null = null;
    frameId = window.requestAnimationFrame(() => {
      updateData();
    });

    updateIntervalRef.current = window.setInterval(updateData, 2000);

    return () => {
      window.removeEventListener('web-vital', handler);
      if (updateIntervalRef.current) {
        window.clearInterval(updateIntervalRef.current);
      }
      if (frameId !== null) {
        window.cancelAnimationFrame(frameId);
      }
    };
  }, [updateData]);

  /**
   * 拖拽处理
   */
  const handleMouseDown = useCallback((e: React.MouseEvent) => {
    dragRef.current = {
      isDragging: true,
      startX: e.clientX - position.x,
      startY: e.clientY - position.y,
    };
  }, [position.x, position.y]);

  const handleMouseMove = useCallback((e: MouseEvent) => {
    if (!dragRef.current.isDragging) return;
    
    setPosition({
      x: e.clientX - dragRef.current.startX,
      y: e.clientY - dragRef.current.startY,
    });
  }, []);

  const handleMouseUp = useCallback(() => {
    dragRef.current.isDragging = false;
  }, []);

  useEffect(() => {
    document.addEventListener('mousemove', handleMouseMove);
    document.addEventListener('mouseup', handleMouseUp);
    
    return () => {
      document.removeEventListener('mousemove', handleMouseMove);
      document.removeEventListener('mouseup', handleMouseUp);
    };
  }, [handleMouseMove, handleMouseUp]);

  /**
   * 切换展开/收起
   */
  const toggleExpand = useCallback(() => {
    setState((prev) => ({ ...prev, isExpanded: !prev.isExpanded }));
  }, []);

  /**
   * 切换标签页
   */
  const setActiveTab = useCallback((tab: MonitorState['activeTab']) => {
    setState((prev) => ({ ...prev, activeTab: tab, isExpanded: true }));
  }, []);

  // 只在开发环境显示
  if (!isDev) {
    return null;
  }

  // 如果最小化，显示简化版
  if (isMinimized) {
    return (
      <button
        onClick={() => setIsMinimized(false)}
        style={{
          position: 'fixed',
          right: '20px',
          bottom: '20px',
          width: '48px',
          height: '48px',
          borderRadius: '50%',
          background: '#1890ff',
          color: '#fff',
          border: 'none',
          cursor: 'pointer',
          boxShadow: '0 4px 12px rgba(0,0,0,0.15)',
          zIndex: 9999,
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          fontSize: '20px',
        }}
        title="Performance Monitor"
      >
        📊
      </button>
    );
  }

  const { webVitals, resources, pageMetrics, isExpanded, activeTab } = state;

  // 计算总体评分
  const scores = Object.values(webVitals).map((v) => v?.rating);
  const goodCount = scores.filter((s) => s === 'good').length;
  const poorCount = scores.filter((s) => s === 'poor').length;
  const overallScore = poorCount > 0 ? 'poor' : goodCount === scores.length ? 'good' : 'needs-improvement';
  const overallColor = getRatingColor(overallScore as Rating);

  return (
    <div
      style={{
        position: 'fixed',
        left: `${position.x}px`,
        top: `${position.y}px`,
        width: isExpanded ? '360px' : '280px',
        background: '#fff',
        borderRadius: '12px',
        boxShadow: '0 8px 32px rgba(0,0,0,0.12)',
        zIndex: 9999,
        fontFamily: '-apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif',
        fontSize: '14px',
        overflow: 'hidden',
        border: '1px solid #e8e8e8',
      }}
    >
      {/* 标题栏 */}
      <div
        onMouseDown={handleMouseDown}
        style={{
          padding: '12px 16px',
          background: overallColor,
          color: '#fff',
          cursor: 'move',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center',
          userSelect: 'none',
        }}
      >
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
          <span style={{ fontSize: '16px' }}>📊</span>
          <span style={{ fontWeight: 'bold' }}>Performance</span>
          <span
            style={{
              fontSize: '11px',
              padding: '2px 6px',
              background: 'rgba(255,255,255,0.2)',
              borderRadius: '4px',
            }}
          >
            DEV
          </span>
        </div>
        <div style={{ display: 'flex', gap: '8px' }}>
          <button
            onClick={toggleExpand}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              padding: '4px',
              fontSize: '12px',
            }}
            title={isExpanded ? 'Collapse' : 'Expand'}
          >
            {isExpanded ? '▼' : '▲'}
          </button>
          <button
            onClick={() => setIsMinimized(true)}
            style={{
              background: 'transparent',
              border: 'none',
              color: '#fff',
              cursor: 'pointer',
              padding: '4px',
              fontSize: '12px',
            }}
            title="Minimize"
          >
            −
          </button>
        </div>
      </div>

      {/* 标签页 */}
      {isExpanded && (
        <div
          style={{
            display: 'flex',
            borderBottom: '1px solid #e8e8e8',
          }}
        >
          {(['vitals', 'resources', 'timeline'] as const).map((tab) => (
            <button
              key={tab}
              onClick={() => setActiveTab(tab)}
              style={{
                flex: 1,
                padding: '10px 8px',
                background: activeTab === tab ? '#f0f7ff' : 'transparent',
                border: 'none',
                borderBottom: activeTab === tab ? '2px solid #1890ff' : '2px solid transparent',
                color: activeTab === tab ? '#1890ff' : '#666',
                cursor: 'pointer',
                fontSize: '12px',
                fontWeight: activeTab === tab ? 'bold' : 'normal',
                textTransform: 'capitalize',
              }}
            >
              {tab}
            </button>
          ))}
        </div>
      )}

      {/* 内容区域 */}
      <div
        style={{
          maxHeight: isExpanded ? '400px' : 'auto',
          overflow: 'auto',
        }}
      >
        {!isExpanded ? (
          // 简化视图
          <div style={{ padding: '16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(3, 1fr)',
                gap: '8px',
              }}
            >
              {(['LCP', 'FID', 'CLS'] as WebVitalName[]).map((name) => {
                const metric = webVitals[name];
                const value = metric
                  ? name === 'CLS'
                    ? metric.value.toFixed(2)
                    : metric.value.toFixed(0)
                  : '--';
                const color = metric ? getRatingColor(metric.rating) : '#999';

                return (
                  <div key={name} style={{ textAlign: 'center' }}>
                    <div style={{ fontSize: '11px', color: '#666' }}>{name}</div>
                    <div
                      style={{
                        fontSize: '16px',
                        fontWeight: 'bold',
                        color,
                        fontFamily: 'monospace',
                      }}
                    >
                      {value}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : activeTab === 'vitals' ? (
          // Web Vitals 详情
          <div style={{ padding: '16px' }}>
            <div
              style={{
                display: 'grid',
                gridTemplateColumns: 'repeat(2, 1fr)',
                gap: '12px',
              }}
            >
              <MetricCard
                name="LCP"
                metric={webVitals.LCP}
                description="Largest Contentful Paint - 最大内容绘制时间"
              />
              <MetricCard
                name="FID"
                metric={webVitals.FID}
                description="First Input Delay - 首次输入延迟"
              />
              <MetricCard
                name="CLS"
                metric={webVitals.CLS}
                description="Cumulative Layout Shift - 累积布局偏移"
              />
              <MetricCard
                name="FCP"
                metric={webVitals.FCP}
                description="First Contentful Paint - 首次内容绘制"
              />
              <MetricCard
                name="TTFB"
                metric={webVitals.TTFB}
                description="Time to First Byte - 首字节时间"
              />
              <MetricCard
                name="INP"
                metric={webVitals.INP}
                description="Interaction to Next Paint - 交互到下次绘制"
              />
            </div>

            {/* 总体评分 */}
            <div
              style={{
                marginTop: '16px',
                padding: '12px',
                background: '#f5f5f5',
                borderRadius: '8px',
                textAlign: 'center',
              }}
            >
              <div style={{ fontSize: '12px', color: '#666', marginBottom: '4px' }}>
                Overall Score
              </div>
              <div
                style={{
                  fontSize: '24px',
                  fontWeight: 'bold',
                  color: overallColor,
                  textTransform: 'uppercase',
                }}
              >
                {getRatingEmoji(overallScore as Rating)} {overallScore}
              </div>
            </div>
          </div>
        ) : activeTab === 'resources' ? (
          // 资源加载
          <div>
            <div
              style={{
                padding: '12px 16px',
                background: '#f5f5f5',
                borderBottom: '1px solid #e8e8e8',
                fontSize: '12px',
                color: '#666',
              }}
            >
              Slow Resources (Top 10)
            </div>
            {resources.length === 0 ? (
              <div
                style={{
                  padding: '24px',
                  textAlign: 'center',
                  color: '#999',
                  fontSize: '13px',
                }}
              >
                No slow resources detected
              </div>
            ) : (
              <div style={{ maxHeight: '300px', overflow: 'auto' }}>
                {resources.map((resource, index) => (
                  <ResourceItem key={`${resource.name}-${index}`} resource={resource} index={index} />
                ))}
              </div>
            )}
          </div>
        ) : (
          // 时间线
          <div style={{ padding: '16px' }}>
            {pageMetrics ? (
              <>
                <TimelineItem
                  label="DNS Lookup"
                  value={pageMetrics.dns}
                  color="#1890ff"
                  max={pageMetrics.loadComplete}
                />
                <TimelineItem
                  label="TCP Connection"
                  value={pageMetrics.tcp}
                  color="#52c41a"
                  max={pageMetrics.loadComplete}
                />
                {pageMetrics.ssl > 0 && (
                  <TimelineItem
                    label="SSL Handshake"
                    value={pageMetrics.ssl}
                    color="#722ed1"
                    max={pageMetrics.loadComplete}
                  />
                )}
                <TimelineItem
                  label="TTFB"
                  value={pageMetrics.ttfb}
                  color="#fa8c16"
                  max={pageMetrics.loadComplete}
                />
                <TimelineItem
                  label="Download"
                  value={pageMetrics.download}
                  color="#eb2f96"
                  max={pageMetrics.loadComplete}
                />
                <TimelineItem
                  label="DOM Parse"
                  value={pageMetrics.domParse}
                  color="#13c2c2"
                  max={pageMetrics.loadComplete}
                />
                <TimelineItem
                  label="DOM Ready"
                  value={pageMetrics.domReady}
                  color="#faad14"
                  max={pageMetrics.loadComplete}
                />
                <TimelineItem
                  label="Load Complete"
                  value={pageMetrics.loadComplete}
                  color="#52c41a"
                  max={pageMetrics.loadComplete}
                />

                <div
                  style={{
                    marginTop: '16px',
                    padding: '12px',
                    background: '#f5f5f5',
                    borderRadius: '8px',
                  }}
                >
                  <div
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      fontSize: '12px',
                      color: '#666',
                    }}
                  >
                    <span>Total Resources:</span>
                    <span style={{ fontWeight: 'bold', color: '#333' }}>
                      {pageMetrics.resourceCount}
                    </span>
                  </div>
                </div>
              </>
            ) : (
              <div
                style={{
                  padding: '24px',
                  textAlign: 'center',
                  color: '#999',
                  fontSize: '13px',
                }}
              >
                Navigation timing data not available
              </div>
            )}
          </div>
        )}
      </div>

      {/* 底部工具栏 */}
      {isExpanded && (
        <div
          style={{
            padding: '8px 16px',
            background: '#f5f5f5',
            borderTop: '1px solid #e8e8e8',
            display: 'flex',
            justifyContent: 'space-between',
            alignItems: 'center',
          }}
        >
          <button
            onClick={() => {
              window.location.reload();
            }}
            style={{
              padding: '4px 12px',
              fontSize: '12px',
              background: '#fff',
              border: '1px solid #d9d9d9',
              borderRadius: '4px',
              cursor: 'pointer',
              color: '#666',
            }}
          >
            🔄 Refresh
          </button>
          <span style={{ fontSize: '11px', color: '#999' }}>Click header to drag</span>
        </div>
      )}
    </div>
  );
}

// ============================================================================
// 导出
// ============================================================================

export default PerformanceMonitor;
