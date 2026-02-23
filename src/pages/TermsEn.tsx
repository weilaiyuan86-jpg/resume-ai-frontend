import { FileText, CheckCircle, AlertTriangle, Scale, RefreshCw, XCircle } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { useSiteConfig } from '@/hooks/useSiteConfig';

const sections = [
  {
    icon: CheckCircle,
    title: 'Acceptance of Terms',
    content: `By accessing and using EvalShare ("the Service"), you agree to be bound by these Terms of Service ("Terms"). If you disagree with any part of these terms, you may not access or use the Service.

We reserve the right to modify these Terms at any time. Modified Terms will be effective immediately upon posting on this page. Your continued use of the Service following the posting of modified Terms constitutes your acceptance of the modified Terms.`,
  },
  {
    icon: FileText,
    title: 'Service Description',
    content: `EvalShare provides the following services:

1. Resume generation and editing tools
2. AI-powered resume optimization suggestions
3. ATS compatibility assessment
4. Cover letter generation
5. Interview preparation resources
6. Career development content

We reserve the right to modify, suspend, or discontinue any part of the Service at any time without prior notice.`,
  },
  {
    icon: Scale,
    title: 'User Responsibilities',
    content: `When using the Service, you agree to:

1. Provide accurate, complete, and current personal information
2. Maintain the confidentiality of your account password
3. Be responsible for all activities under your account
4. Not use the Service for any illegal or unauthorized purpose
5. Not interfere with or disrupt the normal operation of the Service
6. Not attempt to gain unauthorized access to any part of the Service

You are solely responsible for all content you create and upload.`,
  },
  {
    icon: AlertTriangle,
    title: 'Acceptable Use',
    content: `To protect the legitimate rights and interests of the Service and other users, you agree to comply with the following acceptable use rules:

1. Do not make bulk calls to the Service or bypass normal user interfaces through scripts, robots, crawlers, or any automated means.

2. Do not attempt to attack, stress test, or bypass our billing and risk control systems in any way.

3. Do not use personal subscriptions for commercial bulk services through account sharing, bulk generation, or resale.

4. If we discover abnormal call patterns (including but not limited to API calls exceeding normal personal use frequency), we have the right to take measures such as restricting access, suspending service, or terminating accounts.`,
  },
  {
    icon: Scale,
    title: 'Intellectual Property',
    content: `Regarding intellectual property, you should know:

1. All content, features, and designs of the Service are the property of EvalShare and are protected by copyright, trademark, and other intellectual property laws.

2. You retain intellectual property rights to the content you create. By using the Service, you grant us a non-exclusive, royalty-free license to use, modify, and display your content solely for providing and improving our Service.

3. You may not copy, modify, distribute, sell, or rent any part of the Service without our express written permission.

4. Our trademarks and trade dress may not be used for any non-EvalShare products or services.`,
  },
  {
    icon: RefreshCw,
    title: 'Subscriptions & Payments',
    content: `Regarding subscription services:

1. Certain services may require a paid subscription. Subscription fees, billing frequency, and what is included in each plan will be clearly stated at checkout.

2. Subscriptions will only renew automatically if clearly indicated on the pricing or checkout page. If auto-renewal applies, it will continue until you cancel.

3. You may cancel your subscription at any time through your account settings. Cancellation will take effect at the end of the current billing cycle, and you will continue to have access until that date.

4. Subscription fees that have already been charged are generally non-refundable, unless otherwise stated in our Refund Policy or required by applicable law.

5. We reserve the right to adjust pricing at any time, but will notify existing subscribers in advance.`,
  },
  {
    icon: XCircle,
    title: 'Disclaimer',
    content: `The Service is provided on an "as is" and "as available" basis:

1. We do not warrant that the Service will be uninterrupted, timely, secure, or error-free.

2. We do not warrant the accuracy or reliability of results obtained through the Service.

3. You understand and agree that you use the Service at your own risk.

4. To the maximum extent permitted by law, we are not liable for any direct, indirect, incidental, special, consequential, or punitive damages.

5. Our total liability shall not exceed the amount you paid for the Service in the past 12 months.`,
  },
];

export default function TermsEn() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Terms of Service | EvalShare Legal Agreement</title>
        <meta name="description" content="EvalShare Terms of Service. Read our legal agreement covering user responsibilities, subscription terms, intellectual property, and service usage rules." />
        <meta name="keywords" content="terms of service, legal agreement, user responsibilities, subscription terms, EvalShare terms" />
        <link rel="canonical" href="https://www.evalshare.com/en/terms" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/terms" />
        <meta property="og:title" content="Terms of Service | EvalShare" />
        <meta property="og:description" content="Legal agreement for using EvalShare services." />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Terms of Service | EvalShare" />
        <meta name="twitter:description" content="Legal agreement and terms of use." />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <FileText className="w-4 h-4" />
              <span>Terms of Service</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              Terms of Service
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
              Welcome to EvalShare! These Terms of Service ("Terms") constitute a legal agreement between you and EvalShare Inc. ("we", "our", or "the Company").
            </p>
            <p className="text-gray-600 leading-relaxed">
              Please read these Terms carefully. By accessing or using our Service, you acknowledge that you have read, understood, and agree to be bound by these Terms.
            </p>
          </div>
        </div>

        {/* Terms Sections */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-12">
            {sections.map((section, index) => (
              <div key={index} className="scroll-mt-24" id={`section-${index}`}>
                <div className="flex items-center gap-3 mb-4">
                  <div className="w-10 h-10 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                    <section.icon className="w-5 h-5 text-brand-orange" />
                  </div>
                  <h2 className="text-2xl font-bold text-gray-900">{section.title}</h2>
                </div>
                <div className="prose prose-gray max-w-none">
                  {section.content.split('\n\n').map((paragraph, pIndex) => (
                    <div key={pIndex} className="mb-4">
                      {paragraph.startsWith('1.') || paragraph.startsWith('2.') || paragraph.startsWith('3.') || paragraph.startsWith('4.') || paragraph.startsWith('5.') || paragraph.startsWith('6.') ? (
                        <ul className="space-y-2">
                          {paragraph.split('\n').map((item, iIndex) => (
                            <li key={iIndex} className="flex items-start gap-2 text-gray-600">
                              <span className="text-brand-orange font-medium">{item.split('.')[0]}.</span>
                              <span>{item.substring(item.indexOf('.') + 1).trim()}</span>
                            </li>
                          ))}
                        </ul>
                      ) : (
                        <p className="text-gray-600 leading-relaxed">{paragraph}</p>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Contact Section */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Contact Us</h2>
            <p className="text-gray-600 mb-6">
              If you have any questions about these Terms of Service, please contact us.
            </p>
            <a
              href={`mailto:${supportEmail}`}
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white px-6 py-3 rounded-xl font-medium transition-colors"
            >
              {supportEmail}
            </a>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
