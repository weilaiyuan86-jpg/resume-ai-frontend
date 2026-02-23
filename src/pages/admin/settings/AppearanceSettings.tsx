/**
 * 外观设置页面
 * Appearance Settings Page
 */

import { useState, useEffect, useCallback } from 'react';
import { 
  Palette, Save, Type, Moon, Sun, Layout,
  Monitor, Smartphone, Check
} from 'lucide-react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Separator } from '@/components/ui/separator';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { toast } from 'sonner';
import { cn } from '@/lib/utils';
import { adminApi } from '@/lib/api';
import { appearanceSchema } from '@/schemas/admin';
import type { AppearanceConfig } from '@/schemas/admin';
import { zodResolver } from '@hookform/resolvers/zod';
import { useForm, Controller } from 'react-hook-form';

const PRESET_COLORS = [
  { name: '品牌橙', value: '#FF6B35', class: 'bg-[#FF6B35]' },
  { name: '科技蓝', value: '#3B82F6', class: 'bg-[#3B82F6]' },
  { name: '生机绿', value: '#10B981', class: 'bg-[#10B981]' },
  { name: '神秘紫', value: '#8B5CF6', class: 'bg-[#8B5CF6]' },
  { name: '活力粉', value: '#EC4899', class: 'bg-[#EC4899]' },
  { name: '深沉黑', value: '#1F2937', class: 'bg-[#1F2937]' },
];

const FONT_OPTIONS = [
  { value: 'Inter', label: 'Inter (现代)', family: 'Inter, sans-serif' },
  { value: 'Roboto', label: 'Roboto (谷歌)', family: 'Roboto, sans-serif' },
  { value: 'Noto Sans SC', label: 'Noto Sans SC (中文)', family: '"Noto Sans SC", sans-serif' },
  { value: 'system-ui', label: '系统默认', family: 'system-ui, sans-serif' },
];

const BORDER_RADIUS_OPTIONS = [
  { value: 'rounded-none', label: '直角', class: 'rounded-none' },
  { value: 'rounded-sm', label: '小圆角', class: 'rounded-sm' },
  { value: 'rounded-md', label: '中圆角', class: 'rounded-md' },
  { value: 'rounded-lg', label: '大圆角', class: 'rounded-lg' },
  { value: 'rounded-xl', label: '超大圆角', class: 'rounded-xl' },
];

const defaultConfig: AppearanceConfig = {
  primaryColor: '#FF6B35',
  fontFamily: 'Inter',
  borderRadius: 'rounded-xl',
  darkMode: false,
  sidebarCompact: false,
  enableAnimations: true,
};

export default function AppearanceSettingsPage() {
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [previewMode, setPreviewMode] = useState<'desktop' | 'mobile'>('desktop');

  const {
    control,
    handleSubmit,
    watch,
    setValue,
    formState: { isDirty },
  } = useForm<AppearanceConfig>({
    resolver: zodResolver(appearanceSchema),
    defaultValues: defaultConfig,
  });

  const watchColor = watch('primaryColor');
  const watchFont = watch('fontFamily');
  const watchRadius = watch('borderRadius');
  const watchDarkMode = watch('darkMode');

  const loadAppearance = useCallback(async () => {
    setLoading(true);
    try {
      const data = (await adminApi.getAppearance()) as Partial<AppearanceConfig>;
      (Object.keys(data) as (keyof AppearanceConfig)[]).forEach((key) => {
        const value = data[key];
        if (typeof value !== 'undefined') {
          setValue(key, value);
        }
      });
    } catch (error) {
      console.error(error);
      toast.error('加载配置失败');
    } finally {
      setLoading(false);
    }
  }, [setValue]);

  useEffect(() => {
    loadAppearance();
  }, [loadAppearance]);

  const onSubmit = useCallback(
    async (data: AppearanceConfig) => {
      setSaving(true);
      try {
        await adminApi.updateAppearance(data);
        toast.success('外观设置已保存');
        applyTheme(data);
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
      if (!custom.detail || custom.detail.tab !== 'appearance') return;
      handleSubmit(onSubmit)();
    };

    const handleAdminRefresh = (event: Event) => {
      const custom = event as CustomEvent<{ tab?: string }>;
      if (!custom.detail || custom.detail.tab !== 'appearance') return;
      loadAppearance();
    };

    window.addEventListener('admin:save', handleAdminSave as EventListener);
    window.addEventListener('admin:refresh', handleAdminRefresh as EventListener);

    return () => {
      window.removeEventListener('admin:save', handleAdminSave as EventListener);
      window.removeEventListener('admin:refresh', handleAdminRefresh as EventListener);
    };
  }, [handleSubmit, onSubmit, loadAppearance]);

  const applyTheme = (config: AppearanceConfig) => {
    if (typeof document === 'undefined') return;
    const root = document.documentElement;
    const primary = config.primaryColor || defaultConfig.primaryColor;
    const hsl = hexToHsl(primary);

    root.style.setProperty('--primary-color', primary);
    root.style.setProperty('--primary', hsl);
    root.style.setProperty('--ring', hsl);
    root.style.setProperty('--accent', hsl);

    const font = FONT_OPTIONS.find(f => f.value === config.fontFamily)?.family || 'Inter, sans-serif';
    document.body.style.fontFamily = font;

    const radius = mapBorderRadius(config.borderRadius);
    root.style.setProperty('--radius', radius);

    if (config.darkMode) {
      root.classList.add('dark');
    } else {
      root.classList.remove('dark');
    }

    localStorage.setItem('appearanceConfig', JSON.stringify(config));
  };

  return (
    <div className="space-y-6">
      <div className="flex items-center justify-between">
        <div>
          <h2 className="text-2xl font-bold flex items-center gap-2">
            <Palette className="h-6 w-6" />
            外观设置
          </h2>
          <p className="text-muted-foreground mt-1">
            自定义网站的主题颜色、字体和布局样式
          </p>
        </div>
        <div className="flex items-center gap-2">
          {/* 预览模式切换 */}
          <div className="flex items-center bg-muted rounded-lg p-1 mr-4">
            <button
              onClick={() => setPreviewMode('desktop')}
              className={cn(
                "p-2 rounded",
                previewMode === 'desktop' ? "bg-white shadow" : ""
              )}
            >
              <Monitor className="h-4 w-4" />
            </button>
            <button
              onClick={() => setPreviewMode('mobile')}
              className={cn(
                "p-2 rounded",
                previewMode === 'mobile' ? "bg-white shadow" : ""
              )}
            >
              <Smartphone className="h-4 w-4" />
            </button>
          </div>
          <Button 
            onClick={handleSubmit(onSubmit)} 
            disabled={saving || loading || !isDirty}
          >
            <Save className="h-4 w-4 mr-2" />
            {saving ? '保存中...' : '保存设置'}
          </Button>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* 左侧：设置表单 */}
        <div className="lg:col-span-2 space-y-6">
          {/* 主色调 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Palette className="h-5 w-5" />
                主题颜色
              </CardTitle>
              <CardDescription>
                选择网站的主色调，将影响按钮、链接等关键元素
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Controller
                name="primaryColor"
                control={control}
                render={({ field }) => (
                  <div className="space-y-4">
                    <div className="flex flex-wrap gap-3">
                      {PRESET_COLORS.map((color) => (
                        <button
                          key={color.value}
                          type="button"
                          onClick={() => field.onChange(color.value)}
                          className={cn(
                            "w-12 h-12 rounded-lg transition-all relative",
                            color.class,
                            field.value === color.value 
                              ? "ring-2 ring-offset-2 ring-primary scale-110" 
                              : "hover:scale-105"
                          )}
                          title={color.name}
                        >
                          {field.value === color.value && (
                            <Check className="w-5 h-5 text-white absolute inset-0 m-auto" />
                          )}
                        </button>
                      ))}
                    </div>
                    <div className="flex items-center gap-3">
                      <span className="text-sm text-muted-foreground">自定义颜色:</span>
                      <Input
                        type="color"
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        className="w-16 h-10 p-1"
                      />
                      <Input
                        value={field.value}
                        onChange={(e) => field.onChange(e.target.value)}
                        placeholder="#FF6B35"
                        className="w-32"
                      />
                    </div>
                  </div>
                )}
              />
            </CardContent>
          </Card>

          {/* 字体设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Type className="h-5 w-5" />
                字体设置
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Controller
                name="fontFamily"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="grid grid-cols-2 gap-4"
                  >
                    {FONT_OPTIONS.map((font) => (
                      <div key={font.value}>
                        <RadioGroupItem
                          value={font.value}
                          id={font.value}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={font.value}
                          className="flex flex-col items-center justify-between rounded-md border-2 border-muted bg-popover p-4 hover:bg-accent hover:text-accent-foreground peer-data-[state=checked]:border-primary [&:has([data-state=checked])]:border-primary cursor-pointer"
                          style={{ fontFamily: font.family }}
                        >
                          <span className="text-lg font-medium">{font.label}</span>
                          <span className="text-sm text-muted-foreground mt-1">
                            Aa 中文示例
                          </span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}
              />
            </CardContent>
          </Card>

          {/* 圆角设置 */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <Layout className="h-5 w-5" />
                组件圆角
              </CardTitle>
            </CardHeader>
            <CardContent>
              <Controller
                name="borderRadius"
                control={control}
                render={({ field }) => (
                  <RadioGroup
                    value={field.value}
                    onValueChange={field.onChange}
                    className="flex gap-4"
                  >
                    {BORDER_RADIUS_OPTIONS.map((radius) => (
                      <div key={radius.value}>
                        <RadioGroupItem
                          value={radius.value}
                          id={radius.value}
                          className="peer sr-only"
                        />
                        <Label
                          htmlFor={radius.value}
                          className={cn(
                            "flex flex-col items-center gap-2 p-4 border-2 border-muted rounded-lg cursor-pointer hover:border-primary/50",
                            "peer-data-[state=checked]:border-primary"
                          )}
                        >
                          <div className={cn("w-12 h-12 bg-primary", radius.class)} />
                          <span className="text-sm">{radius.label}</span>
                        </Label>
                      </div>
                    ))}
                  </RadioGroup>
                )}
              />
            </CardContent>
          </Card>

          {/* 显示选项 */}
          <Card>
            <CardHeader>
              <CardTitle>显示选项</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  {watchDarkMode ? <Moon className="h-5 w-5" /> : <Sun className="h-5 w-5" />}
                  <div>
                    <Label className="font-medium">暗黑模式</Label>
                    <p className="text-sm text-muted-foreground">
                      启用深色主题，适合夜间使用
                    </p>
                  </div>
                </div>
                <Controller
                  name="darkMode"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Layout className="h-5 w-5" />
                  <div>
                    <Label className="font-medium">紧凑侧边栏</Label>
                    <p className="text-sm text-muted-foreground">
                      减小侧边栏宽度，扩大内容区域
                    </p>
                  </div>
                </div>
                <Controller
                  name="sidebarCompact"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>

              <Separator />

              <div className="flex items-center justify-between">
                <div className="flex items-center gap-3">
                  <Monitor className="h-5 w-5" />
                  <div>
                    <Label className="font-medium">动画效果</Label>
                    <p className="text-sm text-muted-foreground">
                      启用页面过渡动画和微交互
                    </p>
                  </div>
                </div>
                <Controller
                  name="enableAnimations"
                  control={control}
                  render={({ field }) => (
                    <Switch
                      checked={field.value}
                      onCheckedChange={field.onChange}
                    />
                  )}
                />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* 右侧：实时预览 */}
        <div className="lg:col-span-1">
          <Card className="sticky top-20">
            <CardHeader>
              <CardTitle>实时预览</CardTitle>
              <CardDescription>
                查看您的设置效果
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div 
                className={cn(
                  "border rounded-lg overflow-hidden transition-all",
                  previewMode === 'mobile' ? "max-w-[280px] mx-auto" : "",
                  watchDarkMode ? "bg-gray-900 text-white" : "bg-white"
                )}
                style={{ 
                  fontFamily: FONT_OPTIONS.find(f => f.value === watchFont)?.family,
                }}
              >
                {/* 模拟导航栏 */}
                <div 
                  className={cn(
                    "p-4 flex items-center justify-between",
                    watchDarkMode ? "bg-gray-800" : "bg-gray-50"
                  )}
                  style={{ borderRadius: 0 }}
                >
                  <span className="font-bold">Logo</span>
                  <div className="flex gap-2">
                    <div 
                      className="w-8 h-8"
                      style={{ backgroundColor: watchColor, borderRadius: '4px' }}
                    />
                  </div>
                </div>

                {/* 模拟内容 */}
                <div className="p-4 space-y-4">
                  <h3 
                    className="text-lg font-bold"
                    style={{ color: watchDarkMode ? '#fff' : '#000' }}
                  >
                    标题示例
                  </h3>
                  <p className="text-sm opacity-70">
                    这是一段示例文本，展示您选择的字体和颜色效果。
                  </p>
                  
                  {/* 模拟按钮 */}
                  <div className="flex gap-2">
                    <button
                      className="px-4 py-2 text-white text-sm font-medium transition-all"
                      style={{ 
                        backgroundColor: watchColor,
                        borderRadius: watchRadius === 'rounded-none' ? '0' : 
                                    watchRadius === 'rounded-sm' ? '2px' :
                                    watchRadius === 'rounded-md' ? '4px' :
                                    watchRadius === 'rounded-lg' ? '8px' : '12px'
                      }}
                    >
                      主要按钮
                    </button>
                    <button
                      className={cn(
                        "px-4 py-2 text-sm font-medium border transition-all",
                        watchDarkMode ? "border-gray-600 text-white" : "border-gray-300"
                      )}
                      style={{ 
                        borderRadius: watchRadius === 'rounded-none' ? '0' : 
                                    watchRadius === 'rounded-sm' ? '2px' :
                                    watchRadius === 'rounded-md' ? '4px' :
                                    watchRadius === 'rounded-lg' ? '8px' : '12px'
                      }}
                    >
                      次要按钮
                    </button>
                  </div>

                  {/* 模拟卡片 */}
                  <div 
                    className={cn(
                      "p-3 border",
                      watchDarkMode ? "border-gray-700 bg-gray-800" : "border-gray-200 bg-gray-50"
                    )}
                    style={{ 
                      borderRadius: watchRadius === 'rounded-none' ? '0' : 
                                  watchRadius === 'rounded-sm' ? '2px' :
                                  watchRadius === 'rounded-md' ? '4px' :
                                  watchRadius === 'rounded-lg' ? '8px' : '12px'
                    }}
                  >
                    <p className="text-xs opacity-70">卡片组件示例</p>
                  </div>
                </div>
              </div>

              <div className="mt-4 text-center">
                <p className="text-sm text-muted-foreground">
                  当前配置
                </p>
                <div className="flex items-center justify-center gap-2 mt-2">
                  <div 
                    className="w-4 h-4 rounded"
                    style={{ backgroundColor: watchColor }}
                  />
                  <span className="text-sm font-medium">{watchColor}</span>
                </div>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}

function hexToHsl(hex: string): string {
  const value = hex.replace('#', '');
  if (value.length !== 6) return '27 100% 50%';
  const r = parseInt(value.slice(0, 2), 16) / 255;
  const g = parseInt(value.slice(2, 4), 16) / 255;
  const b = parseInt(value.slice(4, 6), 16) / 255;
  const max = Math.max(r, g, b);
  const min = Math.min(r, g, b);
  let h = 0;
  let s = 0;
  const l = (max + min) / 2;

  if (max !== min) {
    const d = max - min;
    s = d / (1 - Math.abs(2 * l - 1));
    switch (max) {
      case r:
        h = (g - b) / d + (g < b ? 6 : 0);
        break;
      case g:
        h = (b - r) / d + 2;
        break;
      case b:
        h = (r - g) / d + 4;
        break;
    }
    h *= 60;
  }

  const hh = Math.round(h);
  const ss = Math.round(s * 100);
  const ll = Math.round(l * 100);
  return `${hh} ${ss}% ${ll}%`;
}

function mapBorderRadius(value: AppearanceConfig['borderRadius']): string {
  switch (value) {
    case 'rounded-none':
      return '0rem';
    case 'rounded-sm':
      return '0.125rem';
    case 'rounded-md':
      return '0.375rem';
    case 'rounded-lg':
      return '0.5rem';
    case 'rounded-xl':
    default:
      return '0.75rem';
  }
}
