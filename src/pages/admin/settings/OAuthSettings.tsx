/**
 * OAuth 第三方登录配置页面
 * OAuth Third-Party Login Configuration Page
 */

import { useState, useEffect } from 'react';
import { Key, Save, ExternalLink, CheckCircle, XCircle, Loader2, HelpCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Switch } from '@/components/ui/switch';
import { toast } from 'sonner';
import { adminApi } from '@/lib/api';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from '@/components/ui/dialog';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Separator } from '@/components/ui/separator';

interface OAuthProvider {
  provider: 'google' | 'linkedin';
  name: string;
  icon: string;
  configured: boolean;
  enabled: boolean;
  clientId: string;
  clientIdDisplay: string;
  callbackURL?: string;
  docsUrl: string;
  consoleUrl: string;
}

interface OAuthConfigData {
  provider: string;
  configured: boolean;
  enabled: boolean;
  clientId: string;
  callbackURL?: string;
}

export default function OAuthSettingsPage() {
  const [loading, setLoading] = useState(true);
  const [providers, setProviders] = useState<OAuthProvider[]>([]);

  useEffect(() => {
    loadOAuthConfig();
  }, []);

  useEffect(() => {
    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'oauth') return;
      loadOAuthConfig();
    };

    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, []);

  const loadOAuthConfig = async () => {
    setLoading(true);
    try {
      const [googleRaw, linkedinRaw] = await Promise.all([
        adminApi.getOAuthConfig('google'),
        adminApi.getOAuthConfig('linkedin'),
      ]);

      const googleData = googleRaw as OAuthConfigData;
      const linkedinData = linkedinRaw as OAuthConfigData;

      const defaultCallback =
        typeof window !== 'undefined'
          ? `${window.location.origin}/auth/callback`
          : 'http://localhost:5173/auth/callback';

      setProviders([
        {
          provider: 'google',
          name: 'Google',
          icon: '🔴',
          configured: googleData.configured || false,
          enabled: googleData.enabled || false,
          clientId: '',
          clientIdDisplay: googleData.clientId || '',
          callbackURL: googleData.callbackURL || defaultCallback,
          docsUrl: 'https://developers.google.com/identity/protocols/oauth2',
          consoleUrl: 'https://console.cloud.google.com/apis/credentials',
        },
        {
          provider: 'linkedin',
          name: 'LinkedIn',
          icon: '🔵',
          configured: linkedinData.configured || false,
          enabled: linkedinData.enabled || false,
          clientId: '',
          clientIdDisplay: linkedinData.clientId || '',
          callbackURL: linkedinData.callbackURL || defaultCallback,
          docsUrl: 'https://www.linkedin.com/developers/',
          consoleUrl: 'https://www.linkedin.com/developers/apps',
        },
      ]);
    } catch (error) {
      console.error(error);
      toast.error('加载 OAuth 配置失败');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async (
    provider: OAuthProvider,
    clientId: string,
    clientSecret: string,
    callbackURL?: string,
  ) => {
    if (!clientId || !clientSecret) {
      toast.error('Client ID 和 Client Secret 不能为空');
      return;
    }

    try {
      await adminApi.updateOAuthConfig({
        provider: provider.provider,
        clientId,
        clientSecret,
        enabled: provider.enabled,
        callbackURL: callbackURL || `${window.location.origin}/auth/callback`,
      });

      toast.success(`${provider.name} OAuth 配置已保存`);
      toast.info(
        `回调地址：${
          callbackURL || `${window.location.origin}/auth/callback`
        }`,
      );
      loadOAuthConfig();
    } catch (error) {
      console.error(error);
      toast.error('保存 OAuth 配置失败');
    }
  };

  const handleToggle = async (provider: OAuthProvider) => {
    const newEnabled = !provider.enabled;
    
    setProviders(prev =>
      prev.map(p =>
        p.provider === provider.provider ? { ...p, enabled: newEnabled } : p
      )
    );

    try {
      await adminApi.updateOAuthConfig({
        provider: provider.provider,
        clientId: provider.clientIdDisplay.replace('...', ''),
        enabled: newEnabled,
      });
      toast.success(
        `${provider.name} OAuth 已${newEnabled ? '启用' : '禁用'}`,
      );
    } catch {
      setProviders(prev =>
        prev.map(p =>
          p.provider === provider.provider
            ? { ...p, enabled: !newEnabled }
            : p,
        ),
      );
      toast.error('操作失败');
    }
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2">
            <h2 className="text-2xl font-bold flex items-center gap-2">
              <Key className="h-6 w-6" />
              OAuth 第三方登录配置
            </h2>
            <Dialog>
              <DialogTrigger asChild>
                <Button variant="ghost" size="sm" className="gap-2">
                  <HelpCircle className="h-4 w-4" />
                  配置指南
                </Button>
              </DialogTrigger>
              <DialogContent className="max-w-4xl max-h-[80vh]">
                <DialogHeader>
                  <DialogTitle className="flex items-center gap-2">
                    <HelpCircle className="h-5 w-5" />
                    OAuth 配置完整指南
                  </DialogTitle>
                </DialogHeader>
                <ScrollArea className="max-h-[60vh] pr-4">
                  <OAuthGuideContent />
                </ScrollArea>
              </DialogContent>
            </Dialog>
          </div>
          <p className="text-muted-foreground mt-1">
            配置 Google 和 LinkedIn 第三方登录，支持动态回调地址
          </p>
        </div>
      </div>

      {loading ? (
        <div className="flex justify-center py-12">
          <Loader2 className="h-8 w-8 animate-spin text-muted-foreground" />
        </div>
      ) : (
        <div className="space-y-6">
          {providers.map((provider) => (
            <OAuthProviderCard
              key={provider.provider}
              provider={provider}
              onSave={handleSave}
              onToggle={handleToggle}
            />
          ))}
        </div>
      )}

      {/* 配置说明 */}
      <Card>
        <CardHeader>
          <CardTitle>回调地址说明</CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 text-sm">
          <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
            <h4 className="font-semibold text-blue-900 mb-2">💡 多环境部署方案</h4>
            <ul className="space-y-2 text-blue-800">
              <li><strong>开发环境：</strong>使用默认回调地址 <code className="bg-white px-2 py-0.5 rounded">{typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173'}/auth/callback</code></li>
              <li><strong>生产环境：</strong>在 Google/LinkedIn 控制台配置生产域名，如 <code className="bg-white px-2 py-0.5 rounded">https://www.evalshare.com/auth/callback</code></li>
              <li><strong>自定义地址：</strong>可点击"自定义"按钮设置特殊回调地址</li>
            </ul>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">Google OAuth 配置步骤：</h4>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>访问 <a href="https://console.cloud.google.com/" target="_blank" rel="noreferrer" className="text-primary hover:underline">Google Cloud Console</a></li>
              <li>创建新项目或选择现有项目</li>
              <li>启用 Google+ API</li>
              <li>创建 OAuth 2.0 客户端 ID</li>
              <li>配置授权重定向 URI：与上方显示的回调地址一致</li>
              <li>复制 Client ID 和 Client Secret 到上方配置</li>
            </ol>
          </div>
          <div className="space-y-2">
            <h4 className="font-semibold">LinkedIn OAuth 配置步骤：</h4>
            <ol className="list-decimal list-inside space-y-1 text-muted-foreground">
              <li>访问 <a href="https://www.linkedin.com/developers/" target="_blank" rel="noreferrer" className="text-primary hover:underline">LinkedIn Developer Portal</a></li>
              <li>创建新应用</li>
              <li>配置授权重定向 URL：与上方显示的回调地址一致</li>
              <li>申请 r_emailaddress 和 r_liteprofile 权限</li>
              <li>复制 Client ID 和 Client Secret 到上方配置</li>
            </ol>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

interface OAuthProviderCardProps {
  provider: OAuthProvider;
  onSave: (p: OAuthProvider, clientId: string, clientSecret: string, callbackURL?: string) => Promise<void>;
  onToggle: (p: OAuthProvider) => Promise<void>;
}

function OAuthProviderCard({
  provider,
  onSave,
  onToggle,
}: OAuthProviderCardProps) {
  const [clientId, setClientId] = useState('');
  const [clientSecret, setClientSecret] = useState('');
  const [showSecret, setShowSecret] = useState(false);
  const [saving, setSaving] = useState(false);
  const [customCallback, setCustomCallback] = useState('');
  const [showCallbackInput, setShowCallbackInput] = useState(false);

  const isConfigured = provider.configured;
  const defaultCallback = typeof window !== 'undefined' ? `${window.location.origin}/auth/callback` : 'http://localhost:5173/auth/callback';
  const callbackURL = customCallback || provider.callbackURL || defaultCallback;

  return (
    <Card>
      <CardHeader>
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <span className="text-3xl">{provider.icon}</span>
            <div>
              <CardTitle className="flex items-center gap-2">
                {provider.name} OAuth
                {isConfigured && (
                  <Badge variant="secondary" className="bg-green-100 text-green-700">
                    <CheckCircle className="h-3 w-3 mr-1" />
                    已配置
                  </Badge>
                )}
                {!isConfigured && (
                  <Badge variant="outline">
                    <XCircle className="h-3 w-3 mr-1" />
                    未配置
                  </Badge>
                )}
              </CardTitle>
              <CardDescription>
                {provider.name === 'Google' 
                  ? '支持 Google 账户快速登录' 
                  : '支持 LinkedIn 职业账户登录'}
              </CardDescription>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <Label>启用</Label>
            <Switch
              checked={provider.enabled}
              onCheckedChange={() => onToggle(provider)}
              disabled={!provider.configured}
            />
          </div>
        </div>
      </CardHeader>
      <CardContent className="space-y-4">
        <div className="grid gap-4 md:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor={`${provider.provider}-client-id`}>
              Client ID
              {isConfigured && <span className="text-muted-foreground ml-2">(当前：{provider.clientIdDisplay})</span>}
            </Label>
            <Input
              id={`${provider.provider}-client-id`}
              type="text"
              placeholder={isConfigured ? '留空则保持不变' : `输入 ${provider.name} Client ID`}
              value={clientId}
              onChange={(e) => setClientId(e.target.value)}
            />
          </div>
          <div className="space-y-2">
            <Label htmlFor={`${provider.provider}-client-secret`}>
              Client Secret
            </Label>
            <div className="relative">
              <Input
                id={`${provider.provider}-client-secret`}
                type={showSecret ? 'text' : 'password'}
                placeholder="输入 Client Secret"
                value={clientSecret}
                onChange={(e) => setClientSecret(e.target.value)}
                className="pr-12"
              />
              <Button
                type="button"
                variant="ghost"
                size="sm"
                className="absolute right-0 top-0 h-full px-3"
                onClick={() => setShowSecret(!showSecret)}
              >
                {showSecret ? '🙈' : '👁️'}
              </Button>
            </div>
          </div>
        </div>

        {/* 回调地址配置 */}
        <div className="space-y-2">
          <div className="flex items-center justify-between">
            <Label>OAuth 回调地址</Label>
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => setShowCallbackInput(!showCallbackInput)}
            >
              {showCallbackInput ? '隐藏' : '自定义'}
            </Button>
          </div>
          
          <div className="p-3 bg-muted rounded-md text-sm">
            <p className="text-muted-foreground mb-1">当前回调地址：</p>
            <code className="bg-background px-2 py-1 rounded text-xs block break-all">
              {callbackURL}
            </code>
            <p className="text-xs text-muted-foreground mt-2">
              💡 在 Google/LinkedIn 控制台配置与此相同的地址
            </p>
          </div>

          {showCallbackInput && (
            <div className="space-y-2">
              <Label htmlFor={`${provider.provider}-callback`}>自定义回调地址（可选）</Label>
              <Input
                id={`${provider.provider}-callback`}
                type="url"
                placeholder={defaultCallback}
                value={customCallback}
                onChange={(e) => setCustomCallback(e.target.value)}
              />
              <p className="text-xs text-muted-foreground">
                留空则使用默认地址。多环境部署时可分别配置，如：
                <br />
                开发：<code className="bg-background px-1 rounded">http://localhost:5173/auth/callback</code>
                <br />
                生产：<code className="bg-background px-1 rounded">https://www.evalshare.com/auth/callback</code>
              </p>
            </div>
          )}
        </div>

        <div className="flex items-center justify-between">
          <div className="flex gap-2">
            <Button
              variant="outline"
              size="sm"
              asChild
            >
              <a href={provider.docsUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                查看文档
              </a>
            </Button>
            <Button
              variant="outline"
              size="sm"
              asChild
            >
              <a href={provider.consoleUrl} target="_blank" rel="noreferrer">
                <ExternalLink className="h-4 w-4 mr-2" />
                打开控制台
              </a>
            </Button>
          </div>
          <Button
            onClick={async () => {
              setSaving(true);
              try {
                await onSave(
                  provider,
                  clientId,
                  clientSecret,
                  customCallback || undefined,
                );
              } finally {
                setSaving(false);
              }
            }}
            disabled={saving || (!clientId && !clientSecret)}
          >
            {saving ? (
              <>
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
                保存中...
              </>
            ) : (
              <>
                <Save className="h-4 w-4 mr-2" />
                保存配置
              </>
            )}
          </Button>
        </div>

        {isConfigured && (
          <div className="mt-4 p-4 bg-green-50 border border-green-200 rounded-lg">
            <div className="flex items-start gap-3">
              <CheckCircle className="h-5 w-5 text-green-600 mt-0.5" />
              <div>
                <p className="font-medium text-green-900">
                  {provider.name} OAuth 已配置并启用
                </p>
                <p className="text-sm text-green-700 mt-1">
                  回调地址：<code className="bg-green-100 px-2 py-0.5 rounded text-xs">{callbackURL}</code>
                </p>
                <p className="text-sm text-green-700 mt-1">
                  用户可以在登录/注册页面使用 {provider.name} 账户快速登录
                </p>
              </div>
            </div>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

/**
 * OAuth 配置指南内容组件
 */
function OAuthGuideContent() {
  const currentOrigin = typeof window !== 'undefined' ? window.location.origin : 'http://localhost:5173';
  const defaultCallback = `${currentOrigin}/auth/callback`;

  return (
    <div className="space-y-6 text-sm">
      {/* 快速开始 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          快速开始
        </h3>
        <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
          <p className="text-blue-900 mb-2">
            💡 <strong>多环境自动适配：</strong>系统会自动使用当前访问的域名作为回调地址
          </p>
          <ul className="space-y-2 text-blue-800">
            <li>
              <strong>开发环境：</strong>
              <code className="bg-white px-2 py-1 rounded ml-2">{defaultCallback}</code>
            </li>
            <li>
              <strong>生产环境：</strong>
              <code className="bg-white px-2 py-1 rounded ml-2">https://www.evalshare.com/auth/callback</code>
            </li>
          </ul>
        </div>
      </section>

      <Separator />

      {/* Google OAuth 配置步骤 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <span className="text-xl">🔴</span>
          Google OAuth 配置步骤
        </h3>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">1</span>
            <div>
              <p className="font-medium">访问 Google Cloud Console</p>
              <a 
                href="https://console.cloud.google.com/" 
                target="_blank" 
                rel="noreferrer"
                className="text-primary hover:underline text-xs"
              >
                https://console.cloud.google.com/
              </a>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">2</span>
            <div>
              <p className="font-medium">创建新项目或选择现有项目</p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">3</span>
            <div>
              <p className="font-medium">启用 Google+ API</p>
              <p className="text-xs text-muted-foreground mt-1">
                API & Services → Library → 搜索 "Google+ API" → Enable
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">4</span>
            <div>
              <p className="font-medium">创建 OAuth 2.0 客户端 ID</p>
              <p className="text-xs text-muted-foreground mt-1">
                API & Services → Credentials → Create Credentials → OAuth client ID
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">5</span>
            <div>
              <p className="font-medium">配置授权重定向 URI</p>
              <div className="mt-2 p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-1">添加以下地址（根据你的环境）：</p>
                <code className="block bg-background px-3 py-2 rounded text-xs font-mono">
                  {defaultCallback}
                </code>
                <p className="text-xs text-muted-foreground mt-2">
                  💡 生产环境：https://www.evalshare.com/auth/callback
                </p>
              </div>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">6</span>
            <div>
              <p className="font-medium">复制 Client ID 和 Client Secret</p>
              <p className="text-xs text-muted-foreground mt-1">
                在上方配置页面输入并保存
              </p>
            </div>
          </li>
        </ol>
      </section>

      <Separator />

      {/* LinkedIn OAuth 配置步骤 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <span className="text-xl">🔵</span>
          LinkedIn OAuth 配置步骤
        </h3>
        <ol className="space-y-3">
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">1</span>
            <div>
              <p className="font-medium">访问 LinkedIn Developer Portal</p>
              <a 
                href="https://www.linkedin.com/developers/" 
                target="_blank" 
                rel="noreferrer"
                className="text-primary hover:underline text-xs"
              >
                https://www.linkedin.com/developers/
              </a>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">2</span>
            <div>
              <p className="font-medium">创建新应用</p>
              <p className="text-xs text-muted-foreground mt-1">
                Create app → 填写应用名称、公司页面等
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">3</span>
            <div>
              <p className="font-medium">配置授权重定向 URL</p>
              <div className="mt-2 p-3 bg-muted rounded-md">
                <p className="text-xs text-muted-foreground mb-1">添加以下地址：</p>
                <code className="block bg-background px-3 py-2 rounded text-xs font-mono">
                  {defaultCallback}
                </code>
              </div>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">4</span>
            <div>
              <p className="font-medium">申请权限</p>
              <div className="mt-2 space-y-1">
                <Badge variant="secondary" className="text-xs">r_emailaddress</Badge>
                <Badge variant="secondary" className="text-xs">r_liteprofile</Badge>
              </div>
              <p className="text-xs text-muted-foreground mt-1">
                Products → Sign In with LinkedIn → Request
              </p>
            </div>
          </li>
          <li className="flex gap-3">
            <span className="flex-shrink-0 w-6 h-6 rounded-full bg-blue-100 text-blue-700 flex items-center justify-center text-xs font-semibold">5</span>
            <div>
              <p className="font-medium">复制 Client ID 和 Client Secret</p>
              <p className="text-xs text-muted-foreground mt-1">
                在上方配置页面输入并保存
              </p>
            </div>
          </li>
        </ol>
      </section>

      <Separator />

      {/* 常见问题 */}
      <section>
        <h3 className="text-lg font-semibold mb-3">❓ 常见问题</h3>
        <div className="space-y-4">
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 回调地址不匹配怎么办？</p>
            <p className="text-xs text-muted-foreground">
              A: 确保 Google/LinkedIn 控制台配置的地址与上方显示的默认回调地址完全一致。
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 生产环境如何配置？</p>
            <p className="text-xs text-muted-foreground">
              A: 部署到生产环境后，系统会自动使用生产域名。只需在 Google/LinkedIn 控制台添加生产环境的回调地址即可。
            </p>
          </div>
          <div className="p-3 bg-muted rounded-lg">
            <p className="font-medium text-xs mb-1">Q: 可以自定义回调地址吗？</p>
            <p className="text-xs text-muted-foreground">
              A: 可以。点击"自定义"按钮，输入任意合法的 OAuth 回调地址。
            </p>
          </div>
        </div>
      </section>

      <Separator />

      {/* 测试验证 */}
      <section>
        <h3 className="text-lg font-semibold mb-3 flex items-center gap-2">
          <CheckCircle className="h-4 w-4 text-green-600" />
          测试验证
        </h3>
        <div className="p-4 bg-green-50 border border-green-200 rounded-lg">
          <ol className="space-y-2 text-green-900 text-xs">
            <li>✅ 配置完成后，点击"启用"开关</li>
            <li>✅ 访问登录页面 <code className="bg-white px-2 py-0.5 rounded">/login</code></li>
            <li>✅ 点击 Google 或 LinkedIn 登录按钮</li>
            <li>✅ 完成 OAuth 授权</li>
            <li>✅ 成功登录并跳转到首页</li>
          </ol>
        </div>
      </section>
    </div>
  );
}
