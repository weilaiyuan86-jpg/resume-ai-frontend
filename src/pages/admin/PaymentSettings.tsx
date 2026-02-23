/**
 * 后台支付配置管理页面
 * Admin Payment Settings Management
 */

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Save, CreditCard, Gift, Settings } from 'lucide-react';
import { toast } from 'sonner';

interface PaymentConfig {
  stripe: {
    enabled: boolean;
    publicKey: string;
    secretKey: string;
    webhookSecret: string;
  };
  sellix: {
    enabled: boolean;
    apiKey: string;
  };
  sell: {
    enabled: boolean;
    apiKey: string;
    apiSecret: string;
    productId: number;
  };
  paypal: {
    enabled: boolean;
    clientId: string;
    clientSecret: string;
    webhookId: string;
    sandbox: boolean;
  };
  giftCard: {
    enabled: boolean;
    prefix: string;
    defaultAmount: number;
    defaultCurrency: string;
    defaultExpiryDays: number;
  };
}

export default function AdminPaymentSettings() {
  const [loading, setLoading] = useState(false);
  const [config, setConfig] = useState<PaymentConfig>({
    stripe: {
      enabled: false,
      publicKey: '',
      secretKey: '',
      webhookSecret: '',
    },
    sellix: {
      enabled: false,
      apiKey: '',
    },
    sell: {
      enabled: false,
      apiKey: '',
      apiSecret: '',
      productId: 0,
    },
    paypal: {
      enabled: false,
      clientId: '',
      clientSecret: '',
      webhookId: '',
      sandbox: false,
    },
    giftCard: {
      enabled: true,
      prefix: 'GIFT',
      defaultAmount: 50,
      defaultCurrency: 'USD',
      defaultExpiryDays: 365,
    },
  });

  useEffect(() => {
    fetchConfig();
  }, []);

  const fetchConfig = async () => {
    try {
      const response = await fetch('/api/admin/payment-config', {
        headers: {
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
      });
      const result = await response.json();
      
      if (result.success) {
        setConfig(result.data);
      }
    } catch (error) {
      console.error('Fetch payment config error:', error);
    }
  };

  const handleSave = async () => {
    setLoading(true);
    try {
      const response = await fetch('/api/admin/payment-config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${localStorage.getItem('auth_token')}`,
        },
        body: JSON.stringify(config),
      });

      const result = await response.json();

      if (result.success) {
        toast.success('支付配置已保存');
      } else {
        toast.error(result.error?.message || '保存失败');
      }
    } catch (error) {
      console.error('Save payment config error:', error);
      toast.error('保存失败');
    } finally {
      setLoading(false);
    }
  };

  const updateConfig = <
    Section extends keyof PaymentConfig,
    Key extends keyof PaymentConfig[Section]
  >(
    section: Section,
    key: Key,
    value: PaymentConfig[Section][Key]
  ) => {
    setConfig(prev => ({
      ...prev,
      [section]: {
        ...prev[section],
        [key]: value,
      },
    }));
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Settings className="w-6 h-6" />
            支付配置管理
          </h2>
          <p className="text-muted-foreground">
            配置各种支付方式，无需修改代码
          </p>
        </div>
        <Button onClick={handleSave} disabled={loading}>
          <Save className="w-4 h-4 mr-2" />
          {loading ? '保存中...' : '保存配置'}
        </Button>
      </div>

      {/* Tabs */}
      <Tabs defaultValue="stripe" className="w-full">
        <TabsList className="grid w-full grid-cols-5">
          <TabsTrigger value="stripe">Stripe</TabsTrigger>
          <TabsTrigger value="sellix">Sellix.io</TabsTrigger>
          <TabsTrigger value="sell">Sell.app</TabsTrigger>
          <TabsTrigger value="paypal">PayPal</TabsTrigger>
          <TabsTrigger value="giftcard">礼品卡</TabsTrigger>
        </TabsList>

        {/* Stripe */}
        <TabsContent value="stripe" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                Stripe 配置
              </CardTitle>
              <CardDescription>
                配置 Stripe 支付，支持信用卡、借记卡
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>启用 Stripe</Label>
                <Switch
                  checked={config.stripe.enabled}
                  onCheckedChange={(checked) => updateConfig('stripe', 'enabled', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label>Publishable Key</Label>
                <Input
                  value={config.stripe.publicKey}
                  onChange={(e) => updateConfig('stripe', 'publicKey', e.target.value)}
                  placeholder="pk_live_..."
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>Secret Key</Label>
                <Input
                  value={config.stripe.secretKey}
                  onChange={(e) => updateConfig('stripe', 'secretKey', e.target.value)}
                  placeholder="sk_live_..."
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>Webhook Secret</Label>
                <Input
                  value={config.stripe.webhookSecret}
                  onChange={(e) => updateConfig('stripe', 'webhookSecret', e.target.value)}
                  placeholder="whsec_..."
                  type="password"
                />
              </div>

              <div className="text-xs text-muted-foreground">
                <p>Webhook URL: <code className="bg-muted px-2 py-1 rounded">/api/payments/webhook/stripe</code></p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sellix.io */}
        <TabsContent value="sellix" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Badge variant="default">推荐</Badge>
                Sellix.io 配置
              </CardTitle>
              <CardDescription>
                支持支付宝、微信、信用卡、PayPal、加密货币
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>启用 Sellix.io</Label>
                <Switch
                  checked={config.sellix.enabled}
                  onCheckedChange={(checked) => updateConfig('sellix', 'enabled', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label>API Key</Label>
                <Input
                  value={config.sellix.apiKey}
                  onChange={(e) => updateConfig('sellix', 'apiKey', e.target.value)}
                  placeholder="Your Sellix API Key"
                  type="password"
                />
              </div>

              <div className="text-xs text-muted-foreground">
                <p>Webhook URL: <code className="bg-muted px-2 py-1 rounded">/api/payments/webhook/sellix</code></p>
                <p className="mt-1">获取 API Key: <a href="https://sellix.io/dashboard" target="_blank" className="text-primary underline">Sellix Dashboard</a></p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Sell.app */}
        <TabsContent value="sell" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle>Sell.app 配置</CardTitle>
              <CardDescription>
                支持加密货币、PayPal、信用卡
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>启用 Sell.app</Label>
                <Switch
                  checked={config.sell.enabled}
                  onCheckedChange={(checked) => updateConfig('sell', 'enabled', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label>API Key</Label>
                <Input
                  value={config.sell.apiKey}
                  onChange={(e) => updateConfig('sell', 'apiKey', e.target.value)}
                  placeholder="Your Sell API Key"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>API Secret</Label>
                <Input
                  value={config.sell.apiSecret}
                  onChange={(e) => updateConfig('sell', 'apiSecret', e.target.value)}
                  placeholder="Your Sell API Secret"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>默认产品 ID</Label>
                <Input
                  value={config.sell.productId}
                  onChange={(e) => updateConfig('sell', 'productId', parseInt(e.target.value) || 0)}
                  placeholder="12345"
                  type="number"
                />
              </div>

              <div className="text-xs text-muted-foreground">
                <p>Webhook URL: <code className="bg-muted px-2 py-1 rounded">/api/payments/webhook/sell</code></p>
                <p className="mt-1">获取 API Key: <a href="https://sell.app/dashboard" target="_blank" className="text-primary underline">Sell Dashboard</a></p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* PayPal */}
        <TabsContent value="paypal" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <CreditCard className="w-5 h-5" />
                PayPal 配置
              </CardTitle>
              <CardDescription>
                支持 PayPal 账户支付
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>启用 PayPal</Label>
                <Switch
                  checked={config.paypal.enabled}
                  onCheckedChange={(checked) => updateConfig('paypal', 'enabled', checked)}
                />
              </div>

              <div className="flex items-center justify-between">
                <Label>Sandbox 模式</Label>
                <Switch
                  checked={config.paypal.sandbox}
                  onCheckedChange={(checked) => updateConfig('paypal', 'sandbox', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label>Client ID</Label>
                <Input
                  value={config.paypal.clientId}
                  onChange={(e) => updateConfig('paypal', 'clientId', e.target.value)}
                  placeholder="Your PayPal Client ID"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>Client Secret</Label>
                <Input
                  value={config.paypal.clientSecret}
                  onChange={(e) => updateConfig('paypal', 'clientSecret', e.target.value)}
                  placeholder="Your PayPal Client Secret"
                  type="password"
                />
              </div>

              <div className="space-y-2">
                <Label>Webhook ID</Label>
                <Input
                  value={config.paypal.webhookId}
                  onChange={(e) => updateConfig('paypal', 'webhookId', e.target.value)}
                  placeholder="Your PayPal Webhook ID"
                  type="password"
                />
              </div>

              <div className="text-xs text-muted-foreground">
                <p>Webhook URL: <code className="bg-muted px-2 py-1 rounded">/api/payments/webhook/paypal</code></p>
                <p className="mt-1">获取 API Key: <a href="https://developer.paypal.com/dashboard" target="_blank" className="text-primary underline">PayPal Developer</a></p>
              </div>
            </CardContent>
          </Card>
        </TabsContent>

        {/* Gift Card */}
        <TabsContent value="giftcard" className="space-y-4">
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Gift className="w-5 h-5" />
                礼品卡配置
              </CardTitle>
              <CardDescription>
                支持 Amazon、Apple、Steam 等礼品卡
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <Label>启用礼品卡</Label>
                <Switch
                  checked={config.giftCard.enabled}
                  onCheckedChange={(checked) => updateConfig('giftCard', 'enabled', checked)}
                />
              </div>

              <div className="space-y-2">
                <Label>礼品卡代码前缀</Label>
                <Input
                  value={config.giftCard.prefix}
                  onChange={(e) => updateConfig('giftCard', 'prefix', e.target.value)}
                  placeholder="GIFT"
                />
              </div>

              <div className="space-y-2">
                <Label>默认金额</Label>
                <Input
                  value={config.giftCard.defaultAmount}
                  onChange={(e) => updateConfig('giftCard', 'defaultAmount', parseFloat(e.target.value) || 0)}
                  type="number"
                />
              </div>

              <div className="space-y-2">
                <Label>默认货币</Label>
                <Input
                  value={config.giftCard.defaultCurrency}
                  onChange={(e) => updateConfig('giftCard', 'defaultCurrency', e.target.value.toUpperCase())}
                  placeholder="USD"
                />
              </div>

              <div className="space-y-2">
                <Label>默认有效期（天）</Label>
                <Input
                  value={config.giftCard.defaultExpiryDays}
                  onChange={(e) => updateConfig('giftCard', 'defaultExpiryDays', parseInt(e.target.value) || 365)}
                  type="number"
                />
              </div>
            </CardContent>
          </Card>
        </TabsContent>
      </Tabs>
    </div>
  );
}
