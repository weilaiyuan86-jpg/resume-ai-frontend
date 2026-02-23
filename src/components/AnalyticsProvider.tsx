import { useEffect, useState } from 'react';
import { useLocation } from 'react-router-dom';
import { useSiteConfig } from '@/hooks/useSiteConfig';

type ConsentStatus = 'granted' | 'denied' | 'unknown';

type AnalyticsWindow = Window & {
  gtag?: (...args: unknown[]) => void;
  dataLayer?: unknown[];
};

function getConsent(): ConsentStatus {
  if (typeof window === 'undefined') return 'unknown';
  const raw = window.localStorage.getItem('analytics_consent');
  if (raw === 'granted' || raw === 'denied') return raw;
  return 'unknown';
}

function setConsent(status: ConsentStatus) {
  if (typeof window === 'undefined') return;
  if (status === 'unknown') {
    window.localStorage.removeItem('analytics_consent');
  } else {
    window.localStorage.setItem('analytics_consent', status);
  }
}

function loadGa(measurementId: string) {
  if (typeof window === 'undefined') return;
  if (!measurementId) return;
  const win = window as AnalyticsWindow;
  const existingScript = document.querySelector(
    'script[src^="https://www.googletagmanager.com/gtag/js"]',
  );
  if (existingScript) return;
  const script = document.createElement('script');
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtag/js?id=${encodeURIComponent(measurementId)}`;
  document.head.appendChild(script);
  win.dataLayer = win.dataLayer || [];
  function gtag(...args: unknown[]) {
    if (!win.dataLayer) {
      win.dataLayer = [];
    }
    win.dataLayer.push(args);
  }
  win.gtag = gtag;
  gtag('js', new Date());
  gtag('config', measurementId, { anonymize_ip: true });
}

function loadGtm(containerId: string) {
  if (typeof window === 'undefined') return;
  if (!containerId) return;
  if (document.getElementById('gtm-script')) return;
  const win = window as AnalyticsWindow;
  win.dataLayer = win.dataLayer || [];
  const script = document.createElement('script');
  script.id = 'gtm-script';
  script.async = true;
  script.src = `https://www.googletagmanager.com/gtm.js?id=${encodeURIComponent(containerId)}`;
  document.head.appendChild(script);
}

export function AnalyticsProvider() {
  const location = useLocation();
  const { config } = useSiteConfig();
  const gaId = config.analytics?.gaMeasurementId?.trim() || '';
  const gtmId = config.analytics?.gtmId?.trim() || '';
  const analyticsEnabled = config.features?.enableAnalytics ?? true;
  const [isBannerOpen, setIsBannerOpen] = useState(false);
  const consent = getConsent();
  const shouldShowUi = analyticsEnabled && consent === 'unknown';

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!analyticsEnabled) return;
    const consent = getConsent();
    if (consent === 'granted') {
      if (gaId) loadGa(gaId);
      if (gtmId) loadGtm(gtmId);
    }
  }, [gaId, gtmId, analyticsEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!analyticsEnabled) return;
    const consent = getConsent();
    if (consent !== 'granted') return;
    const win = window as AnalyticsWindow;
    const ga = win.gtag;
    if (!ga || !gaId) return;
    ga('event', 'page_view', {
      page_path: location.pathname + location.search,
      page_title: document.title,
    });
  }, [location, gaId, analyticsEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!analyticsEnabled) return;
  }, [analyticsEnabled]);

  useEffect(() => {
    if (typeof window === 'undefined') return;
    if (!analyticsEnabled) return;
    const handler = (event: Event) => {
      const target = event.target as HTMLElement | null;
      if (!target) return;
      const type = target.getAttribute('data-analytics-consent');
      if (type === 'accept') {
        setConsent('granted');
        setIsBannerOpen(false);
        if (gaId) loadGa(gaId);
        if (gtmId) loadGtm(gtmId);
      } else if (type === 'reject') {
        setConsent('denied');
        setIsBannerOpen(false);
      }
    };
    document.addEventListener('click', handler);
    return () => {
      document.removeEventListener('click', handler);
    };
  }, [gaId, gtmId, analyticsEnabled]);

  if (!shouldShowUi) {
    return null;
  }

  return (
    <>
      {isBannerOpen && (
        <div
          id="analytics-consent-banner"
          className="fixed inset-x-0 bottom-0 z-50 hidden md:flex items-center justify-between gap-4 bg-gray-900 text-white px-4 py-3 text-sm"
        >
          <div className="max-w-3xl">
            我们会使用 Cookie 统计站点访问数据，用于产品优化和转化分析，不会出售或滥用你的信息。你可以在「Cookie设置」页面随时调整选择。
          </div>
          <div className="flex items-center gap-2">
            <button
              type="button"
              data-analytics-consent="reject"
              className="px-3 py-1.5 rounded border border-gray-600 text-gray-200 hover:bg-gray-800"
            >
              仅使用必要 Cookie
            </button>
            <button
              type="button"
              data-analytics-consent="accept"
              className="px-3 py-1.5 rounded bg-brand-orange text-white hover:bg-brand-orange/90"
            >
              同意统计 Cookie
            </button>
          </div>
        </div>
      )}

      {!isBannerOpen && (
        <button
          type="button"
          className="fixed left-4 bottom-4 z-50 flex items-center gap-2 rounded-full bg-gray-900 text-white px-3 py-1.5 text-xs shadow-lg"
          onClick={() => setIsBannerOpen(true)}
        >
          Cookie 设置
        </button>
      )}
    </>
  );
}
