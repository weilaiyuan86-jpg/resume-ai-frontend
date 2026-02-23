import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link, useLocation } from 'react-router-dom';
import Navbar from '@/components/Navbar';
import Footer from '@/components/Footer';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

export default function PaymentFailed() {
  const location = useLocation();
  const isEnglish = location.pathname.startsWith('/en');

  return (
    <div className="min-h-screen bg-background">
      {isEnglish ? <NavigationEn /> : <Navbar />}
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">{isEnglish ? 'Payment Failed' : '支付失败'}</h1>
              <p className="text-muted-foreground mb-6">
                {isEnglish
                  ? 'Sorry, there was a problem during payment. Please try again or contact support.'
                  : '抱歉，支付过程中出现问题。请重试或联系客服。'}
              </p>

              <div className="space-y-2">
                <Button asChild className="w-full bg-brand-orange hover:bg-brand-orange/90">
                  <Link to={isEnglish ? '/en/pricing' : '/pricing'}>
                    {isEnglish ? 'Choose Plan Again' : '重新选择方案'}
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to={isEnglish ? '/en/contact' : '/contact'}>
                    {isEnglish ? 'Contact Support' : '联系客服'}
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      {isEnglish ? <FooterEn /> : <Footer />}
    </div>
  );
}
