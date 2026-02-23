import { useState } from 'react';
import { Link, useNavigate, useLocation } from 'react-router-dom';
import {
  Eye,
  EyeOff,
  Mail,
  Lock,
  User,
  ArrowRight,
  Sparkles,
  CheckCircle,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Checkbox } from '@/components/ui/checkbox';
import NavigationEn from '@/components/NavigationEn';
import FooterEn from '@/components/FooterEn';
import { useSiteConfig } from '@/hooks/useSiteConfig';
import { useAuth } from '@/contexts/auth-core';
import { ApiError } from '@/lib/api';

export default function Register() {
  const [showPassword, setShowPassword] = useState(false);
  const [fullName, setFullName] = useState('');
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [agreeTerms, setAgreeTerms] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const navigate = useNavigate();
  const location = useLocation();
  const { config } = useSiteConfig();
  const authConfig = config.pages?.auth;
  const { register, isLoggedIn } = useAuth();
  const searchParams = new URLSearchParams(location.search);
  const redirect = searchParams.get('redirect');

  if (isLoggedIn) {
    const fallback = '/en/resume-editor';
    navigate(redirect || fallback, { replace: true });
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    const trimmedEmail = email.trim().toLowerCase();
    const plainPassword = password;
    const name = fullName.trim();
    if (!agreeTerms || !trimmedEmail || !plainPassword || !name) {
      setError('Please fill in all information and agree to the terms before submitting');
      return;
    }
    setError(null);
    setLoading(true);
    try {
      await register(trimmedEmail, plainPassword, name);
      if (redirect) {
        navigate(redirect, { replace: true });
        return;
      }
      const fallback = '/en/resume-editor';
      navigate(redirect || fallback, { replace: true });
    } catch (err) {
      if (err instanceof ApiError && err.statusCode === 409) {
        setError('This email is already registered. Please log in directly.');
      } else if (err instanceof ApiError) {
        setError(err.message || 'Registration failed. Please try again later.');
      } else {
        setError('Network error. Please try again later.');
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-background">
      <NavigationEn />
      <main className="pt-24 pb-16">
        <div className="max-w-6xl mx-auto px-4 sm:px-6 lg:px-8">
          <div className="grid lg:grid-cols-2 gap-12 items-center">
            {/* Left Side - Form */}
            <div className="bg-card rounded-2xl shadow-card p-8 lg:p-12">
              <div className="text-center mb-8">
                <div className="inline-flex items-center justify-center w-16 h-16 rounded-2xl bg-brand-orange/10 mb-4">
                  <Sparkles className="w-8 h-8 text-brand-orange" />
                </div>
                <h1 className="text-2xl font-bold text-foreground mb-2">
                  {authConfig?.registerTitleEn || 'Create your free account'}
                </h1>
                <p className="text-brand-gray-2">
                  {authConfig?.registerSubtitleEn || 'Start building ATS-ready resumes and track your applications'}
                </p>
              </div>

              {/* Social Login */}
              <div className="grid grid-cols-2 gap-4 mb-6">
                <Button 
                  variant="outline" 
                  className="h-12" 
                  onClick={() => {
                    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/google`;
                  }}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#4285F4" d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"/>
                    <path fill="#34A853" d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"/>
                    <path fill="#FBBC05" d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"/>
                    <path fill="#EA4335" d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"/>
                  </svg>
                  Google
                </Button>
                <Button 
                  variant="outline" 
                  className="h-12"
                  onClick={() => {
                    window.location.href = `${import.meta.env.VITE_API_URL}/auth/oauth/linkedin`;
                  }}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path fill="#0A66C2" d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z"/>
                  </svg>
                  LinkedIn
                </Button>
              </div>

              <div className="relative mb-6">
                <div className="absolute inset-0 flex items-center">
                  <div className="w-full border-t border-brand-gray-3" />
                </div>
                <div className="relative flex justify-center text-sm">
                  <span className="px-2 bg-white text-brand-gray-2">
                    Or sign up with email
                  </span>
                </div>
              </div>

              <form onSubmit={handleSubmit} className="space-y-6">
                <div>
                  <Label htmlFor="fullName">Full name</Label>
                  <div className="relative mt-2">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gray-2" />
                    <Input
                      id="fullName"
                      type="text"
                      placeholder="John Doe"
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="pl-12 h-12"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="email">Email</Label>
                  <div className="relative mt-2">
                    <Mail className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gray-2" />
                    <Input
                      id="email"
                      type="email"
                      placeholder="name@example.com"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      className="pl-12 h-12"
                      required
                    />
                  </div>
                </div>

                <div>
                  <div className="relative mt-2">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 w-5 h-5 text-brand-gray-2" />
                    <Input
                      id="password"
                      type={showPassword ? 'text' : 'password'}
                      placeholder="••••••••"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      className="pl-12 pr-12 h-12"
                      required
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-brand-gray-2 hover:text-brand-gray-1"
                    >
                      {showPassword ? (
                        <EyeOff className="w-5 h-5" />
                      ) : (
                        <Eye className="w-5 h-5" />
                      )}
                    </button>
                  </div>
                  <p className="text-xs text-brand-gray-2 mt-2">
                    Password must be at least 8 characters and include letters and numbers.
                  </p>
                </div>

                <div className="flex items-start gap-2">
                  <Checkbox
                    id="terms"
                    checked={agreeTerms}
                    onCheckedChange={(checked) => setAgreeTerms(checked as boolean)}
                    className="mt-1"
                  />
                  <Label htmlFor="terms" className="text-sm font-normal leading-relaxed">
                    I agree to the{' '}
                    <Link
                      to="/en/terms"
                      className="text-brand-orange hover:underline"
                    >
                      Terms of Service
                    </Link>
                     and{' '}
                    <Link
                      to="/en/privacy"
                      className="text-brand-orange hover:underline"
                    >
                      Privacy Policy
                    </Link>
                  </Label>
                </div>

                {error && (
                  <p className="text-sm text-red-500">{error}</p>
                )}
                <Button
                  type="submit"
                  disabled={!agreeTerms || loading}
                  className="w-full h-12 bg-brand-orange hover:bg-brand-orange/90 text-white disabled:opacity-50"
                >
                  {loading
                    ? 'Creating...'
                    : 'Create account'}
                  <ArrowRight className="ml-2 w-5 h-5" />
                </Button>
              </form>

              <p className="text-center mt-6 text-sm text-brand-gray-2">
                Already have an account?{' '}
                <Link
                  to="/en/login"
                  className="text-brand-orange hover:underline font-medium"
                >
                  Sign in
                </Link>
              </p>
            </div>

            {/* Right Side - Benefits */}
            <div className="hidden lg:block">
              <h2 className="text-3xl font-bold text-foreground mb-6">
                {authConfig?.registerSideTitleEn || 'Start with free AI-powered resume checks'}
              </h2>
              <div className="space-y-6">
                {[
                  {
                    title: 'Create up to 3 resumes for free',
                    description:
                      'Use the free tier to diagnose your resume before upgrading when needed.',
                  },
                  {
                    title: 'ATS compatibility check',
                    description:
                      'Ensure your resume meets the parsing and screening rules of mainstream ATS.',
                  },
                  {
                    title: 'Professional template library',
                    description:
                      'Access dozens of tested resume templates built for US tech roles.',
                  },
                  {
                    title: 'AI content suggestions',
                    description:
                      'Generate sharper, more targeted bullet points based on diagnosis results (Pro).',
                  },
                ].map((benefit, index) => (
                  <div key={index} className="flex items-start gap-4">
                    <div className="flex-shrink-0 w-8 h-8 rounded-full bg-brand-orange/10 flex items-center justify-center">
                      <CheckCircle className="w-5 h-5 text-brand-orange" />
                    </div>
                    <div>
                      <h3 className="font-semibold text-foreground">{benefit.title}</h3>
                      <p className="text-brand-gray-2 text-sm mt-1">{benefit.description}</p>
                    </div>
                  </div>
                ))}
              </div>

              {/* Testimonial */}
              <div className="mt-12 p-6 bg-card rounded-2xl shadow-card">
                <div className="flex items-center gap-1 mb-4">
                  {[...Array(5)].map((_, i) => (
                    <Sparkles key={i} className="w-5 h-5 text-brand-orange fill-brand-orange" />
                  ))}
                </div>
                <p className="text-brand-gray-1 mb-4">
                  "EvalShare helped me optimize my resume and I received 3 interview invitations within two weeks. This tool truly transformed my job search experience!"
                </p>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 rounded-full bg-gradient-to-br from-blue-400 to-blue-600 flex items-center justify-center text-white font-bold">
                    SC
                  </div>
                  <div>
                    <p className="font-semibold text-foreground">Sarah Chen</p>
                    <p className="text-sm text-brand-gray-2">Software Engineer at Google</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>
      <FooterEn />
    </div>
  );
}
