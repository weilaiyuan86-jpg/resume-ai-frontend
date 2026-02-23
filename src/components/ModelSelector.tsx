/**
 * AI 模型选择器组件
 * AI Model Selector Component
 */

import { useState, useEffect } from 'react';
import { ChevronDown, Sparkles, Zap, Brain, Bot } from 'lucide-react';
import { Button } from '@/components/ui/button';
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu';
import { Badge } from '@/components/ui/badge';
import { cn } from '@/lib/utils';

export interface AIModel {
  id: string;
  name: string;
  provider: 'openai' | 'deepseek' | 'gemini' | 'anthropic';
  description: string;
  cost_per_1k_input: number;
  cost_per_1k_output: number;
  supports_stream: boolean;
  supports_json: boolean;
  max_tokens: number;
  recommended?: boolean;
  cost_hint: 'low' | 'medium' | 'high';
}

interface ModelSelectorProps {
  feature: 'ats' | 'polish' | 'interview' | 'cover_letter' | 'chat';
  value?: string;
  onChange: (modelId: string) => void;
  disabled?: boolean;
  className?: string;
}

// 提供商图标映射
const providerIcons = {
  openai: Sparkles,
  deepseek: Brain,
  gemini: Zap,
  anthropic: Bot,
};

// 提供商中文名
const providerNames = {
  openai: 'OpenAI',
  deepseek: 'DeepSeek',
  gemini: 'Google',
  anthropic: 'Anthropic',
};

// 成本标签
const costLabels = {
  low: { text: '经济', className: 'bg-green-100 text-green-700 dark:bg-green-900 dark:text-green-300' },
  medium: { text: '标准', className: 'bg-blue-100 text-blue-700 dark:bg-blue-900 dark:text-blue-300' },
  high: { text: '高级', className: 'bg-purple-100 text-purple-700 dark:bg-purple-900 dark:text-purple-300' },
};

export function ModelSelector({
  feature,
  value,
  onChange,
  disabled = false,
  className,
}: ModelSelectorProps) {
  const [models, setModels] = useState<AIModel[]>([]);
  const [loading, setLoading] = useState(true);
  const [selectedModel, setSelectedModel] = useState<AIModel | null>(null);

  // 获取可用模型列表
  useEffect(() => {
    const fetchModels = async () => {
      try {
        const response = await fetch(`/api/ai/models?feature=${feature}`);
        const data = await response.json();
        if (data.success) {
          setModels(data.data.models);
          // 如果有推荐模型且未选择，自动选择
          if (!value) {
            const recommended = data.data.models.find((m: AIModel) => m.recommended);
            if (recommended) {
              setSelectedModel(recommended);
              onChange(recommended.id);
            }
          }
        }
      } catch (error) {
        console.error('Failed to fetch models:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchModels();
  }, [feature, onChange, value]);

  // 根据 value 更新选中的模型
  useEffect(() => {
    if (value && models.length > 0) {
      const model = models.find(m => m.id === value);
      if (model) {
        setSelectedModel(model);
      }
    }
  }, [value, models]);

  const handleSelect = (model: AIModel) => {
    setSelectedModel(model);
    onChange(model.id);
  };

  if (loading) {
    return (
      <Button variant="outline" disabled className={cn('w-[200px]', className)}>
        <span className="animate-pulse">加载模型...</span>
      </Button>
    );
  }

  if (models.length === 0) {
    return (
      <Button variant="outline" disabled className={cn('w-[200px]', className)}>
        暂无可用模型
      </Button>
    );
  }

  const Icon = selectedModel ? providerIcons[selectedModel.provider] : Bot;

  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        <Button
          variant="outline"
          disabled={disabled}
          className={cn(
            'w-auto min-w-[200px] justify-between gap-2',
            className
          )}
        >
          <div className="flex items-center gap-2">
            <Icon className="h-4 w-4" />
            <span className="truncate">{selectedModel?.name || '选择模型'}</span>
            {selectedModel?.recommended && (
              <Badge variant="secondary" className="text-xs px-1 py-0">
                推荐
              </Badge>
            )}
          </div>
          <ChevronDown className="h-4 w-4 opacity-50" />
        </Button>
      </DropdownMenuTrigger>
      <DropdownMenuContent align="start" className="w-[320px]">
        <div className="px-2 py-1.5 text-sm font-semibold text-muted-foreground">
          选择 AI 模型
        </div>
        <DropdownMenuSeparator />
        {models.map((model) => {
          const ProviderIcon = providerIcons[model.provider];
          const costLabel = costLabels[model.cost_hint];
          
          return (
            <DropdownMenuItem
              key={model.id}
              onClick={() => handleSelect(model)}
              className={cn(
                'flex flex-col items-start gap-1 p-3 cursor-pointer',
                selectedModel?.id === model.id && 'bg-accent'
              )}
            >
              <div className="flex items-center justify-between w-full">
                <div className="flex items-center gap-2">
                  <ProviderIcon className="h-4 w-4 text-muted-foreground" />
                  <span className="font-medium">{model.name}</span>
                </div>
                <div className="flex items-center gap-1">
                  {model.recommended && (
                    <Badge variant="default" className="text-xs">
                      推荐
                    </Badge>
                  )}
                  <Badge variant="secondary" className={cn('text-xs', costLabel.className)}>
                    {costLabel.text}
                  </Badge>
                </div>
              </div>
              <p className="text-xs text-muted-foreground line-clamp-1">
                {model.description}
              </p>
              <div className="flex items-center gap-2 text-xs text-muted-foreground">
                <span>{providerNames[model.provider]}</span>
                <span>·</span>
                <span>${model.cost_per_1k_input}/1K tokens</span>
                {model.supports_stream && (
                  <>
                    <span>·</span>
                    <span className="text-green-600">流式</span>
                  </>
                )}
              </div>
            </DropdownMenuItem>
          );
        })}
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

export default ModelSelector;
