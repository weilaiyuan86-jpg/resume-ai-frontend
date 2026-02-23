import { Cookie, Settings, Shield, Eye, RefreshCw } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';

const cookieTypes = [
  {
    name: 'Necessary Cookies',
    description: 'These cookies are essential for the website to function properly and cannot be switched off in our systems.',
    examples: ['Session Cookies', 'Security Cookies', 'Load Balancing Cookies'],
    required: true,
  },
  {
    name: 'Functional Cookies',
    description: 'These cookies enable the website to provide enhanced functionality and personalization.',
    examples: ['Language Preferences', 'Theme Settings', 'User Preferences'],
    required: false,
  },
  {
    name: 'Analytics Cookies',
    description: 'These cookies help us understand how visitors interact with the website, discover errors, and improve services.',
    examples: ['Google Analytics', 'Mixpanel', 'Hotjar'],
    required: false,
  },
  {
    name: 'Advertising Cookies',
    description: 'These cookies are used to deliver advertising relevant to you and measure advertising campaign effectiveness.',
    examples: ['Facebook Pixel', 'Google Ads', 'LinkedIn Insight'],
    required: false,
  },
];

export default function CookiesEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Cookie Policy | How EvalShare Uses Cookies</title>
        <meta name="description" content="Learn about how EvalShare uses cookies and similar technologies. We use necessary, functional, analytics, and advertising cookies to improve your browsing experience." />
        <meta name="keywords" content="cookie policy, EvalShare cookies, website cookies, cookie types, privacy policy" />
        <link rel="canonical" href="https://www.evalshare.com/en/cookies" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/cookies" />
        <meta property="og:title" content="Cookie Policy | EvalShare" />
        <meta property="og:description" content="Learn about how we use cookies to improve your experience." />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Cookie Policy | EvalShare" />
        <meta name="twitter:description" content="How we use cookies and similar technologies." />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Cookie className="w-4 h-4" />
              <span>Cookie Policy</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Cookie Policy
            </h1>
            <p className="text-lg text-gray-600">
              Last Updated: January 1, 2024
            </p>
          </div>
        </div>

        {/* Introduction */}
        <div className="py-12 border-b">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <p className="text-gray-600 leading-relaxed mb-6">
              This Cookie Policy explains how EvalShare ("we", "our", or "the Company") uses cookies and similar technologies to recognize you when you visit our website and how we use this information.
            </p>
            <p className="text-gray-600 leading-relaxed">
              By using our service, you consent to our use of cookies as described in this policy. You can manage your cookie preferences at any time through your browser settings.
            </p>
          </div>
        </div>

        {/* What are Cookies */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Cookie className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">What are Cookies?</h2>
            </div>
            <p className="text-gray-600 leading-relaxed mb-4">
              Cookies are small text files that are stored on your computer or mobile device when you visit a website. They are widely used to make websites work or function more efficiently, as well as to provide information to website owner.
            </p>
            <p className="text-gray-600 leading-relaxed">
              Cookies can store various information, including your preferences, login status, shopping cart contents, etc. They do not harm your device and do not contain viruses.
            </p>
          </div>
        </div>

        {/* Cookie Types */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-8">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Settings className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Types of Cookies We Use</h2>
            </div>

            <div className="space-y-6">
              {cookieTypes.map((type, index) => (
                <div key={index} className="bg-white rounded-xl p-6 shadow-sm border">
                  <div className="flex items-start justify-between mb-4">
                    <div>
                      <h3 className="font-semibold text-gray-900">{type.name}</h3>
                      <p className="text-sm text-gray-500 mt-1">{type.description}</p>
                    </div>
                    {type.required ? (
                      <span className="px-3 py-1 bg-gray-100 text-gray-600 rounded-full text-xs font-medium">
                        Required
                      </span>
                    ) : (
                      <label className="relative inline-flex items-center cursor-pointer">
                        <input type="checkbox" className="sr-only peer" defaultChecked />
                        <div className="w-11 h-6 bg-gray-200 peer-focus:outline-none rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-brand-orange"></div>
                      </label>
                    )}
                  </div>
                  <div className="flex flex-wrap gap-2">
                    {type.examples.map((example, eIndex) => (
                      <span key={eIndex} className="px-2 py-1 bg-gray-100 text-gray-600 rounded text-xs">
                        {example}
                      </span>
                    ))}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Managing Cookies */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <Shield className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">How to Manage Cookies</h2>
            </div>
            <p className="text-gray-600 leading-relaxed mb-4">
              Most web browsers allow you to control cookies through their settings. Here are cookie management guides for some common browsers:
            </p>
            <ul className="space-y-3 mb-6">
              {[
                { name: 'Google Chrome', url: 'https://support.google.com/chrome/answer/95647' },
                { name: 'Mozilla Firefox', url: 'https://support.mozilla.org/kb/cookies-information-websites-store-on-your-computer' },
                { name: 'Safari', url: 'https://support.apple.com/guide/safari/manage-cookies-and-website-data-sfri11471' },
                { name: 'Microsoft Edge', url: 'https://support.microsoft.com/microsoft-edge/delete-cookies-in-microsoft-edge-63947406-40ac-c3b8-57b9-2a946a29ae09' },
              ].map((browser, index) => (
                <li key={index}>
                  <a
                    href={browser.url}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-brand-orange hover:text-brand-orange/90 flex items-center gap-2"
                  >
                    <Eye className="w-4 h-4" />
                    {browser.name}
                  </a>
                </li>
              ))}
            </ul>
            <p className="text-gray-600 leading-relaxed">
              Please note that blocking certain cookies may impact your user experience and the services we can offer.
            </p>
          </div>
        </div>

        {/* Updates */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="flex items-center gap-3 mb-6">
              <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                <RefreshCw className="w-5 h-5 text-brand-orange" />
              </div>
              <h2 className="text-2xl font-bold text-gray-900">Updates to This Policy</h2>
            </div>
            <p className="text-gray-600 leading-relaxed">
              We may update this Cookie Policy from time to time. We will notify you of any changes by posting the new policy on this page and updating the "Last Updated" date.
            </p>
          </div>
        </div>

        {/* Contact Section */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-600 mb-6">
              If you have questions about our use of cookies, please contact us.
            </p>
            <a
              href="mailto:privacy@evalshare.com"
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              privacy@evalshare.com
            </a>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
