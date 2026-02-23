import { useNavigate } from 'react-router-dom';
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from '@/components/ui/dialog';
import { Button } from '@/components/ui/button';
import {
  Sparkles,
  FileText,
  Cloud,
  History,
  Crown,
  X,
  ChevronRight,
} from 'lucide-react';

interface UpgradePromptDialogProps {
  open: boolean;
  onClose: () => void;
  featureName: string;
  remainingUsage?: number;
}

const features = [
  {
    icon: Sparkles,
    title: 'AI润色无限次',
    description: '智能优化您的简历内容',
  },
  {
    icon: FileText,
    title: 'PDF无水印导出',
    description: '专业格式，直接投递',
  },
  {
    icon: Cloud,
    title: '云端同步',
    description: '随时随地访问您的简历',
  },
  {
    icon: History,
    title: '历史版本',
    description: '随时回溯，安心编辑',
  },
];

export function UpgradePromptDialog({
  open,
  onClose,
  featureName,
  remainingUsage,
}: UpgradePromptDialogProps) {
  const navigate = useNavigate();

  const handleUpgrade = () => {
    onClose();
    navigate('/pricing');
  };

  return (
    <Dialog open={open} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md p-0 overflow-hidden gap-0">
        {/* 顶部装饰条 */}
        <div className="h-1.5 bg-gradient-to-r from-brand-orange via-orange-400 to-brand-orange" />
        
        {/* 关闭按钮 */}
        <button
          onClick={onClose}
          className="absolute top-3 right-3 p-2 rounded-full text-muted-foreground/70 hover:text-muted-foreground hover:bg-muted/50 transition-all duration-200"
        >
          <X className="w-4 h-4" />
        </button>

        <div className="p-6">
          {/* 标题区域 */}
          <DialogHeader className="space-y-3">
            <div className="flex items-center justify-center">
              <div className="relative">
                <div className="absolute inset-0 bg-brand-orange/20 blur-xl rounded-full" />
                <div className="relative w-14 h-14 rounded-xl bg-gradient-to-br from-brand-orange to-orange-500 flex items-center justify-center shadow-lg shadow-brand-orange/25">
                  <Crown className="w-7 h-7 text-white" />
                </div>
              </div>
            </div>
            
            <DialogTitle className="text-center text-xl font-semibold text-foreground">
              解锁{featureName}功能
            </DialogTitle>
            
            <DialogDescription className="text-center text-muted-foreground leading-relaxed">
              当前功能需要专业版会员
              {remainingUsage !== undefined && remainingUsage > 0 && (
                <span className="block mt-1.5 text-sm">
                  剩余免费次数：<span className="font-medium text-brand-orange">{remainingUsage}</span> 次
                </span>
              )}
            </DialogDescription>
          </DialogHeader>

          {/* 功能列表 */}
          <div className="mt-6 grid grid-cols-2 gap-3">
            {features.map((feature) => (
              <div
                key={feature.title}
                className="group flex items-start gap-2.5 p-3 rounded-lg bg-muted/50 hover:bg-muted transition-colors duration-200"
              >
                <div className="flex-shrink-0 w-8 h-8 rounded-lg bg-brand-orange/10 flex items-center justify-center group-hover:bg-brand-orange/15 transition-colors duration-200">
                  <feature.icon className="w-4 h-4 text-brand-orange" />
                </div>
                <div className="min-w-0">
                  <p className="text-sm font-medium text-foreground">
                    {feature.title}
                  </p>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    {feature.description}
                  </p>
                </div>
              </div>
            ))}
          </div>

          {/* 定价信息 */}
          <div className="mt-6 flex items-center justify-center gap-2">
            <span className="text-3xl font-bold text-foreground">¥49</span>
            <span className="text-muted-foreground">/月</span>
            <span className="ml-2 px-2 py-0.5 text-xs font-medium bg-green-100 text-green-700 rounded-full">
              限时优惠
            </span>
          </div>

          {/* 按钮组 */}
          <div className="mt-6 space-y-3">
            <Button
              onClick={handleUpgrade}
              className="w-full h-11 bg-gradient-to-r from-brand-orange to-orange-500 hover:from-orange-600 hover:to-orange-500 text-white font-medium shadow-lg shadow-brand-orange/25 hover:shadow-brand-orange/40 transition-all duration-300 group"
            >
              <span>立即升级</span>
              <ChevronRight className="w-4 h-4 ml-1 group-hover:translate-x-0.5 transition-transform duration-200" />
            </Button>
            
            <Button
              variant="ghost"
              onClick={onClose}
              className="w-full h-10 text-muted-foreground hover:text-foreground hover:bg-muted/50 transition-colors duration-200"
            >
              继续使用免费版
            </Button>
          </div>

          {/* 底部提示 */}
          <p className="mt-4 text-center text-xs text-muted-foreground/80">
            升级即表示同意我们的服务条款和隐私政策
          </p>
        </div>
      </DialogContent>
    </Dialog>
  );
}

export default UpgradePromptDialog;
