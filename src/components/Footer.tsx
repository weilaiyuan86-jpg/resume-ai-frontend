import { Link, useLocation } from 'react-router-dom';
import { Sparkles, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function Footer() {
  const { config } = useSiteConfig();
  const location = useLocation();
  
  // 非首页显示语言切换
  const isHomePage = location.pathname === '/' || location.pathname === '/en';

  return (
    <footer className="bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-12">
          <div className="lg:col-span-4">
            <Link to="/" className="flex items-center gap-2 mb-4">
              <div className="w-10 h-10 rounded-xl bg-brand-orange flex items-center justify-center">
                <Sparkles className="w-5 h-5 text-white" />
              </div>
              <span className="text-xl font-bold">
                {config.siteName || config.header.logo || 'EvalShare'}
              </span>
            </Link>
            <p className="text-gray-400 text-sm leading-relaxed mb-2 max-w-sm">
              AI 简历评估诊断平台，专注帮助中国留学生和求职者优化赴美求职简历。基于 10 万 + 美国大厂录取简历样本，提供 28 维度精准诊断。
            </p>
            {config.supportEmail && (
              <p className="text-gray-400 text-xs mb-6">
                联系邮箱：{config.supportEmail}
              </p>
            )}
            <div className="flex gap-3 mb-6">
              {['in', '知', '红', '微'].map((label) => (
                <div
                  key={label}
                  className="w-10 h-10 rounded-xl bg-gray-800 flex items-center justify-center text-sm font-semibold text-gray-200 transition-all duration-300 hover:bg-brand-orange hover:scale-110 cursor-pointer"
                  aria-label="社交媒体链接"
                >
                  {label}
                </div>
              ))}
            </div>
            
            {/* 非首页显示语言切换 */}
            {!isHomePage && (
              <div className="pt-4 border-t border-gray-800">
                <LanguageSwitcher className="text-white hover:bg-gray-800" />
              </div>
            )}
          </div>

          <div className="lg:col-span-8">
            <div className="grid grid-cols-2 md:grid-cols-4 gap-8">
              {config.footer.columns
                .filter((column) => column.enabled !== false)
                .sort((a, b) => {
                  const ao = typeof a.order === 'number' ? a.order : 0;
                  const bo = typeof b.order === 'number' ? b.order : 0;
                  return ao - bo;
                })
                .map((column) => (
                  <div key={column.title}>
                    <h3 className="font-semibold text-sm mb-4">{column.title}</h3>
                    <ul className="space-y-3 text-sm text-gray-400">
                      {column.links
                        .filter((link) => link.enabled !== false)
                        .sort((a, b) => {
                          const ao = typeof a.order === 'number' ? a.order : 0;
                          const bo = typeof b.order === 'number' ? b.order : 0;
                          return ao - bo;
                        })
                        .map((link) => (
                          <li key={link.name}>
                            <Link
                              to={link.href}
                              className="hover:text-brand-orange transition-colors"
                            >
                              {link.name}
                            </Link>
                          </li>
                        ))}
                    </ul>
                  </div>
                ))}
            </div>
          </div>
        </div>
      </div>

      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-500">
                {config.footer.copyright.replace('{{year}}', new Date().getFullYear().toString())}
              </p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(config.footer.paymentBadges || [
                  'Visa',
                  'Mastercard',
                  'American Express',
                  'Bitcoin / USDT',
                  'Amazon Gift Card',
                  'Apple Gift Card',
                ]).map((badge) => (
                  <span
                    key={badge}
                    className="px-2.5 py-1 rounded-full border border-gray-700 bg-gray-900 text-[11px] text-gray-200"
                  >
                    {badge}
                  </span>
                ))}
              </div>
              <div className="flex flex-wrap items-center gap-2 text-[11px] text-gray-400">
                <ShieldCheck className="w-4 h-4 text-emerald-400" />
                {(config.footer.securityBadges || ['SSL Secure', 'PCI DSS Compliant']).map(
                  (badge) => (
                    <span key={badge}>{badge}</span>
                  ),
                )}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
