import { useState } from 'react';
import { Mail, MapPin, Send, MessageSquare, CheckCircle2 } from 'lucide-react';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { Helmet } from 'react-helmet-async';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Textarea } from '@/components/ui/textarea';
import { Label } from '@/components/ui/label';
import { useSiteConfig } from '@/hooks/useSiteConfig';

const contactMethods = [
  {
    icon: Mail,
    title: 'Email',
    value: 'support@evalshare.com',
    description: 'We typically respond within 24 hours',
  },
  {
    icon: MapPin,
    title: 'Office Location',
    value: 'San Francisco, CA',
    description: 'California, United States',
  },
];

const faqItems = [
  {
    question: 'How do I reset my password?',
    answer: 'You can click the "Forgot Password" link on the login page and follow the instructions in the email to reset your password.',
  },
  {
    question: 'What resume formats can I export?',
    answer: 'We support PDF, Word (.docx), and plain text format exports to meet different application requirements.',
  },
  {
    question: 'How do I cancel my subscription?',
    answer:
      'You can cancel your subscription at any time in the "Subscription Management" section of your account settings. Cancellation takes effect at the end of the current billing cycle, and you will keep access until that date. For refund eligibility, please refer to our Refund Policy.',
  },
];

export default function ContactEn() {
  const { config } = useSiteConfig();
  const supportEmail = config.supportEmail || 'support@evalshare.com';
  const supportAddress =
    config.supportAddressEn || config.supportAddress || 'San Francisco, CA';
  const [submitted, setSubmitted] = useState(false);
  const [formData, setFormData] = useState({
    name: '',
    email: '',
    subject: '',
    message: '',
  });

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // TODO: Implement actual form submission
    setSubmitted(true);
  };

  return (
    <div className="min-h-screen bg-white">
      <Helmet>
        <title>Contact EvalShare | Customer Support & Help Center</title>
        <meta
          name="description"
          content="Get help with your resume and job search. Contact EvalShare support via email, or browse our FAQ. We typically respond within 24 hours."
        />
        <meta
          name="keywords"
          content="contact EvalShare, resume help, customer support, job search help, ATS checker support"
        />
        <link rel="canonical" href="https://www.evalshare.com/en/contact" />
        
        {/* Open Graph */}
        <meta property="og:type" content="website" />
        <meta property="og:url" content="https://www.evalshare.com/en/contact" />
        <meta property="og:title" content="Contact EvalShare | Customer Support" />
        <meta property="og:description" content="Get help with your resume and job search. We typically respond within 24 hours." />
        <meta property="og:image" content="https://www.evalshare.com/og-image-contact-en.jpg" />
        <meta property="og:locale" content="en_US" />
        
        {/* Twitter */}
        <meta name="twitter:card" content="summary_large_image" />
        <meta name="twitter:title" content="Contact EvalShare | Customer Support" />
        <meta name="twitter:description" content="Get help with your resume. We respond within 24 hours." />
        
        {/* ContactPage Structured Data */}
        <script type="application/ld+json">
          {JSON.stringify({
            '@context': 'https://schema.org',
            '@type': 'ContactPage',
            name: 'Contact EvalShare',
            description: 'Contact EvalShare customer support for help with resumes and job search tools.',
            url: 'https://www.evalshare.com/en/contact',
            mainEntity: {
              '@type': 'Organization',
              name: 'EvalShare',
              email: 'support@evalshare.com',
              url: 'https://www.evalshare.com'
            }
          })}
        </script>
      </Helmet>

      <NavigationEn />

      <main className="pt-24 pb-16">
        {/* Hero */}
        <div className="bg-gradient-to-br from-amber-50 to-orange-50/60 py-16">
          <div className="max-w-4xl mx-auto px-4 sm:px-6 lg:px-8 text-center">
            <div className="inline-flex items-center gap-2 px-4 py-2 rounded-full bg-brand-orange/10 text-brand-orange text-sm font-medium mb-6">
              <MessageSquare className="w-4 h-4" />
              <span>Contact Us</span>
            </div>
            <h1 className="text-4xl md:text-5xl font-bold text-gray-900 mb-6">
              We're Here to Help
            </h1>
            <p className="text-lg text-gray-600 max-w-2xl mx-auto">
              Have questions or suggestions? Our team is ready to assist you. Choose the most convenient way to contact us.
            </p>
          </div>
        </div>

        {/* Contact Methods */}
        <div className="py-16">
          <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="grid md:grid-cols-2 gap-8">
              {contactMethods.map((method, index) => (
                <div
                  key={index}
                  className="bg-white rounded-xl p-6 shadow-sm border text-center hover:shadow-md transition-shadow"
                >
                  <div className="w-14 h-14 mx-auto mb-4 rounded-xl bg-brand-orange/10 flex items-center justify-center">
                    <method.icon className="w-7 h-7 text-brand-orange" />
                  </div>
                  <h3 className="font-semibold text-gray-900 mb-1">{method.title}</h3>
                  <p className="text-brand-orange font-medium mb-2">
                    {method.title === 'Email'
                      ? supportEmail
                      : method.title === 'Office Location'
                      ? supportAddress
                      : method.value}
                  </p>
                  <p className="text-sm text-gray-500">{method.description}</p>
                </div>
              ))}
            </div>
          </div>
        </div>

        {/* Contact Form */}
        <div className="py-16 bg-gray-50">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <div className="bg-white rounded-2xl p-8 shadow-sm">
              <h2 className="text-2xl font-bold text-gray-900 mb-6">Send Us a Message</h2>
              
              {submitted ? (
                <div className="text-center py-12">
                  <CheckCircle2 className="w-16 h-16 text-green-500 mx-auto mb-4" />
                  <h3 className="text-xl font-semibold text-gray-900 mb-2">Message Sent!</h3>
                  <p className="text-gray-600">Thank you for contacting us. We'll get back to you within 24 hours.</p>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-6">
                  <div className="grid md:grid-cols-2 gap-6">
                    <div className="space-y-2">
                      <Label htmlFor="name">Full Name</Label>
                      <Input
                        id="name"
                        value={formData.name}
                        onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                        placeholder="John Doe"
                        required
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="email">Email Address</Label>
                      <Input
                        id="email"
                        type="email"
                        value={formData.email}
                        onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                        placeholder="john@example.com"
                        required
                      />
                    </div>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="subject">Subject</Label>
                    <Input
                      id="subject"
                      value={formData.subject}
                      onChange={(e) => setFormData({ ...formData, subject: e.target.value })}
                      placeholder="How can we help?"
                      required
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="message">Message</Label>
                    <Textarea
                      id="message"
                      value={formData.message}
                      onChange={(e) => setFormData({ ...formData, message: e.target.value })}
                      placeholder="Tell us more about your inquiry..."
                      rows={6}
                      required
                    />
                  </div>
                  <Button type="submit" className="w-full bg-brand-orange hover:bg-brand-orange/90">
                    Send Message
                    <Send className="w-4 h-4 ml-2" />
                  </Button>
                </form>
              )}
            </div>
          </div>
        </div>

        {/* FAQ */}
        <div className="py-16">
          <div className="max-w-3xl mx-auto px-4 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-bold text-gray-900 mb-6 text-center">Frequently Asked Questions</h2>
            <div className="space-y-4">
              {faqItems.map((faq, index) => (
                <div key={index} className="bg-white rounded-xl p-6 border">
                  <h3 className="font-semibold text-gray-900 mb-2">{faq.question}</h3>
                  <p className="text-gray-600 text-sm">{faq.answer}</p>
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
