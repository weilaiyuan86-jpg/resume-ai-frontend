/**
 * 简化支付流程组件
 * Simplified Checkout Component
 * 
 * 优化支付流程，减少步骤，提高转化率
 */

import { useState } from 'react';
import { useNavigate } from 'react-router-dom';
import { Check, CreditCard, Shield, Zap, Mail } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { RadioGroup, RadioGroupItem } from '@/components/ui/radio-group';
import { Label } from '@/components/ui/label';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
  DialogFooter,
} from '@/components/ui/dialog';

interface Plan {
  id: string;
  name: string;
  price: number;
  originalPrice?: number;
  period: 'month' | 'year';
  features: string[];
  popular?: boolean;
}

const plans: Plan[] = [
  {
    id: 'free',
    name: '免费版',
    price: 0,
    period: 'month',
    features: [
      '3 次 ATS 检测/月',
      '1 次 AI 润色/月',
      '基础模板',
      '社区支持',
    ],
  },
  {
    id: 'pro',
    name: '专业版',
    price: 19.9,
    originalPrice: 24.9,
    period: 'month',
    features: [
      '无限次 ATS 检测',
      '无限次 AI 润色',
      '所有模板',
      '优先支持',
      'PDF 导出',
      '详细报告',
    ],
    popular: true,
  },
  {
    id: 'pro-year',
    name: '专业版（年付）',
    price: 149,
    originalPrice: 298.8,
    period: 'year',
    features: [
      '所有专业版功能',
      '节省 50%',
      '免费升级',
      '专属客服',
    ],
    popular: true,
  },
  {
    id: 'student',
    name: '学生版',
    price: 9.9,
    period: 'month',
    features: [
      '所有专业版功能',
      '学生优惠 50%',
      '凭学生证验证',
      '毕业后自动转专业版',
    ],
  },
];

interface SimplifiedCheckoutProps {
  open?: boolean;
  onOpenChange?: (open: boolean) => void;
}

export function SimplifiedCheckout({ open = false, onOpenChange }: SimplifiedCheckoutProps) {
  const navigate = useNavigate();
  const [selectedPlan, setSelectedPlan] = useState('pro');
  const [paymentMethod, setPaymentMethod] = useState('card');
  const [isProcessing, setIsProcessing] = useState(false);

  const currentPlan = plans.find(p => p.id === selectedPlan);

  const handleCheckout = async () => {
    setIsProcessing(true);
    try {
      // 模拟支付流程
      await new Promise(resolve => setTimeout(resolve, 2000));
      
      // 实际项目中调用支付 API
      // const response = await fetch('/api/payment/checkout', {
      //   method: 'POST',
      //   body: JSON.stringify({ planId: selectedPlan, paymentMethod }),
      // });
      
      // 支付成功
      navigate('/payment-success');
    } catch (error) {
      console.error('Payment failed:', error);
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="text-2xl">选择适合你的套餐</DialogTitle>
          <DialogDescription>
            简单 3 步，立即解锁所有功能
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          {/* 步骤指示器 */}
          <div className="flex items-center justify-center gap-4">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-brand-orange text-white flex items-center justify-center font-semibold">
                1
              </div>
              <span className="text-sm font-medium">选择套餐</span>
            </div>
            <div className="w-12 h-px bg-gray-200" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold">
                2
              </div>
              <span className="text-sm text-gray-500">选择支付方式</span>
            </div>
            <div className="w-12 h-px bg-gray-200" />
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-gray-200 text-gray-600 flex items-center justify-center font-semibold">
                3
              </div>
              <span className="text-sm text-gray-500">完成支付</span>
            </div>
          </div>

          {/* 套餐选择 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">1. 选择套餐</h3>
            <RadioGroup value={selectedPlan} onValueChange={setSelectedPlan} className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {plans.map((plan) => (
                <Label
                  key={plan.id}
                  className={`relative flex flex-col p-4 rounded-xl border-2 cursor-pointer transition-all ${
                    selectedPlan === plan.id
                      ? 'border-brand-orange bg-orange-50'
                      : 'border-gray-200 hover:border-gray-300'
                  } ${plan.popular ? 'ring-2 ring-brand-orange ring-offset-2' : ''}`}
                >
                  {plan.popular && (
                    <div className="absolute -top-3 left-1/2 -translate-x-1/2 bg-brand-orange text-white text-xs px-3 py-1 rounded-full font-medium">
                      最受欢迎
                    </div>
                  )}
                  <RadioGroupItem value={plan.id} className="sr-only" />
                  <div className="flex-1">
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-semibold">{plan.name}</span>
                      {plan.originalPrice && (
                        <span className="text-xs text-gray-500 line-through">
                          ${plan.originalPrice}
                        </span>
                      )}
                    </div>
                    <div className="text-3xl font-bold text-brand-orange mb-3">
                      ${plan.price}
                      <span className="text-sm text-gray-500 font-normal">
                        /{plan.period === 'month' ? '月' : '年'}
                      </span>
                    </div>
                    <ul className="space-y-1">
                      {plan.features.map((feature, i) => (
                        <li key={i} className="flex items-center gap-2 text-sm">
                          <Check className="w-4 h-4 text-green-500 flex-shrink-0" />
                          <span>{feature}</span>
                        </li>
                      ))}
                    </ul>
                  </div>
                </Label>
              ))}
            </RadioGroup>
          </div>

          {/* 支付方式 */}
          <div>
            <h3 className="text-lg font-semibold mb-4">2. 选择支付方式</h3>
            <RadioGroup value={paymentMethod} onValueChange={setPaymentMethod} className="grid grid-cols-3 gap-3">
              <Label className="relative flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer hover:border-gray-300">
                <RadioGroupItem value="card" className="sr-only" />
                <CreditCard className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">信用卡</span>
              </Label>
              <Label className="relative flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer hover:border-gray-300">
                <RadioGroupItem value="paypal" className="sr-only" />
                <Shield className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">PayPal</span>
              </Label>
              <Label className="relative flex flex-col items-center p-4 rounded-xl border-2 cursor-pointer hover:border-gray-300">
                <RadioGroupItem value="alipay" className="sr-only" />
                <Zap className="w-8 h-8 mb-2" />
                <span className="text-sm font-medium">支付宝</span>
              </Label>
            </RadioGroup>
          </div>

          {/* 保障说明 */}
          <div className="bg-blue-50 border border-blue-200 rounded-xl p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Shield className="w-5 h-5 text-blue-600" />
              <span className="text-sm font-medium text-blue-900">安全支付保障</span>
            </div>
            <ul className="text-xs text-blue-700 space-y-1 ml-7">
              <li>• 256 位 SSL 加密保护</li>
              <li>• 7 天无理由退款保证</li>
              <li>• 随时取消订阅</li>
              <li>• 自动发送发票到邮箱</li>
            </ul>
          </div>

          {/* 总结 */}
          <div className="bg-gray-50 rounded-xl p-4">
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">套餐</span>
              <span className="font-medium">{currentPlan?.name}</span>
            </div>
            <div className="flex items-center justify-between mb-2">
              <span className="text-sm text-gray-600">周期</span>
              <span className="font-medium">{currentPlan?.period === 'month' ? '月付' : '年付'}</span>
            </div>
            {currentPlan?.originalPrice && (
              <div className="flex items-center justify-between mb-2 text-green-600">
                <span className="text-sm">节省</span>
                <span className="font-medium">${(currentPlan.originalPrice - currentPlan.price).toFixed(2)}</span>
              </div>
            )}
            <div className="border-t pt-2 mt-2 flex items-center justify-between">
              <span className="text-lg font-semibold">总计</span>
              <span className="text-2xl font-bold text-brand-orange">
                ${currentPlan?.price}
                <span className="text-sm text-gray-500 font-normal">
                  /{currentPlan?.period === 'month' ? '月' : '年'}
                </span>
              </span>
            </div>
          </div>
        </div>

        <DialogFooter className="gap-2">
          <Button
            variant="outline"
            onClick={() => onOpenChange?.(false)}
            disabled={isProcessing}
          >
            稍后再说
          </Button>
          <Button
            className="bg-brand-orange hover:bg-brand-orange/90"
            onClick={handleCheckout}
            disabled={isProcessing}
          >
            {isProcessing ? (
              <>
                <span className="animate-spin mr-2">⏳</span>
                处理中...
              </>
            ) : (
              <>
                <Mail className="w-4 h-4 mr-2" />
                立即支付 - ${currentPlan?.price}
              </>
            )}
          </Button>
        </DialogFooter>
      </DialogContent>
    </Dialog>
  );
}

export default SimplifiedCheckout;
