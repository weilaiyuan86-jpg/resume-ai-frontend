import { useState } from 'react';
import { Link } from 'react-router-dom';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { toast } from 'sonner';
import { authApi } from '@/lib/api';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';

export default function ForgotPasswordEn() {
  const [email, setEmail] = useState('');
  const [isLoading, setIsLoading] = useState(false);
  const [isSent, setIsSent] = useState(false);
  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await authApi.forgotPassword({ email });
      setIsSent(true);
      toast.success('Reset link sent to your email');
    } catch {
      toast.error('Failed to send, please check your email address');
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-md mx-auto px-4">
          <Card>
            <CardHeader>
              <CardTitle>Forgot Password</CardTitle>
              <CardDescription>
                Enter your email address and we will send you a reset link
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isSent ? (
                <div className="text-center py-4">
                  <p className="text-green-600 mb-4">✓ Reset link sent</p>
                  <p className="text-sm text-muted-foreground">
                    Please check your email and click the link to reset your password
                  </p>
                  <Button asChild className="mt-4 bg-brand-orange hover:bg-brand-orange/90">
                    <Link to="/en/login">Back to Login</Link>
                  </Button>
                </div>
              ) : (
                <form onSubmit={handleSubmit} className="space-y-4">
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    required
                  />
                  <Button
                    type="submit"
                    className="w-full bg-brand-orange hover:bg-brand-orange/90"
                    disabled={isLoading}
                  >
                    {isLoading ? 'Sending...' : 'Send Reset Link'}
                  </Button>
                  <p className="text-center text-sm">
                    <Link to="/en/login" className="text-brand-orange hover:underline">
                      Back to Login
                    </Link>
                  </p>
                </form>
              )}
            </CardContent>
          </Card>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
