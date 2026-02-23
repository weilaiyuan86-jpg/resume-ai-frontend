/**
 * 支付配置页面
 * Payment Settings Page
 */

import { useState, useEffect, useCallback } from 'react';
import {
  CreditCard,
  Save,
  ExternalLink,
  Shield,
  TestTube,
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import { paymentConfigSchema } from '@/schemas/admin';
import type { PaymentConfig } from '@/schemas/admin';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller, type SubmitHandler } from 'react-hook-form';

interface PaymentProvider {
  id: keyof PaymentConfig;
  name: string;
  icon: string;
  description: string;
  status: 'active' | 'beta' | 'coming_soon';
  consoleUrl: string;
  docsUrl: string;
}

const providers: PaymentProvider[] = [
  {
    id: 'stripe',
    name: 'Stripe',
    icon: '💳',
    description: '全球领先的支付处理平台，支持信用卡、借记卡等多种支付方式',
    status: 'active',
    consoleUrl: 'https://dashboard.stripe.com/apikeys',
    docsUrl: 'https://stripe.com/docs/payments/checkout',
  },
  {
    id: 'paypal',
    name: 'PayPal',
    icon: '🅿️',
    description: '全球知名的在线支付服务，支持PayPal余额和信用卡支付',
    status: 'active',
    consoleUrl: 'https://developer.paypal.com/dashboard/applications',
    docsUrl: 'https://developer.paypal.com/docs/api/overview/',
  },
  {
    id: 'sellix',
    name: 'Sellix.io',
    icon: '🛒',
    description: '支持支付宝、微信、信用卡、PayPal、加密货币等多种支付方式',
    status: 'active',
    consoleUrl: 'https://dashboard.sellix.io/settings/developers',
    docsUrl: 'https://docs.sellix.io/',
  },
  {
    id: 'sell',
    name: 'Sell.app',
    icon: '📦',
    description: '支持加密货币、PayPal、信用卡支付，适合数字产品销售',
    status: 'active',
    consoleUrl: 'https://sell.app/settings/api',
    docsUrl: 'https://sell.app/docs/api',
  },
  {
    id: 'alipay',
    name: '支付宝',
    icon: '🔵',
    description: '中国领先的第三方支付平台，支持花呗、余额宝等',
    status: 'beta',
    consoleUrl: 'https://open.alipay.com/develop/manage',
    docsUrl: 'https://opendocs.alipay.com/open',
  },
  {
    id: 'wechatPay',
    name: '微信支付',
    icon: '💚',
    description: '腾讯旗下的移动支付解决方案，支持扫码支付和JSAPI支付',
    status: 'beta',
    consoleUrl: 'https://pay.weixin.qq.com/',
    docsUrl: 'https://pay.weixin.qq.com/wiki/doc/apiv3/open/pay/chapter1_1.shtml',
  },
];

const defaultConfig: PaymentConfig = {
  stripe: { enabled: false, testMode: true, publicKey: '', secretKey: '', webhookSecret: '' },
  paypal: { enabled: false, sandbox: true, clientId: '', clientSecret: '' },
  sellix: { enabled: false, apiKey: '' },
  sell: { enabled: false, apiKey: '', apiSecret: '', productId: 0 },
  alipay: { enabled: false, appId: '', privateKey: '', publicKey: '', alipayPublicKey: '' },
  wechatPay: { enabled: false, mchId: '', appId: '', apiKey: '', apiV3Key: '' },
  giftCard: { enabled: true, prefix: 'GIFT', defaultAmount: 50, defaultCurrency: 'USD', defaultExpiryDays: 365 },
};

export default function PaymentSettingsPage() {
  const [saving, setSaving] = useState(false);
  const [activeTab, setActiveTab] = useState('stripe');

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isDirty },
  } = useForm<PaymentConfig>({
    resolver: zodResolver(paymentConfigSchema) as any,
    defaultValues: defaultConfig,
  });

  const loadConfig = useCallback(async () => {
    try {
      const data = (await adminApi.getPaymentConfig()) as Partial<PaymentConfig>;
      (Object.keys(data) as (keyof PaymentConfig)[]).forEach((key) => {
        const value = data[key];
        if (typeof value !== 'undefined') {
          setValue(key, value);
        }
      });
    } catch (error) {
      console.error(error);
      toast.error('加载配置失败');
    }
  }, [setValue]);

  useEffect(() => {
    loadConfig();
  }, [loadConfig]);

  // 保存配置
  const onSubmit: SubmitHandler<PaymentConfig> = useCallback(
    async (data) => {
      setSaving(true);
      try {
        await adminApi.updatePaymentConfig(data);
        toast.success('支付配置已保存');
      } catch (error) {
        console.error(error);
        toast.error('保存失败');
      } finally {
        setSaving(false);
      }
    },
    [],
  );

  useEffect(() => {
    const handleAdminSave = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'payments') return;
      handleSubmit(onSubmit)();
    };

    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'payments') return;
      loadConfig();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);
    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [handleSubmit, onSubmit, loadConfig]);

  // 测试连接
  const testConnection = async (providerId: string) => {
    toast.info(`正在测试 ${providerId} 连接...`);
    try {
      toast.success(`${providerId} 配置测试功能暂未对接后端接口`);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : '请检查配置是否正确';
      console.error(error);
      toast.error(`${providerId} 连接测试失败：${message}`);
    }
  };

  const watchStripe = watch('stripe');
  const watchPaypal = watch('paypal');
  const watchSellix = watch('sellix');
  const watchSell = watch('sell');
  const watchAlipay = watch('alipay');
  const watchWechatPay = watch('wechatPay');
  const watchGiftCard = watch('giftCard');

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <CreditCard className="h-6 w-6" />
            支付配置
          </h2>
          <p className="text-muted-foreground mt-1">
            配置支付提供商，启用在线收款功能
          </p>
        </div>
        <Button 
          onClick={handleSubmit(onSubmit)} 
          disabled={saving || !isDirty}
        >
          <Save className="h-4 w-4 mr-2" />
          {saving ? '保存中...' : '保存配置'}
        </Button>
      </div>

      <Tabs value={activeTab} onValueChange={setActiveTab}>
        <TabsList className="grid grid-cols-6">
          {providers.map((provider) => (
            <TabsTrigger key={provider.id} value={provider.id} className="relative">
              <span className="mr-2">{provider.icon}</span>
              {provider.name}
              {provider.status !== 'active' && (
                <Badge variant="outline" className="ml-2 text-[10px]">
                  {provider.status === 'beta' ? 'Beta' : '即将上线'}
                </Badge>
              )}
            </TabsTrigger>
          ))}
        </TabsList>

        {/* Stripe */}
        <TabsContent value="stripe">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">💳</span>
                    Stripe 配置
                  </CardTitle>
                  <CardDescription>
                    支持全球范围内的信用卡和借记卡支付
                  </CardDescription>
                </div>
                <Controller
                  name="stripe.enabled"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Label>启用</Label>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {watchStripe.enabled && (
                <>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <TestTube className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">测试模式</p>
                        <p className="text-sm text-blue-700">
                          开启后使用测试密钥，不会产生真实交易
                        </p>
                      </div>
                    </div>
                    <Controller
                      name="stripe.testMode"
                      control={control}
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="stripe-public-key">
                        Public Key
                        {watchStripe.testMode && <span className="text-muted-foreground"> (pk_test_...)</span>}
                      </Label>
                      <Controller
                        name="stripe.publicKey"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="stripe-public-key"
                            type="password"
                            placeholder={watchStripe.testMode ? 'pk_test_...' : 'pk_live_...'}
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="stripe-secret-key">
                        Secret Key
                        {watchStripe.testMode && <span className="text-muted-foreground"> (sk_test_...)</span>}
                      </Label>
                      <Controller
                        name="stripe.secretKey"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="stripe-secret-key"
                            type="password"
                            placeholder={watchStripe.testMode ? 'sk_test_...' : 'sk_live_...'}
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="stripe-webhook">Webhook Secret</Label>
                    <Controller
                      name="stripe.webhookSecret"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="stripe-webhook"
                          type="password"
                          placeholder="whsec_..."
                          {...field}
                          value={field.value || ''}
                        />
                      )}
                    />
                    <p className="text-sm text-muted-foreground">
                      用于验证 Stripe 发送的 webhook 请求
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => testConnection('stripe')}
                    >
                      测试连接
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      asChild
                    >
                      <a
                        href={providers[0].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        打开控制台
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[0].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转 Stripe API 控制台
                      </a>
                    </Button>
                  </div>
                </>
              )}

              {!watchStripe.enabled && (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>启用 Stripe 以配置支付参数</p>
                  <p className="text-sm mt-1">
                    还没有 Stripe 账户？
                    <a 
                      href="https://stripe.com" 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-primary hover:underline ml-1"
                    >
                      立即注册
                    </a>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* PayPal */}
        <TabsContent value="paypal">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">🅿️</span>
                    PayPal 配置
                  </CardTitle>
                  <CardDescription>
                    支持 PayPal 账户和信用卡支付
                  </CardDescription>
                </div>
                <Controller
                  name="paypal.enabled"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Label>启用</Label>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {watchPaypal.enabled && (
                <>
                  <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                    <div className="flex items-center gap-3">
                      <TestTube className="h-5 w-5 text-blue-600" />
                      <div>
                        <p className="font-medium text-blue-900">沙盒模式</p>
                        <p className="text-sm text-blue-700">
                          开启后使用沙盒环境进行测试
                        </p>
                      </div>
                    </div>
                    <Controller
                      name="paypal.sandbox"
                      control={control}
                      render={({ field }) => (
                        <Switch
                          checked={field.value}
                          onCheckedChange={field.onChange}
                        />
                      )}
                    />
                  </div>

                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="paypal-client-id">Client ID</Label>
                      <Controller
                        name="paypal.clientId"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="paypal-client-id"
                            type="password"
                            placeholder="输入 Client ID"
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="paypal-client-secret">Client Secret</Label>
                      <Controller
                        name="paypal.clientSecret"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="paypal-client-secret"
                            type="password"
                            placeholder="输入 Client Secret"
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => testConnection('paypal')}
                    >
                      测试连接
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      asChild
                    >
                      <a
                        href={providers[1].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        打开控制台
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[1].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转 PayPal API 控制台
                      </a>
                    </Button>
                  </div>
                </>
              )}

              {!watchPaypal.enabled && (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>启用 PayPal 以配置支付参数</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sellix.io */}
        <TabsContent value="sellix">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">🛒</span>
                    Sellix.io 配置
                  </CardTitle>
                  <CardDescription>
                    支持支付宝、微信、信用卡、PayPal、加密货币等多种支付方式
                  </CardDescription>
                </div>
                <Controller
                  name="sellix.enabled"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Label>启用</Label>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {watchSellix.enabled && (
                <>
                  <div className="space-y-2">
                    <Label htmlFor="sellix-api-key">API Key</Label>
                    <Controller
                      name="sellix.apiKey"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="sellix-api-key"
                          type="password"
                          placeholder="Your Sellix API Key"
                          {...field}
                          value={field.value || ''}
                        />
                      )}
                    />
                    <p className="text-sm text-muted-foreground">
                      从 Sellix Dashboard 获取 API Key
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Webhook URL <span className="text-xs text-green-600">(自动适应当前域名)</span></Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <code className="text-sm">{window.location.origin}/api/payments/webhook/sellix</code>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      在 Sellix Dashboard 的 Webhooks 设置中添加此 URL（上线后会自动变为生产域名）
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => testConnection('sellix')}
                    >
                      测试连接
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      asChild
                    >
                      <a
                        href={providers[4].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        打开控制台
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[4].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转 Sellix Dashboard
                      </a>
                    </Button>
                  </div>
                </>
              )}

              {!watchSellix.enabled && (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>启用 Sellix.io 以配置支付参数</p>
                  <p className="text-sm mt-1">
                    还没有 Sellix 账户？
                    <a 
                      href="https://sellix.io" 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-primary hover:underline ml-1"
                    >
                      立即注册
                    </a>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sell.app */}
        <TabsContent value="sell">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">📦</span>
                    Sell.app 配置
                  </CardTitle>
                  <CardDescription>
                    支持加密货币、PayPal、信用卡支付，适合数字产品销售
                  </CardDescription>
                </div>
                <Controller
                  name="sell.enabled"
                  control={control}
                  render={({ field }) => (
                    <div className="flex items-center gap-2">
                      <Label>启用</Label>
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    </div>
                  )}
                />
              </div>
            </CardHeader>
            <CardContent className="space-y-6">
              {watchSell.enabled && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="sell-api-key">API Key</Label>
                      <Controller
                        name="sell.apiKey"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="sell-api-key"
                            type="password"
                            placeholder="Your Sell API Key"
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="sell-api-secret">API Secret</Label>
                      <Controller
                        name="sell.apiSecret"
                        control={control}
                        render={({ field }) => (
                          <Input
                            id="sell-api-secret"
                            type="password"
                            placeholder="Your Sell API Secret"
                            {...field}
                            value={field.value || ''}
                          />
                        )}
                      />
                    </div>
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="sell-product-id">默认产品 ID</Label>
                    <Controller
                      name="sell.productId"
                      control={control}
                      render={({ field }) => (
                        <Input
                          id="sell-product-id"
                          type="number"
                          placeholder="12345"
                          value={field.value || ''}
                          onChange={(e) => field.onChange(parseInt(e.target.value) || 0)}
                        />
                      )}
                    />
                    <p className="text-sm text-muted-foreground">
                      在 Sell.app 创建产品后获取产品 ID
                    </p>
                  </div>

                  <div className="space-y-2">
                    <Label>Webhook URL <span className="text-xs text-green-600">(自动适应当前域名)</span></Label>
                    <div className="flex items-center gap-2 p-3 bg-muted rounded-lg">
                      <code className="text-sm">{window.location.origin}/api/payments/webhook/sell</code>
                    </div>
                    <p className="text-sm text-muted-foreground">
                      在 Sell.app 的 Webhooks 设置中添加此 URL（上线后会自动变为生产域名）
                    </p>
                  </div>

                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="outline"
                      onClick={() => testConnection('sell')}
                    >
                      测试连接
                    </Button>
                    <Button
                      type="button"
                      variant="outline"
                      asChild
                    >
                      <a
                        href={providers[5].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        <ExternalLink className="h-4 w-4 mr-2" />
                        打开控制台
                      </a>
                    </Button>
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[5].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转 Sell Dashboard
                      </a>
                    </Button>
                  </div>
                </>
              )}

              {!watchSell.enabled && (
                <div className="text-center py-8 text-muted-foreground">
                  <CreditCard className="h-12 w-12 mx-auto mb-3 opacity-30" />
                  <p>启用 Sell.app 以配置支付参数</p>
                  <p className="text-sm mt-1">
                    还没有 Sell.app 账户？
                    <a 
                      href="https://sell.app" 
                      target="_blank" 
                      rel="noreferrer"
                      className="text-primary hover:underline ml-1"
                    >
                      立即注册
                    </a>
                  </p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 支付宝 */}
        <TabsContent value="alipay">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">🔵</span>
                    支付宝配置
                  </CardTitle>
                  <CardDescription>
                    中国领先的第三方支付平台
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Beta</Badge>
                  <Controller
                    name="alipay.enabled"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {watchAlipay.enabled ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>App ID</Label>
                    <Controller
                      name="alipay.appId"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} value={field.value || ''} />
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>应用私钥</Label>
                    <Controller
                      name="alipay.privateKey"
                      control={control}
                      render={({ field }) => (
                        <Input type="password" {...field} value={field.value || ''} />
                      )}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[4].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转支付宝 API 控制台
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>启用支付宝以配置参数</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>

        {/* 微信支付 */}
        <TabsContent value="wechatPay">
          <Card>
            <CardHeader>
              <div className="flex items-center justify-between">
                <div>
                  <CardTitle className="flex items-center gap-2">
                    <span className="text-2xl">💚</span>
                    微信支付配置
                  </CardTitle>
                  <CardDescription>
                    腾讯旗下的移动支付解决方案
                  </CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Badge variant="secondary">Beta</Badge>
                  <Controller
                    name="wechatPay.enabled"
                    control={control}
                    render={({ field }) => (
                      <Switch
                        checked={field.value}
                        onCheckedChange={field.onChange}
                      />
                    )}
                  />
                </div>
              </div>
            </CardHeader>
            <CardContent>
              {watchWechatPay.enabled ? (
                <div className="space-y-4">
                  <div className="space-y-2">
                    <Label>商户号 (Mch ID)</Label>
                    <Controller
                      name="wechatPay.mchId"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} value={field.value || ''} />
                      )}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>App ID</Label>
                    <Controller
                      name="wechatPay.appId"
                      control={control}
                      render={({ field }) => (
                        <Input {...field} value={field.value || ''} />
                      )}
                    />
                  </div>
                  <div className="flex gap-2">
                    <Button
                      type="button"
                      variant="default"
                      asChild
                    >
                      <a
                        href={providers[5].consoleUrl}
                        target="_blank"
                        rel="noreferrer"
                      >
                        🚀 一键跳转微信支付 API 控制台
                      </a>
                    </Button>
                  </div>
                </div>
              ) : (
                <div className="text-center py-8 text-muted-foreground">
                  <p>启用微信支付以配置参数</p>
                </div>
              )}
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>

      {/* 安全提示 */}
      <Card className="bg-yellow-50 border-yellow-200">
        <CardContent className="pt-6">
          <div className="flex items-start gap-3">
            <Shield className="h-5 w-5 text-yellow-600 mt-0.5" />
            <div>
              <h4 className="font-medium text-yellow-900">安全提示</h4>
              <ul className="text-sm text-yellow-800 mt-1 space-y-1">
                <li>• API 密钥将被加密存储，不会明文显示</li>
                <li>• 生产环境密钥请妥善保管，不要提交到代码仓库</li>
                <li>• 建议定期更换 API 密钥以提高安全性</li>
                <li>• 使用 Webhook 时，请验证签名防止伪造请求</li>
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
