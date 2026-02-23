/**
 * 英文页面统一页脚组件
 * Unified Footer Component for English Pages
 */

import { Link, useLocation } from 'react-router-dom';
import { Linkedin, Twitter, Facebook, ShieldCheck } from 'lucide-react';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { LanguageSwitcher } from '@/components/LanguageSwitcher';

export default function FooterEn() {
  const { config } = useSiteConfig();
  const location = useLocation();
  
  // 非首页显示语言切换
  const isHomePage = location.pathname === '/' || location.pathname === '/en';

  const socialLinks = config.footerEn?.socialLinks?.length
    ? config.footerEn.socialLinks.map((link): {
        name: string
        icon: typeof Linkedin
        href: string
        label: string
      } => ({
        name: link.name,
        icon: link.name === 'LinkedIn' ? Linkedin : link.name === 'Twitter' ? Twitter : Facebook,
        href: link.href,
        label: `Follow us on ${link.name}`,
      }))
    : [
        {
          name: 'LinkedIn',
          icon: Linkedin,
          href: 'https://linkedin.com/company/evalshare',
          label: 'Follow us on LinkedIn',
        },
        {
          name: 'Twitter',
          icon: Twitter,
          href: 'https://twitter.com/evalshare',
          label: 'Follow us on Twitter',
        },
        {
          name: 'Facebook',
          icon: Facebook,
          href: 'https://facebook.com/evalshare',
          label: 'Follow us on Facebook',
        },
      ];

  const footerConfig = config.footerEn;

  const footerColumns =
    footerConfig?.columns && footerConfig.columns.length > 0
      ? footerConfig.columns
      : ([
          {
            title: 'Product',
            links: [
              { name: 'ATS Check', href: '/en/ats-checker' },
              { name: 'Resume Editor', href: '/en/resume-editor' },
              { name: 'Job Tracker', href: '/en/job-tracker' },
              { name: 'Pricing', href: '/en/pricing' },
            ],
          },
          {
            title: 'Company',
            links: [
              { name: 'About', href: '/en/about' },
              { name: 'Contact', href: '/en/contact' },
              { name: 'Careers', href: '/en/careers' },
              { name: 'Partners', href: '/en/partners' },
            ],
          },
          {
            title: 'Legal',
            links: [
              { name: 'Refund Policy', href: '/en/refund-policy' },
              { name: 'Privacy', href: '/en/privacy' },
              { name: 'Terms', href: '/en/terms' },
              { name: 'Cookie Policy', href: '/en/cookies' },
              { name: 'Gift Card Payment', href: '/en/gift-card-payment' },
            ],
          },
        ] satisfies {
          title: string
          links: { name: string; href: string }[]
        }[]);

  const paymentBadges = [
    'Visa',
    'Mastercard',
    'American Express',
    'Bitcoin / USDT',
    'Amazon Gift Card',
    'Apple Gift Card',
  ];

  const securityBadges = ['SSL Secure', 'PCI DSS Compliant'];

  return (
    <footer className="bg-gray-950 text-white">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
        <div className="grid grid-cols-2 md:grid-cols-4 gap-8 mb-12">
          {/* Brand Column */}
          <div className="col-span-2 md:col-span-1">
            <Link to="/en" className="flex items-center gap-2 mb-4">
              <div className="w-8 h-8 rounded-lg bg-brand-orange flex items-center justify-center">
                <span className="text-lg font-bold text-white">E</span>
              </div>
              <span className="text-xl font-bold">EvalShare</span>
            </Link>
            <div className="mb-6">
              <p className="text-gray-400 text-sm mb-3">
                AI-powered resume optimization platform helping international professionals land jobs at top US companies. 
                Our ATS checker and resume editor have helped 3,000+ users increase their interview rates by 217%.
              </p>
              <p className="text-gray-500 text-xs">
                Founded in 2023 | Based in San Francisco | Serving job seekers in 25+ countries
              </p>
            </div>
            <div className="flex gap-3 mb-6">
              {socialLinks.map((social) => (
                <a
                  key={social.name}
                  href={social.href}
                  target="_blank"
                  rel="noopener noreferrer"
                  className="w-8 h-8 rounded-lg bg-gray-800 flex items-center justify-center text-sm font-semibold hover:bg-brand-orange transition-colors"
                  aria-label={social.label}
                >
                  <social.icon className="w-4 h-4" />
                </a>
              ))}
            </div>
            
            {/* Language Switch - 只在非首页显示 */}
            {!isHomePage && (
              <LanguageSwitcher className="text-white hover:bg-gray-800" />
            )}
          </div>

          {footerColumns.map((column) => (
            <div key={column.title}>
              <h4 className="font-semibold text-sm mb-4">{column.title}</h4>
              <ul className="space-y-3 text-sm text-gray-400">
                {column.links.map((link: { name: string; href: string }) => (
                  <li key={link.href}>
                    <Link to={link.href} className="hover:text-white transition-colors">
                      {link.name}
                    </Link>
                  </li>
                ))}
              </ul>
            </div>
          ))}
        </div>
      </div>

      {/* Bottom Bar with Payment & Security Badges */}
      <div className="border-t border-gray-800">
        <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-6">
          <div className="flex flex-col gap-4 md:flex-row md:items-center md:justify-between">
            <div className="flex flex-col gap-2">
              <p className="text-sm text-gray-500">
                © {new Date().getFullYear()} EvalShare. All rights reserved.
              </p>
            </div>
            <div className="flex flex-col items-start md:items-end gap-2">
              <div className="flex flex-wrap items-center gap-2">
                {(config.footer?.paymentBadges || paymentBadges).map((badge) => (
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
                {(config.footer?.securityBadges || securityBadges).map((badge) => (
                  <span key={badge}>{badge}</span>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>
    </footer>
  );
}
