import { XCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { Link } from 'react-router-dom';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

export default function PaymentFailedEn() {
  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardContent className="pt-6 text-center">
              <XCircle className="w-16 h-16 text-red-500 mx-auto mb-4" />
              <h1 className="text-2xl font-bold mb-2">Payment Failed</h1>
              <p className="text-muted-foreground mb-6">
                Sorry, there was a problem during payment. Please try again or contact support.
              </p>

              <div className="space-y-2">
                <Button asChild className="w-full bg-brand-orange hover:bg-brand-orange/90">
                  <Link to="/en/pricing">
                    Choose Plan Again
                  </Link>
                </Button>
                <Button variant="outline" asChild className="w-full">
                  <Link to="/en/contact">
                    Contact Support
                  </Link>
                </Button>
              </div>
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
