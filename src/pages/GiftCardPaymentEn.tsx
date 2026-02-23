import { Gift, CreditCard, Timer, CheckCircle2, AlertCircle } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { useSiteConfig } from '@/hooks/useSiteConfig';

const pricingPlans = [
  {
    name: 'Starter',
    price: '$49',
    description: 'Perfect for trying out our service',
    features: [
      '1 Pro ATS Check',
      'Full Report Access',
      'Basic Optimization Tips',
    ],
  },
  {
    name: 'Professional',
    price: '$149',
    description: 'Most popular for active job seekers',
    popular: true,
    features: [
      '3 Pro ATS Checks',
      'Priority Support',
      'Resume Templates',
      'AI Optimization',
    ],
  },
  {
    name: 'Career Boost',
    price: '$299',
    description: 'For serious career changers',
    features: [
      'Unlimited Checks',
      '1-on-1 Consulting',
      'Career Roadmap',
      'Interview Prep',
    ],
  },
];

export default function GiftCardPaymentEn() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Gift Card Payment | Alternative Payment Method | EvalShare</title>
        <meta
          name="description"
          content="Pay for EvalShare services with gift cards. We accept Amazon, Apple, and Visa/Mastercard prepaid gift cards. Processing time 1-6 hours. No credit card required."
        />
        <meta
          name="keywords"
          content="gift card payment, alternative payment, Amazon gift card payment, Apple gift card, prepaid card payment, no credit card payment"
        />
        <link rel="canonical" href="https://www.evalshare.com/en/gift-card-payment" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/gift-card-payment" />
        <meta property="og:title" content="Gift Card Payment | EvalShare" />
        <meta property="og:description" content="Pay with Amazon, Apple, or prepaid gift cards. No credit card required." />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary" />
        <meta name="twitter:title" content="Gift Card Payment | EvalShare" />
        <meta name="twitter:description" content="Alternative payment method using gift cards." />
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero Section */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <Gift className="w-4 h-4" />
              <span>Gift Card Payment</span>
            </div>
            <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-4">
              How to Pay with Gift Cards
            </h1>
            <p className="text-sm text-gray-600">
              For users who don't have US credit cards yet
            </p>
          </div>
        </div>

        {/* Introduction */}
        <div className="py-12">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 space-y-10 text-sm text-gray-700 leading-relaxed">
            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <CheckCircle2 className="w-5 h-5 text-brand-orange" />
                1. Why We Accept Gift Cards
              </h2>
              <p>
                Many international students don't have personal credit or debit cards when they first start job hunting in the US. To ensure these students can also use our services smoothly, we accept payment through gift cards purchased through compliant channels.
              </p>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Gift className="w-5 h-5 text-brand-orange" />
                2. Accepted Gift Card Types
              </h2>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Amazon Gift Card</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Apple Gift Card / App Store & iTunes Gift Card</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Visa / Mastercard Prepaid Gift Cards</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Other international brand gift cards purchased through official channels (subject to specific campaign terms)</span>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <CreditCard className="w-5 h-5 text-brand-orange" />
                3. Payment Steps
              </h2>
              <ol className="list-decimal list-inside space-y-2">
                <li>Purchase any of the above gift cards through official channels and confirm the card has not been used.</li>
                <li>Select "Gift Card Payment" on our pricing or payment page.</li>
                <li>Submit the card number, face value, and screenshot or photo proof as prompted.</li>
                <li>After submission, please keep your email or messaging channel open to receive the recharge completion notification.</li>
              </ol>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <Timer className="w-5 h-5 text-brand-orange" />
                4. Face Value & Processing Time
              </h2>
              <div className="space-y-2">
                <p>
                  We currently accept common gift card face values (e.g., $25 / $50 / $100), which can be viewed on the payment page.
                </p>
                <p>
                  Processing and crediting typically takes 1-6 hours to allow us to complete security verification and fund settlement.
                </p>
              </div>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                <AlertCircle className="w-5 h-5 text-brand-orange" />
                5. Risk & Compliance Notice
              </h2>
              <ul className="space-y-2">
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Only gift cards purchased through legitimate channels and from legal sources are accepted.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>Once redeemed, gift cards are non-refundable and non-exchangeable.</span>
                </li>
                <li className="flex items-start gap-2">
                  <span className="text-brand-orange font-medium">•</span>
                  <span>If we suspect fraud, unauthorized charges, or money laundering risks, we reserve the right to refuse the transaction and report to payment institutions.</span>
                </li>
              </ul>
            </section>

            <section className="space-y-3">
              <h2 className="text-xl font-semibold text-gray-900 flex items-center gap-2">
                6. Contact Information
              </h2>
              <p className="flex flex-wrap items-center gap-2">
                <CreditCard className="w-4 h-4 text-brand-orange" />
                If you need to use gift card payment or encounter any issues, please email{' '}
                <a
                  href={`mailto:${supportEmail}`}
                  className="text-brand-orange hover:underline font-medium"
                >
                  {supportEmail}
                </a>{' '}
                with the gift card information. We will process it within 1-6 hours.
              </p>
              <p className="flex items-center gap-2 text-gray-600">
                <Timer className="w-4 h-4 text-brand-orange" />
                Processing Time: Typically 1-6 hours.
              </p>
            </section>
          </div>
        </div>

        {/* Pricing Plans */}
        <div className="py-12 bg-gray-50">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-center text-gray-900 mb-8">
              Available Plans
            </h2>
            <div className="grid md:grid-cols-3 gap-8">
              {pricingPlans.map((plan) => (
                <div
                  key={plan.name}
                  className={`bg-white rounded-2xl p-8 border ${
                    plan.popular ? 'border-brand-orange shadow-lg relative' : 'border-gray-200'
                  }`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white px-3 py-1 rounded-full text-sm font-medium">
                      Most Popular
                    </div>
                  )}
                  <h3 className="text-xl font-bold text-gray-900 mb-2">{plan.name}</h3>
                  <div className="text-4xl font-bold text-brand-orange mb-2">{plan.price}</div>
                  <p className="text-gray-600 text-sm mb-6">{plan.description}</p>
                  <ul className="space-y-3 mb-8">
                    {plan.features.map((feature, index) => (
                      <li key={index} className="flex items-center gap-2 text-sm text-gray-700">
                        <CheckCircle2 className="w-4 h-4 text-green-500 shrink-0" />
                        {feature}
                      </li>
                    ))}
                  </ul>
                  <Button
                    className={`w-full ${
                      plan.popular
                        ? 'bg-brand-orange hover:bg-brand-orange/90'
                        : 'bg-gray-100 hover:bg-gray-200 text-gray-900'
                    }`}
                  >
                    Get Started
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </div>
      </main>

      <FooterEn />
    </div>
  );
}
