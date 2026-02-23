import { Shield, Lock, Eye, FileText, User, Globe } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';

const sections = [
  {
    icon: Eye,
    title: 'Information Collection',
    content: `The information we collect includes:

1. Account Information: When you register an account, we collect basic information such as your name, email address, and password.

2. Resume Content: The resume content you create and upload when using our resume editing service, including personal information, work experience, education background, skills, etc.

3. Usage Data: We automatically collect information about your use of our service, including access times, page views, feature usage, etc.

4. Device Information: We collect technical information about the device you use, including device type, operating system, browser type, etc.`,
  },
  {
    icon: Lock,
    title: 'Information Use',
    content: `We use your information for the following purposes:

1. Service Provision: Using your information to provide, maintain, and improve our resume generation and optimization services.

2. AI Optimization: Using your resume content to provide optimization suggestions and improvement plans through AI technology.

3. Personalized Experience: Providing personalized services and recommendations based on your usage habits and preferences.

4. Customer Support: Using your contact information to respond to your inquiries and provide technical support.

5. Service Improvement: Analyzing usage data to improve our products and services.`,
  },
  {
    icon: Shield,
    title: 'Information Protection & Compliance',
    content: `We take multiple security measures to protect your information:

1. Data Encryption: All sensitive data is encrypted using industry-standard encryption technology during transmission and storage.

2. Access Control: Only authorized personnel can access your personal information, following the principle of least privilege.

3. Security Audits: We conduct regular security audits and vulnerability scans to ensure system security.

4. Data Backup: We regularly backup data to prevent data loss.

5. Privacy Compliance: Our service is designed with reference to and strives to comply with international privacy protection standards such as GDPR and CCPA.

6. AI Training: Unless we obtain your explicit authorization, we will not use your personal resume content for any general AI model training, only for providing services to you.`,
  },
  {
    icon: User,
    title: 'Your Rights',
    content: `Under applicable privacy laws, you have the following rights:

1. Right to Access: You have the right to access your personal information held by us.

2. Right to Correction: You have the right to request correction of inaccurate or incomplete personal information.

3. Right to Deletion: You have the right to request deletion of your personal information (in certain circumstances).

4. Right to Restrict Processing: You have the right to restrict our processing of your personal information.

5. Right to Data Portability: You have the right to obtain your data in a structured, commonly used format.

6. Right to Object: You have the right to object to our processing of your personal information.`,
  },
  {
    icon: Globe,
    title: 'Cross-Border Data Transfer',
    content: `Our service may involve cross-border data transfer:

1. Server Location: Our servers are primarily located in the United States, but may use global CDN services.

2. Third-Party Services: We may use third-party service providers located in other countries.

3. Data Transfer Protection: All cross-border data transfers adopt appropriate protective measures.

4. Compliance Commitment: We commit to complying with all applicable data protection laws and regulations.`,
  },
  {
    icon: FileText,
    title: 'Cookie Policy',
    content: `We use cookies and similar technologies:

1. Necessary Cookies: Used for basic website functionality and security.

2. Functional Cookies: Used to remember your preferences and settings.

3. Analytics Cookies: Used to analyze website usage and improve services.

4. Advertising Cookies: Used to provide relevant advertising content (where applicable).

5. Cookie Control: You can control cookie usage through your browser settings.`,
  },
];

export default function PrivacyEn() {
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Privacy Policy | EvalShare Data Protection</title>
        <meta name="description" content="EvalShare Privacy Policy. Learn how we collect, use, and protect your personal information. GDPR and CCPA compliant data protection practices." />
        <meta name="keywords" content="privacy policy, data protection, GDPR compliance, CCPA, personal information security, EvalShare privacy" />
        <link rel="canonical" href="https://www.evalshare.com/en/privacy" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/privacy" />
        <meta property="og:title" content="Privacy Policy | EvalShare" />
        <meta property="og:description" content="How we collect, use, and protect your personal data." />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Privacy Policy | EvalShare" />
        <meta name="twitter:description" content="Data protection and privacy information." />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Shield className="w-4 h-4" />
              <span>Privacy Policy</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-4">
              Privacy Policy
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
              EvalShare ("we", "our", or "the Company") values your privacy protection highly. This privacy policy aims to explain how we collect, use, store, and protect your personal information.
            </p>
            <p className="text-gray-600 leading-relaxed">
              By using our service, you agree to the practices described in this privacy policy. If you disagree with any part of this policy, please stop using our service.
            </p>
          </div>
        </div>

        {/* Policy Sections */}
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
              If you have any questions or concerns about this privacy policy, please feel free to contact us.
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
