/**
 * 新工作专业礼物推荐页面
 * Professional Gifts for New Job Recommendations Page
 * 
 * SEO 优化关键词：professional gifts for new job, new job gift ideas,
 * congratulations on new job gifts, career change gifts, first day at work gifts
 */

import { useEffect } from 'react';
import { Helmet } from 'react-helmet-async';
import { 
  Gift, 
  Briefcase, 
  Coffee, 
  BookOpen, 
  PenTool,
  Star,
  ArrowRight,
  Heart,
  Users,
  Clock
} from 'lucide-react';
import { AmazonAffiliateDisclosure, AmazonAffiliateBanner } from '@/components/AmazonAffiliateDisclosure';
import { AmazonProductGrid } from '@/components/AmazonProductGrid';
import type { AmazonProduct } from '@/components/AmazonProductCard';
import FooterEn from '@/components/FooterEn';
import NavigationEn from '@/components/NavigationEn';

// 模拟的亚马逊商品数据 - 新工作礼物推荐
const giftProducts: AmazonProduct[] = [
  {
    asin: 'B08N5WRWNW',
    title: 'Rocketbook Smart Reusable Notebook - Dot-Grid Eco-Friendly Notebook with 1 Pilot Frixion Pen & 1 Microfiber Cloth Included - Infinity Black Cover, Letter Size (8.5" x 11")',
    image: 'https://m.media-amazon.com/images/I/71Ar+5QRslL._AC_SL1500_.jpg',
    price: 29.99,
    originalPrice: 40.00,
    currency: '$',
    rating: 4.6,
    reviewCount: 45234,
    isPrime: true,
    badge: 'Best Seller',
    category: 'Office Essentials',
    features: [
      'Reusable - write, scan, erase, repeat',
      'Cloud sync to Google Drive, Dropbox, Evernote',
      '48 pages with 7 page styles',
      'Premium vegan leather cover',
      'Includes Pilot Frixion pen and microfiber cloth',
    ],
    description: 'The perfect gift for the organized professional. Take notes, scan to the cloud, then wipe clean and reuse forever.',
    affiliateUrl: 'https://www.amazon.com/dp/B08N5WRWNW?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B08HW4Q5M9',
    title: 'Ember Temperature Control Smart Mug 2, 10 Oz, App-Controlled Heated Coffee Mug with 80 Min Battery Life and Improved Design, Black',
    image: 'https://m.media-amazon.com/images/I/71CZfK5P33L._AC_SL1500_.jpg',
    price: 99.95,
    originalPrice: 129.95,
    currency: '$',
    rating: 4.4,
    reviewCount: 12834,
    isPrime: true,
    badge: 'Premium Gift',
    category: 'Desk Accessories',
    features: [
      'Keeps coffee at perfect temperature (120°F - 145°F)',
      '80-minute battery life',
      'Smart LED indicator',
      'Auto sleep mode',
      'App-controlled temperature settings',
    ],
    description: 'The ultimate luxury for coffee lovers. Never drink cold coffee again with this temperature-controlled smart mug.',
    affiliateUrl: 'https://www.amazon.com/dp/B08HW4Q5M9?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B00VWVZ0V0',
    title: 'Parker Urban Premium Ballpoint Pen, Medium Point with Blue Ink Refill, Matte Black with Chrome Trims (1975437)',
    image: 'https://m.media-amazon.com/images/I/71QVo0Q9qJL._AC_SL1500_.jpg',
    price: 24.99,
    originalPrice: 45.00,
    currency: '$',
    rating: 4.5,
    reviewCount: 8234,
    isPrime: true,
    badge: 'Classic Choice',
    category: 'Writing Instruments',
    features: [
      'Premium matte black finish',
      'Chrome trims for elegant look',
      'Medium point with smooth writing',
      'Refillable with Parker refills',
      'Perfect for professional signatures',
    ],
    description: 'A timeless classic that makes a statement. Every professional deserves a quality pen for important moments.',
    affiliateUrl: 'https://www.amazon.com/dp/B00VWVZ0V0?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B07GBZ4Q68',
    title: 'Bellroy Classic Backpack Premium Edition (18L, Black) - Durable Water-Resistant Woven Fabric, Padded Laptop Sleeve for up to 16" Laptop, Internal Organization Pockets',
    image: 'https://m.media-amazon.com/images/I/91J8+rXzP-L._AC_SL1500_.jpg',
    price: 149.00,
    originalPrice: 189.00,
    currency: '$',
    rating: 4.7,
    reviewCount: 2345,
    isPrime: true,
    badge: 'Editor\'s Pick',
    category: 'Bags & Luggage',
    features: [
      'Premium water-resistant woven fabric',
      'Padded 16" laptop compartment',
      'Multiple internal organization pockets',
      'Quick-access front pocket',
      'Comfortable padded straps',
    ],
    description: 'The perfect commuter backpack. Professional design meets practical organization for the daily grind.',
    affiliateUrl: 'https://www.amazon.com/dp/B07GBZ4Q68?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B08F7PTF53',
    title: 'Atomic Habits: An Easy & Proven Way to Build Good Habits & Break Bad Ones by James Clear',
    image: 'https://m.media-amazon.com/images/I/81wgcld4wxL._SL1500_.jpg',
    price: 13.79,
    originalPrice: 27.00,
    currency: '$',
    rating: 4.8,
    reviewCount: 124567,
    isPrime: true,
    badge: 'Bestseller',
    category: 'Books',
    features: [
      'Over 1 million copies sold',
      'Practical strategies for habit formation',
      'Backed by scientific research',
      'Includes actionable templates',
      'Perfect for career development',
    ],
    description: 'The ultimate career development book. Help them build habits that lead to success in their new role.',
    affiliateUrl: 'https://www.amazon.com/dp/B08F7PTF53?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B07D43ZSSY',
    title: 'Anker PowerCore 26800 Portable Charger, 26800mAh External Battery with Dual Input Port and Double-Speed Recharging, 3 USB Ports for iPhone, iPad, Samsung, Nexus and More',
    image: 'https://m.media-amazon.com/images/I/71G7mhDnV5L._AC_SL1500_.jpg',
    price: 49.99,
    originalPrice: 79.99,
    currency: '$',
    rating: 4.6,
    reviewCount: 45678,
    isPrime: true,
    category: 'Tech Accessories',
    features: [
      'Massive 26800mAh capacity',
      'Triple-device charging',
      'Dual-speed recharging',
      'Travel-friendly design',
      '18-month warranty',
    ],
    description: 'Keep them powered through long workdays and business trips. A practical gift every professional needs.',
    affiliateUrl: 'https://www.amazon.com/dp/B07D43ZSSY?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B076MX7R7R',
    title: 'Hydro Flask Wide Mouth Bottle with Flex Cap - Insulated Water Bottle, Stainless Steel Construction, 32 oz, Black',
    image: 'https://m.media-amazon.com/images/I/61J5ZbKCmyL._AC_SL1500_.jpg',
    price: 39.95,
    originalPrice: 49.95,
    currency: '$',
    rating: 4.8,
    reviewCount: 34567,
    isPrime: true,
    badge: 'Most Gifted',
    category: 'Lifestyle',
    features: [
      'TempShield insulation keeps drinks cold 24h, hot 12h',
      '18/8 pro-grade stainless steel',
      'BPA-free and phthalate-free',
      'Flex Cap is leakproof when closed',
      'Lifetime warranty',
    ],
    description: 'A thoughtful gift for staying hydrated at the new workplace. Premium quality that lasts for years.',
    affiliateUrl: 'https://www.amazon.com/dp/B076MX7R7R?tag=evalshare-20',
    availability: 'in_stock',
  },
  {
    asin: 'B08D7X4NQZ',
    title: 'Tile Mate (2022) 1-Pack, Black. Bluetooth Tracker, Keys Finder and Item Locator; Up to 250 ft. Range. Up to 3 Year Battery. Water-Resistant. Phone Finder. iOS and Android Compatible.',
    image: 'https://m.media-amazon.com/images/I/71pGjUwrUlL._AC_SL1500_.jpg',
    price: 19.99,
    originalPrice: 24.99,
    currency: '$',
    rating: 4.5,
    reviewCount: 23456,
    isPrime: true,
    category: 'Tech Gadgets',
    features: [
      '250 ft Bluetooth range',
      '3-year non-replaceable battery',
      'Water-resistant (IP67 rated)',
      'Works with Alexa and Google Assistant',
      'Community find feature',
    ],
    description: 'Never lose keys or a work bag again. A practical gift that saves time and reduces stress.',
    affiliateUrl: 'https://www.amazon.com/dp/B08D7X4NQZ?tag=evalshare-20',
    availability: 'in_stock',
  },
];

// 礼物分类
const giftCategories = [
  {
    icon: Briefcase,
    title: 'Office Essentials',
    description: 'Practical items for their new workspace',
  },
  {
    icon: Coffee,
    title: 'Daily Comforts',
    description: 'Make their workday more enjoyable',
  },
  {
    icon: BookOpen,
    title: 'Career Growth',
    description: 'Books and tools for professional development',
  },
  {
    icon: PenTool,
    title: 'Professional Style',
    description: 'Elevate their professional appearance',
  },
];

// 送礼指南
const giftGuideSections = [
  {
    icon: Users,
    title: 'For Coworkers',
    content: 'A nice pen, quality notebook, or desk accessory shows appreciation without being overly personal. Stick to items that enhance productivity.',
  },
  {
    icon: Heart,
    title: 'For Friends & Family',
    content: 'Consider their personality and needs. The Ember Mug for coffee lovers, a premium backpack for commuters, or career books for the ambitious.',
  },
  {
    icon: Clock,
    title: 'For First Day',
    content: 'Practical items that help them settle in - a water bottle, portable charger, or bag. Things they\'ll actually use from day one.',
  },
  {
    icon: Gift,
    title: 'Budget-Friendly',
    content: 'Great gifts don\'t have to be expensive. Books, notebooks, and tech accessories under $50 can make a big impact.',
  },
];

export default function AmazonJobGifts() {
  useEffect(() => {
    window.scrollTo(0, 0);
  }, []);

  const structuredData = {
    '@context': 'https://schema.org',
    '@type': 'Article',
    headline: 'Professional Gifts for New Job: 25 Thoughtful Ideas for 2026',
    description: 'Discover the best professional gifts for new job celebrations. From office essentials to career development books, find the perfect present.',
    author: {
      '@type': 'Organization',
      name: 'EvalShare',
    },
    datePublished: '2026-01-15',
    dateModified: '2026-02-23',
    mainEntityOfPage: {
      '@type': 'WebPage',
      '@id': 'https://evalshare.com/amazon/professional-gifts-new-job',
    },
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Helmet>
        <title>Professional Gifts for New Job: 25 Best Ideas 2026 | EvalShare</title>
        <meta name="description" content="Find the perfect professional gift for new job celebrations. From Rocketbook smart notebooks to Ember mugs, discover thoughtful presents that make a lasting impression." />
        <meta name="keywords" content="professional gifts for new job, new job gift ideas, congratulations on new job gifts, career change gifts, first day at work gifts, office gift ideas, professional development gifts" />
        <link rel="canonical" href="https://evalshare.com/amazon/professional-gifts-new-job" />
        
        {/* Open Graph */}
        <meta property="og:title" content="Professional Gifts for New Job: 25 Best Ideas 2026" />
        <meta property="og:description" content="Find the perfect gift for new job celebrations. Thoughtful presents that make a lasting impression." />
        <meta property="og:type" content="article" />
        <meta property="og:url" content="https://evalshare.com/amazon/professional-gifts-new-job" />
        <meta property="og:image" content="https://evalshare.com/og-gifts-guide.jpg" />
        
        {/* Twitter Card */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Professional Gifts for New Job" />
        <meta name="twitter:description" content="25 thoughtful gift ideas for new job celebrations" />
        
        <script type="application/ld+json">
          {JSON.stringify(structuredData)}
        </script>
      </Helmet>

      {/* 联盟披露横幅 */}
      <AmazonAffiliateBanner />

      <NavigationEn />

      <main className="pt-20">
        {/* Hero Section */}
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white py-16 md:py-24">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center max-w-4xl mx-auto">
              <div className="inline-flex items-center gap-2 bg-white/10 backdrop-blur-sm rounded-full px-4 py-2 mb-6">
                <Gift className="w-4 h-4" />
                <span className="text-sm font-medium">2026 Gift Guide</span>
              </div>
              
              <h1 className="text-4xl md:text-5xl lg:text-6xl font-bold leading-tight mb-6">
                Professional Gifts for <span className="text-yellow-300">New Job</span>
              </h1>
              
              <p className="text-xl text-emerald-100 mb-8 max-w-2xl mx-auto">
                Thoughtful gift ideas that make their career milestone memorable. 
                From practical office essentials to career development tools.
              </p>

              <div className="flex flex-wrap justify-center gap-4 text-sm text-emerald-100">
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                  Curated Selection
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                  All Budgets Covered
                </span>
                <span className="flex items-center gap-1">
                  <Star className="w-4 h-4 fill-yellow-300 text-yellow-300" />
                  Updated Feb 2026
                </span>
              </div>
            </div>
          </div>
        </section>

        {/* 联盟披露 */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AmazonAffiliateDisclosure variant="banner" showChinese />
        </section>

        {/* Categories */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {giftCategories.map((cat, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 text-center shadow-sm border border-gray-200 hover:shadow-md transition-shadow">
                <div className="w-12 h-12 bg-emerald-100 rounded-full flex items-center justify-center mx-auto mb-3">
                  <cat.icon className="w-6 h-6 text-emerald-600" />
                </div>
                <h3 className="font-semibold text-gray-900">{cat.title}</h3>
                <p className="text-xs text-gray-500 mt-1">{cat.description}</p>
              </div>
            ))}
          </div>
        </section>

        {/* Featured Gift */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 pb-12">
          <div className="bg-white rounded-2xl shadow-lg border border-gray-200 overflow-hidden">
            <div className="bg-gradient-to-r from-purple-500 to-pink-600 text-white p-6">
              <div className="flex items-center gap-3">
                <Gift className="w-8 h-8" />
                <div>
                  <h2 className="text-xl font-bold">Most Gifted Item</h2>
                  <p className="text-purple-100">A favorite for new job celebrations</p>
                </div>
              </div>
            </div>
            <div className="p-6 md:p-8">
              <div className="flex flex-col md:flex-row gap-6">
                <div className="md:w-1/3">
                  {giftProducts[0] && (
                    <img
                      src={giftProducts[0].image}
                      alt={giftProducts[0].title}
                      className="w-full rounded-lg"
                    />
                  )}
                </div>
                <div className="md:w-2/3">
                  {giftProducts[0] && (
                    <>
                      <h3 className="text-2xl font-bold text-gray-900 mb-2">
                        {giftProducts[0].title.split(' - ')[0]}
                      </h3>
                      <p className="text-gray-600 mb-4">{giftProducts[0].description}</p>
                      <ul className="space-y-2 mb-6">
                        {(giftProducts[0].features || []).slice(0, 3).map((feature, idx) => (
                          <li key={idx} className="flex items-start gap-2 text-sm text-gray-700">
                            <Briefcase className="w-4 h-4 text-emerald-500 flex-shrink-0 mt-0.5" />
                            {feature}
                          </li>
                        ))}
                      </ul>
                    </>
                  )}
                  <div className="flex flex-col sm:flex-row items-start sm:items-center gap-4">
                    <div>
                      <span className="text-3xl font-bold text-[#B12704]">
                        ${giftProducts[0].price}
                      </span>
                      {giftProducts[0].originalPrice && (
                        <span className="ml-2 text-gray-500 line-through">
                          ${giftProducts[0].originalPrice}
                        </span>
                      )}
                    </div>
                    <a
                      href={giftProducts[0].affiliateUrl}
                      target="_blank"
                      rel="noopener noreferrer sponsored"
                      className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#E88A00] text-white font-bold py-3 px-6 rounded-lg transition-colors"
                    >
                      View on Amazon
                      <ArrowRight className="w-4 h-4" />
                    </a>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        {/* Product Grid */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-12">
          <div className="text-center mb-12">
            <h2 className="text-3xl font-bold text-gray-900 mb-4">
              Top Professional Gifts for New Job
            </h2>
            <p className="text-gray-600 max-w-2xl mx-auto">
              We\'ve curated the best gifts that combine practicality with thoughtfulness. 
              Each item has been selected to help them succeed in their new role.
            </p>
          </div>

          <AmazonProductGrid
            products={giftProducts}
            columns={4}
            cardVariant="standard"
            showDisclosure={false}
            featuredIndex={3}
          />
        </section>

        {/* Gift Guide */}
        <section className="bg-white py-16">
          <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="text-center mb-12">
              <h2 className="text-3xl font-bold text-gray-900 mb-4">
                How to Choose the Perfect New Job Gift
              </h2>
              <p className="text-gray-600 max-w-2xl mx-auto">
                Not sure what to get? Here\'s our guide to picking a gift that\'s both thoughtful and practical.
              </p>
            </div>

            <div className="grid md:grid-cols-2 gap-8">
              {giftGuideSections.map((section, idx) => (
                <div key={idx} className="flex gap-4 p-6 bg-gray-50 rounded-xl">
                  <div className="flex-shrink-0 w-12 h-12 bg-emerald-100 rounded-lg flex items-center justify-center">
                    <section.icon className="w-6 h-6 text-emerald-600" />
                  </div>
                  <div>
                    <h3 className="text-lg font-bold text-gray-900 mb-2">{section.title}</h3>
                    <p className="text-gray-600 text-sm leading-relaxed">{section.content}</p>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </section>

        {/* Gift Ideas by Price */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Gift Ideas by Budget
          </h2>
          
          <div className="grid md:grid-cols-3 gap-6">
            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-center mb-4">
                <span className="text-3xl font-bold text-emerald-600">Under $25</span>
              </div>
              <ul className="space-y-3">
                {[
                  'Quality notebook or planner',
                  'Premium pen',
                  'Motivational book',
                  'Desk accessories',
                  'Coffee mug',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                    <Gift className="w-4 h-4 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-center mb-4">
                <span className="text-3xl font-bold text-emerald-600">$25 - $75</span>
              </div>
              <ul className="space-y-3">
                {[
                  'Smart notebook (Rocketbook)',
                  'Quality water bottle',
                  'Bluetooth tracker (Tile)',
                  'Portable charger',
                  'Desk organizer set',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                    <Gift className="w-4 h-4 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>

            <div className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
              <div className="text-center mb-4">
                <span className="text-3xl font-bold text-emerald-600">$75+</span>
              </div>
              <ul className="space-y-3">
                {[
                  'Temperature control mug (Ember)',
                  'Premium backpack',
                  'Noise-canceling earbuds',
                  'Professional briefcase',
                  'Online course subscription',
                ].map((item, idx) => (
                  <li key={idx} className="flex items-center gap-2 text-sm text-gray-600">
                    <Gift className="w-4 h-4 text-emerald-500" />
                    {item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </section>

        {/* FAQ Section */}
        <section className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 py-16">
          <h2 className="text-3xl font-bold text-gray-900 mb-8 text-center">
            Gift Giving FAQ
          </h2>
          
          <div className="space-y-6">
            {[
              {
                q: 'What\'s an appropriate gift for a coworker\'s new job?',
                a: 'For coworkers, keep it professional and practical. A quality notebook, nice pen, desk accessory, or book related to their field are all safe choices. Aim for $20-50 to show appreciation without being too personal.',
              },
              {
                q: 'Should I give a gift on their last day or first day?',
                a: 'Both work! A gift on their last day shows appreciation for their time with the team. A gift for their first day at the new job is encouraging and practical. Consider what fits the relationship and situation best.',
              },
              {
                q: 'What if I don\'t know what they need for their new role?',
                a: 'Universal professional gifts work great: quality notebooks, water bottles, portable chargers, or career development books. These are useful in any role and show thoughtfulness.',
              },
              {
                q: 'Is money or a gift card appropriate?',
                a: 'Gift cards are generally acceptable, especially to office supply stores, coffee shops, or Amazon. Cash is less common in professional settings but may be appropriate in close team relationships.',
              },
              {
                q: 'What should I write in a new job card?',
                a: 'Keep it positive and encouraging. Mention something specific you enjoyed working with them on, wish them success in their new role, and offer to stay in touch. Simple and sincere is best.',
              },
            ].map((faq, idx) => (
              <div key={idx} className="bg-white rounded-xl p-6 shadow-sm border border-gray-200">
                <h3 className="text-lg font-semibold text-gray-900 mb-2">{faq.q}</h3>
                <p className="text-gray-600 leading-relaxed">{faq.a}</p>
              </div>
            ))}
          </div>
        </section>

        {/* CTA Section */}
        <section className="bg-gradient-to-br from-emerald-600 to-teal-700 text-white py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <h2 className="text-3xl font-bold mb-4">Find the Perfect Gift Today</h2>
            <p className="text-emerald-100 mb-8 max-w-2xl mx-auto">
              Make their career milestone memorable with a thoughtful, practical gift they\'ll actually use.
            </p>
            <a
              href={giftProducts[0].affiliateUrl}
              target="_blank"
              rel="noopener noreferrer sponsored"
              className="inline-flex items-center gap-2 bg-[#FF9900] hover:bg-[#E88A00] text-white font-bold py-4 px-8 rounded-lg text-lg transition-all hover:scale-105"
            >
              Shop Gifts on Amazon
              <ArrowRight className="w-5 h-5" />
            </a>
          </div>
        </section>

        {/* 底部联盟披露 */}
        <section className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
          <AmazonAffiliateDisclosure variant="footer" showChinese />
        </section>
      </main>

      <FooterEn />
    </div>
  );
}
