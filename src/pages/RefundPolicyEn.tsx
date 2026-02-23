import { Link } from 'react-router-dom';
import { FileText, CreditCard, Clock, AlertCircle, CheckCircle2 } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { useSiteConfig } from '@/hooks/useSiteConfig';

export default function RefundPolicyEn() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Refund Policy | EvalShare Subscriptions & Purchases</title>
        <meta
          name="description"
          content="EvalShare refund and cancellation policy. Learn about refunds for subscriptions, one-time purchases, and gift card payments. Processing times and eligibility explained."
        />
        <meta
          name="keywords"
          content="EvalShare refund policy, subscription cancellation, refund eligibility, gift card refund, digital services refund policy"
        />
        <link rel="canonical" href="https://www.evalshare.com/en/refund-policy" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/refund-policy" />
        <meta property="og:title" content="Refund Policy | EvalShare" />
        <meta property="og:description" content="Learn about our refund and cancellation policies." />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Refund Policy | EvalShare" />
        <meta name="twitter:description" content="Refund and cancellation policy information." />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <FileText className="w-4 h-4" />
              <span>Refund & Cancellation Policy</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              Refund & Cancellation Policy
            </h1>
            <p className="text-sm text-gray-600">
              Last Updated: January 1, 2024
            </p>
            <p className="mt-4 text-sm text-gray-700 max-w-2xl mx-auto">
              We strive to provide a clear and predictable refund experience while ensuring fair use of our digital products. Technical issues such as system failures or duplicate charges will be prioritized for resolution and refund processing.
            </p>
          </div>
        </div>

        {/* Introduction */}
        <div className="py-12 border-b">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-6 text-gray-700 text-sm leading-relaxed">
            <p>
              This Refund & Cancellation Policy ("Policy") applies to all paid services purchased on the EvalShare platform, including but not limited to ATS assessments, AI resume optimization, templates, and reports.
            </p>
            <p>
              Since our services are instant digital services, once a diagnostic report, AI optimization result, or resume document is generated, the service is considered delivered. We do not offer unconditional refunds for "simple dissatisfaction" after service completion, but we will make every effort to resolve and process refunds for technical issues or duplicate charges.
            </p>
          </div>
        </div>

        {/* Policy Sections */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10">
            {/* Section 1 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-brand-orange" />
                1. Non-Refundable Items
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">1.1</span>
                  <span>Once an AI diagnostic report, score, or optimization suggestion has been generated, the order is not eligible for refund or partial refund.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">1.2</span>
                  <span>Once a resume, cover letter, or other document has been generated or exported, no refund will be issued for that order.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">1.3</span>
                  <span>Results caused by user operational errors (duplicate purchases, submitting wrong files, etc.) are generally not eligible for refund.</span>
                </li>
              </ul>
            </section>

            {/* Section 2 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-green-500" />
                2. Eligible Refund Scenarios
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">2.1</span>
                  <span>If no report or document is generated within 24 hours due to system failure after payment completion, you may request a full refund through our support channel.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">2.2</span>
                  <span>Abnormal orders caused by duplicate charges or obvious technical errors may be refunded after verification.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">2.3</span>
                  <span>All refund requests must be submitted through customer support with relevant payment proof.</span>
                </li>
              </ul>
            </section>

            {/* Section 3 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-orange" />
                3. Subscription Cancellation
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">3.1</span>
                  <span>You may cancel your subscription at any time. Cancellation will take effect at the end of the current billing cycle.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">3.2</span>
                  <span>Fees for billing cycles that have already occurred are non-refundable, unless otherwise required by law.</span>
                </li>
              </ul>
            </section>

            {/* Section 4 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">
                4. Disputes & Chargebacks
              </h2>
              <ul className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">4.1</span>
                  <span>If you have questions about an order, please contact us first through our contact page. We will investigate and provide a resolution.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">4.2</span>
                  <span>If you initiate a chargeback directly with your card issuer, we reserve the right to submit evidence (including service delivery records) to the card issuer.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium shrink-0">4.3</span>
                  <span>During dispute resolution, we may temporarily restrict certain account features to prevent further risk.</span>
                </li>
              </ul>
            </section>

            {/* Section 5 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Clock className="w-5 h-5 text-brand-orange" />
                5. Refund Process
              </h2>
              <div className="space-y-2 text-sm text-gray-700 leading-relaxed">
                <p>
                  If you meet the refund criteria outlined in this policy, please submit your request via email to{' '}
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-brand-orange hover:underline font-medium"
                  >
                    {supportEmail}
                  </a>{' '}
                  with your order number, payment screenshot, and description of the issue.
                </p>
                <p>
                  After verification, we will process the refund within 7-10 business days.
                </p>
              </div>
            </section>

            {/* Section 6 */}
            <section className="space-y-4">
              <h2 className="text-xl font-semibold text-gray-900">
                6. Contact Information
              </h2>
              <div className="flex flex-wrap items-center gap-4 text-sm text-gray-700">
                <div className="inline-flex items-center gap-2">
                  <CreditCard className="w-4 h-4 text-brand-orange" />
                  <span>Billing & Payment Questions:</span>
                  <a
                    href={`mailto:${supportEmail}`}
                    className="text-brand-orange hover:underline font-medium"
                  >
                    {supportEmail}
                  </a>
                </div>
                <div className="inline-flex items-center gap-2">
                  <Clock className="w-4 h-4 text-brand-orange" />
                  <span>Processing Time: 7-10 business days</span>
                </div>
              </div>
            </section>
          </div>
        </div>

        {/* CTA Section */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Still Have Questions?</h2>
            <p className="text-gray-600 mb-6">
              Our support team is here to help you with any questions about our refund policy.
            </p>
            <Link
              to="/en/contact"
              className="inline-flex items-center gap-2 bg-brand-orange hover:bg-brand-orange/90 text-white px-6 py-3 rounded-lg font-medium transition-all"
            >
              Contact Support
            </Link>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
