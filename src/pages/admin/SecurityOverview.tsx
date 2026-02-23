import { useEffect, useState } from 'react';
import { AlertTriangle, Shield, UserCog, Activity, Loader2, LogIn, Settings } from 'lucide-react';
import { adminApi, type AdminSecurityOverview } from '@/lib/api';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Input } from '@/components/ui/input';
import { toast } from 'sonner';

type SecurityAlertsConfig = {
  adminRatioWarning: number;
  aiErrorRateWarning: number;
  loginFailureRateWarning: number;
  loginFailureMinTotal: number;
  loginSingleIpFailureWarning: number;
  emailAlertsEnabled: boolean;
  emailRecipients: string[];
};

export default function SecurityOverview() {
  const [data, setData] = useState<AdminSecurityOverview | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [blockingIp, setBlockingIp] = useState<string | null>(null);
  const [selectedEmail, setSelectedEmail] = useState<string | null>(null);
  const [emailDialogOpen, setEmailDialogOpen] = useState(false);
  const [emailDialogLoading, setEmailDialogLoading] = useState(false);
  const [emailDialogError, setEmailDialogError] = useState<string | null>(null);
  const [emailFailures, setEmailFailures] = useState<
    {
      email: string;
      ip: string | null;
      reason: string | null;
      success: boolean;
      createdAt: string;
    }[]
  >([]);
  const [config, setConfig] = useState<SecurityAlertsConfig | null>(null);
  const [configLoading, setConfigLoading] = useState(false);
  const [configSaving, setConfigSaving] = useState(false);
  const [configError, setConfigError] = useState<string | null>(null);
  const [configEmailInput, setConfigEmailInput] = useState('');

  const fetchData = async () => {
    setLoading(true);
    setError(null);
    try {
      const response = await adminApi.getSecurityOverview();
      setData(response);
    } catch (err) {
      setError((err as Error)?.message || '获取安全监控数据失败');
    } finally {
      setLoading(false);
    }
  };

  const fetchConfig = async () => {
    try {
      setConfigLoading(true);
      setConfigError(null);
      const value: SecurityAlertsConfig = await adminApi.getSecurityAlertsConfig();
      setConfig(value);
      if (value && Array.isArray(value.emailRecipients)) {
        setConfigEmailInput(value.emailRecipients.join(','));
      } else {
        setConfigEmailInput('');
      }
    } catch (err) {
      setConfig(null);
      setConfigEmailInput('');
      setConfigError((err instanceof Error ? err.message : String(err)) || '获取安全告警配置失败');
    } finally {
      setConfigLoading(false);
    }
  };

  const saveConfig = async () => {
    if (!config) return;
    try {
      setConfigSaving(true);
      const emails = configEmailInput
        .split(',')
        .map((item) => item.trim())
        .filter((item) => item);
      const payload: SecurityAlertsConfig = {
        ...config,
        emailRecipients: emails,
      };
      const saved = await adminApi.updateSecurityAlertsConfig(payload) as SecurityAlertsConfig;
      setConfig(saved);
      setConfigEmailInput(saved?.emailRecipients?.join(',') || '');
      toast.success('安全告警配置已保存');
    } catch (err) {
      toast.error((err instanceof Error ? err.message : String(err)) || '保存安全告警配置失败');
    } finally {
      setConfigSaving(false);
    }
  };

  const handleBlockIp = async (ip: string) => {
    if (!ip) return;
    try {
      setBlockingIp(ip);
      await adminApi.blockIp(ip);
      toast.success(`已封禁 IP: ${ip}`);
      await fetchData();
    } catch (err) {
      toast.error((err instanceof Error ? err.message : String(err)) || '封禁 IP 失败');
    } finally {
      setBlockingIp((current) => (current === ip ? null : current));
    }
  };

  const handleViewLoginFailures = async (email: string) => {
    setSelectedEmail(email);
    setEmailDialogOpen(true);
    setEmailDialogLoading(true);
    setEmailDialogError(null);
    try {
      const list = await adminApi.getLoginFailures(email, 50);
      setEmailFailures(list || []);
    } catch (err) {
      setEmailFailures([]);
      setEmailDialogError((err instanceof Error ? err.message : String(err)) || '获取登录失败详情失败');
    } finally {
      setEmailDialogLoading(false);
    }
  };

  const exportLoginIpsCsv = () => {
    if (!loginStats.topFailedIps24h.length) {
      toast.error('暂无可导出的登录失败 IP 数据');
      return;
    }
    const header = ['ip', 'failures'];
    const rows = loginStats.topFailedIps24h.map((item) => [item.ip, String(item.count)]);
    const csv = [header, ...rows].map((r) => r.map((v) => `"${v.replace(/"/g, '""')}"`).join(',')).join('\n');
    const blob = new Blob([csv], { type: 'text/csv;charset=utf-8;' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `login_failed_ips_${Date.now()}.csv`;
    a.click();
    URL.revokeObjectURL(url);
    toast.success('登录失败 IP 列表导出完成');
  };

  useEffect(() => {
    fetchData();
    fetchConfig();

    const handler = (event: Event) => {
      const custom = event as CustomEvent;
      if (custom.detail?.tab === 'security') {
        fetchData();
      }
    };

    window.addEventListener('admin:refresh', handler as EventListener);
    return () => {
      window.removeEventListener('admin:refresh', handler as EventListener);
    };
  }, []);

  if (loading) {
    return (
      <div className="flex items-center justify-center py-16">
        <Loader2 className="w-6 h-6 animate-spin text-primary" />
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-4">
        <div className="flex items-center gap-2 text-red-600 text-sm">
          <AlertTriangle className="w-4 h-4" />
          <span>{error}</span>
        </div>
        <button
          onClick={fetchData}
          className="inline-flex items-center px-3 py-1.5 rounded-md border text-xs"
        >
          重试
        </button>
      </div>
    );
  }

  if (!data) {
    return null;
  }

  const {
    adminStatus,
    atsStats,
    aiStats,
    paymentStats,
    loginStats,
    ipStats,
    regionStats,
    riskSummary,
    generatedAt,
  } = data;

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between gap-4">
        <div>
          <h2 className="text-2xl font-bold">安全监控面板</h2>
          <p className="text-sm text-muted-foreground">
            从管理员占比、ATS 使用、AI 错误率、登录失败和订单异常等维度，快速查看当前系统安全风险信号。
          </p>
        </div>
        <div className="flex flex-col items-end gap-2">
          <div className="flex items-center gap-2">
            <Button
              variant="outline"
              size="sm"
              className="text-xs"
              onClick={fetchConfig}
              disabled={configLoading}
            >
              {configLoading && <Loader2 className="w-3 h-3 mr-1 animate-spin" />}
              <Settings className="w-3 h-3 mr-1" />
              告警阈值与通知
            </Button>
          </div>
          <div className="text-xs text-muted-foreground">
            最近更新：{new Date(generatedAt).toLocaleString('zh-CN')}
          </div>
        </div>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium flex items-center gap-2">
            <Settings className="w-4 h-4" />
            告警阈值与通知配置
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 text-xs">
          {configError && (
            <div className="text-red-600">{configError}</div>
          )}
          <div className="grid gap-3 md:grid-cols-3">
            <div className="space-y-1">
              <div>管理员占比告警阈值 (%)</div>
              <Input
                type="number"
                value={config?.adminRatioWarning ?? ''}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev
                      ? { ...prev, adminRatioWarning: Number(e.target.value) || 0 }
                      : prev
                  )
                }
              />
            </div>
            <div className="space-y-1">
              <div>AI 错误率告警阈值 (%)</div>
              <Input
                type="number"
                value={config?.aiErrorRateWarning ?? ''}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev
                      ? { ...prev, aiErrorRateWarning: Number(e.target.value) || 0 }
                      : prev
                  )
                }
              />
            </div>
            <div className="space-y-1">
              <div>登录失败率告警阈值 (%)</div>
              <Input
                type="number"
                value={config?.loginFailureRateWarning ?? ''}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev
                      ? { ...prev, loginFailureRateWarning: Number(e.target.value) || 0 }
                      : prev
                  )
                }
              />
            </div>
            <div className="space-y-1">
              <div>登录失败统计最小样本数</div>
              <Input
                type="number"
                value={config?.loginFailureMinTotal ?? ''}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev
                      ? { ...prev, loginFailureMinTotal: Number(e.target.value) || 0 }
                      : prev
                  )
                }
              />
            </div>
            <div className="space-y-1">
              <div>单一 IP 登录失败次数告警阈值</div>
              <Input
                type="number"
                value={config?.loginSingleIpFailureWarning ?? ''}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev
                      ? {
                          ...prev,
                          loginSingleIpFailureWarning: Number(e.target.value) || 0,
                        }
                      : prev
                  )
                }
              />
            </div>
            <div className="space-y-1">
              <div>告警邮件收件人（逗号分隔）</div>
              <Input
                placeholder="admin@example.com,security@example.com"
                value={configEmailInput}
                onChange={(e) => setConfigEmailInput(e.target.value)}
              />
            </div>
          </div>
          <div className="flex items-center justify-between">
            <label className="inline-flex items-center gap-2">
              <input
                type="checkbox"
                className="h-4 w-4"
                checked={config?.emailAlertsEnabled ?? false}
                onChange={(e) =>
                  setConfig((prev) =>
                    prev ? { ...prev, emailAlertsEnabled: e.target.checked } : prev
                  )
                }
              />
              <span>启用安全告警邮件通知</span>
            </label>
            <Button
              size="sm"
              onClick={saveConfig}
              disabled={configSaving || !config}
            >
              {configSaving && <Loader2 className="w-4 h-4 mr-2 animate-spin" />}
              保存配置
            </Button>
          </div>
        </CardContent>
      </Card>

      {riskSummary.length > 0 && (
        <Card className="border-amber-200 bg-amber-50/60">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <AlertTriangle className="w-4 h-4 text-amber-500" />
              风险提示
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-2">
            {riskSummary.map((item) => (
              <div key={item.code} className="flex items-start gap-2 text-xs">
                <Badge
                  variant={item.level === 'warning' ? 'destructive' : 'outline'}
                  className="mt-0.5"
                >
                  {item.level === 'warning' ? '警告' : '提示'}
                </Badge>
                <div>
                  <div className="font-medium">{item.code}</div>
                  <div className="text-muted-foreground">{item.message}</div>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>
      )}

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <UserCog className="w-4 h-4 text-blue-500" />
              管理员占比
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {adminStatus.adminRatio}
              <span className="text-sm text-muted-foreground ml-1">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              管理员 {adminStatus.adminUsers} 人 / 总用户 {adminStatus.totalUsers} 人
            </p>
            <p className="text-xs text-muted-foreground">
              今日新增用户 {adminStatus.todayNewUsers} 人
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4 text-emerald-500" />
              ATS 使用情况
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{atsStats.todayChecks}</div>
            <p className="text-xs text-muted-foreground mt-1">
              今日 ATS 检测次数
            </p>
            <p className="text-xs text-muted-foreground">
              近 7 天总计 {atsStats.checks7d} 次
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Activity className="w-4 h-4 text-purple-500" />
              AI 错误率（24 小时）
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {aiStats.errorRate24h}
              <span className="text-sm text-muted-foreground ml-1">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              共 {aiStats.requests24h} 次 AI 请求，其中错误 {aiStats.errors24h} 次
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <Shield className="w-4 h-4 text-rose-500" />
              订单状态（24 小时）
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{paymentStats.paidOrders24h}</div>
            <p className="text-xs text-muted-foreground mt-1">
              已支付订单
            </p>
            <p className="text-xs text-muted-foreground">
              异常/失败 {paymentStats.failedOrders24h} 单
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium flex items-center gap-2">
              <LogIn className="w-4 h-4 text-orange-500" />
              登录失败（24 小时）
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              {loginStats.failureRate24h}
              <span className="text-sm text-muted-foreground ml-1">%</span>
            </div>
            <p className="text-xs text-muted-foreground mt-1">
              共 {loginStats.total24h} 次登录尝试，其中失败 {loginStats.failed24h} 次
            </p>
          </CardContent>
        </Card>
      </div>

      <div className="grid gap-4 md:grid-cols-2">
        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">
                ATS 高频使用来源（24 小时内）
              </CardTitle>
            </div>
          </CardHeader>
          <CardContent>
            {atsStats.heavyUsers24h.length === 0 ? (
              <p className="text-xs text-muted-foreground">
                暂未检测到可疑的 ATS 高频使用来源。
              </p>
            ) : (
              <div className="space-y-2 text-xs">
                {atsStats.heavyUsers24h.map((item) => (
                  <div
                    key={item.key}
                    className="flex items-center justify-between rounded-md border px-2 py-1.5"
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-xs break-all">{item.key}</span>
                      <span className="text-muted-foreground">
                        近 24 小时 ATS 检测 {item.count} 次
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <div className="flex items-center justify-between gap-2">
              <CardTitle className="text-sm font-medium">
                IP 与地区维度风险信号（24 小时内）
              </CardTitle>
              <Button
                variant="outline"
                size="sm"
                className="text-xs"
                onClick={exportLoginIpsCsv}
              >
                导出登录失败 IP
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            <div>
              <div className="text-xs font-medium mb-2">ATS 高频 IP 来源</div>
              {ipStats.topAtsIp24h.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  暂无明显异常的 ATS IP 来源。
                </p>
              ) : (
                <div className="space-y-1 text-xs">
                  {ipStats.topAtsIp24h.map((item) => (
                    <div
                      key={item.ip}
                      className="flex items-center justify-between rounded-md border px-2 py-1.5"
                    >
                      <span className="font-mono text-xs break-all">{item.ip}</span>
                      <span className="text-muted-foreground">
                        {item.count} 次检测
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </div>

            <div>
              <div className="text-xs font-medium mb-2">登录失败 IP 来源</div>
              {loginStats.topFailedIps24h.length === 0 ? (
                <p className="text-xs text-muted-foreground">
                  暂未检测到集中在单一 IP 的登录失败。
                </p>
              ) : (
                <div className="space-y-1 text-xs">
                  {loginStats.topFailedIps24h.map((item) => (
                    <div
                      key={item.ip}
                      className="flex items-center justify-between rounded-md border px-2 py-1.5 gap-2"
                    >
                      <div className="flex flex-col">
                        <span className="font-mono text-xs break-all">{item.ip}</span>
                        <span className="text-muted-foreground">
                          {item.count} 次失败
                        </span>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        className="text-xs"
                        disabled={blockingIp === item.ip}
                        onClick={() => handleBlockIp(item.ip)}
                      >
                        {blockingIp === item.ip ? '封禁中' : '一键封禁'}
                      </Button>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">
            登录失败用户邮箱（24 小时内）
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loginStats.topFailedUsers24h.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              暂未检测到登录失败集中的用户邮箱。
            </p>
          ) : (
            <div className="space-y-1 text-xs">
              {loginStats.topFailedUsers24h.map((item) => (
                <button
                  key={item.email}
                  type="button"
                  onClick={() => handleViewLoginFailures(item.email)}
                  className="w-full flex items-center justify-between rounded-md border px-2 py-1.5 hover:bg-muted/40"
                >
                  <div className="flex flex-col text-left">
                    <span className="font-mono text-xs break-all">{item.email}</span>
                    <span className="text-muted-foreground">
                      {item.count} 次失败
                    </span>
                  </div>
                  <span className="text-primary text-xs">查看详情</span>
                </button>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-sm font-medium">用户国家/地区 / 位置分布</CardTitle>
        </CardHeader>
        <CardContent>
          {regionStats.topLocations.length === 0 ? (
            <p className="text-xs text-muted-foreground">
              暂无位置数据，请在用户资料中补充 location 信息以获得更好的地区统计。
            </p>
          ) : (
            <div className="space-y-1 text-xs">
              {regionStats.topLocations.map((item) => (
                <div
                  key={item.location}
                  className="flex items-center justify-between rounded-md border px-2 py-1.5"
                >
                  <span className="truncate max-w-[60%]">{item.location}</span>
                  <span className="text-muted-foreground">
                    {item.count} 人
                  </span>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>

      <Dialog open={emailDialogOpen} onOpenChange={setEmailDialogOpen}>
        <DialogContent className="max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-base">
              登录失败详情{selectedEmail ? `：${selectedEmail}` : ''}
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-3 text-xs max-h-[60vh] overflow-y-auto">
            {emailDialogLoading && (
              <div className="flex items-center justify-center py-6">
                <Loader2 className="w-4 h-4 animate-spin text-primary" />
              </div>
            )}
            {emailDialogError && !emailDialogLoading && (
              <div className="text-red-600">{emailDialogError}</div>
            )}
            {!emailDialogLoading && !emailDialogError && emailFailures.length === 0 && (
              <p className="text-muted-foreground">暂无登录失败记录。</p>
            )}
            {!emailDialogLoading && !emailDialogError && emailFailures.length > 0 && (
              <div className="space-y-1">
                {emailFailures.map((item, index) => (
                  <div
                    key={`${item.createdAt}-${item.ip || 'unknown'}-${index}`}
                    className="flex items-center justify-between rounded-md border px-2 py-1.5"
                  >
                    <div className="flex flex-col">
                      <span className="font-mono text-xs break-all">
                        {item.ip || '未知 IP'}
                      </span>
                      <span className="text-muted-foreground">
                        原因: {item.reason || '未知'} · 时间:{' '}
                        {new Date(item.createdAt).toLocaleString('zh-CN')}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </DialogContent>
      </Dialog>
    </div>
  );
}
