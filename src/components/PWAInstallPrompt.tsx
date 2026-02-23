/**
 * PWA 安装提示组件
 * 提供 App 安装引导
 */

import { useState, useEffect } from 'react';
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription, DialogFooter } from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import { Download, Smartphone, CheckCircle } from 'lucide-react';

interface BeforeInstallPromptEvent extends Event {
  prompt: () => Promise<void>;
  userChoice: Promise<{ outcome: 'accepted' | 'dismissed' }>;
}

export function PWAInstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState<BeforeInstallPromptEvent | null>(null);
  const [showPrompt, setShowPrompt] = useState(false);
  const [installed, setInstalled] = useState(false);

  useEffect(() => {
    // 检查是否已安装
    if (window.matchMedia('(display-mode: standalone)').matches) {
      requestAnimationFrame(() => setInstalled(true));
      return;
    }

    // 检查是否从主屏幕启动（iOS Safari）
    const iosNavigator = navigator as Navigator & { standalone?: boolean };
    if (iosNavigator.standalone === true) {
      requestAnimationFrame(() => setInstalled(true));
      return;
    }

    // 监听 beforeinstallprompt 事件
    const handleBeforeInstallPrompt = (e: Event) => {
      e.preventDefault();
      console.log('[PWA] beforeinstallprompt event fired');
      setDeferredPrompt(e as BeforeInstallPromptEvent);
      
      // 延迟显示安装提示，提升用户体验
      setTimeout(() => {
        setShowPrompt(true);
      }, 5000);
    };

    window.addEventListener('beforeinstallprompt', handleBeforeInstallPrompt);

      // 监听安装成功
      const handleInstalled = () => {
        console.log('[PWA] App installed successfully');
        requestAnimationFrame(() => {
          setInstalled(true);
          setShowPrompt(false);
          setDeferredPrompt(null);
        });
      };

      window.addEventListener('appinstalled', handleInstalled);

    return () => {
      window.removeEventListener('beforeinstallprompt', handleBeforeInstallPrompt);
      window.removeEventListener('appinstalled', handleInstalled);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) {
      console.log('[PWA] No install prompt available');
      return;
    }

    try {
      // 显示安装提示
      await deferredPrompt.prompt();
      
      // 等待用户响应
      const { outcome } = await deferredPrompt.userChoice;
      console.log('[PWA] User response to install prompt:', outcome);
      
      if (outcome === 'accepted') {
        console.log('[PWA] User accepted the install prompt');
      } else {
        console.log('[PWA] User dismissed the install prompt');
      }
      
      // 清除提示
      setDeferredPrompt(null);
      setShowPrompt(false);
    } catch (error) {
      console.error('[PWA] Install prompt failed:', error);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    // 记录用户选择，30 天内不再显示
    localStorage.setItem('pwa-install-dismissed', Date.now().toString());
  };

  // 检查用户是否已关闭过提示
  useEffect(() => {
    const dismissed = localStorage.getItem('pwa-install-dismissed');
    if (dismissed) {
      const dismissedTime = parseInt(dismissed);
      const thirtyDays = 30 * 24 * 60 * 60 * 1000;
      
      if (Date.now() - dismissedTime < thirtyDays) {
        window.setTimeout(() => {
          setShowPrompt(false);
        }, 0);
        return;
      }
      
      localStorage.removeItem('pwa-install-dismissed');
    }
  }, []);

  if (installed || !showPrompt) {
    return null;
  }

  return (
    <Dialog open={showPrompt} onOpenChange={setShowPrompt}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
            <Smartphone className="w-8 h-8 text-primary" />
          </div>
          <DialogTitle className="text-center text-xl">
            安装 EvalShare 应用
          </DialogTitle>
          <DialogDescription className="text-center">
            将 EvalShare 安装到主屏幕，快速访问所有功能
          </DialogDescription>
        </DialogHeader>
        
        <div className="space-y-4 py-4">
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-sm">离线访问已缓存的页面</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-sm">更快的加载速度</span>
          </div>
          <div className="flex items-center gap-3 p-3 bg-muted/50 rounded-lg">
            <CheckCircle className="w-5 h-5 text-green-600 flex-shrink-0" />
            <span className="text-sm">接收面试和投递通知</span>
          </div>
        </div>

        <DialogFooter className="flex-col sm:flex-row gap-2">
          <Button
            variant="outline"
            onClick={handleDismiss}
            className="sm:flex-1"
          >
            下次再说
          </Button>
          <Button
            onClick={handleInstall}
            className="sm:flex-1"
          >
            <Download className="w-4 h-4 mr-2" />
            立即安装
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default PWAInstallPrompt;
