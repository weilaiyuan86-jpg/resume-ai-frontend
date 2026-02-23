/**
 * 下一步提示组件
 * 在页面底部引导用户继续旅程
 */

import { Link } from 'react-router-dom';
import { ArrowRight, Lightbulb } from 'lucide-react';
import { Button } from '@/components/ui/button';

interface NextStepHintProps {
  title: string;
  description: string;
  buttonText: string;
  to: string;
  variant?: 'orange' | 'blue' | 'green' | 'purple';
}

const variantStyles = {
  orange: 'from-brand-orange/5 to-orange-50 border-brand-orange/20',
  blue: 'from-blue-50 to-blue-100/50 border-blue-200',
  green: 'from-green-50 to-green-100/50 border-green-200',
  purple: 'from-purple-50 to-purple-100/50 border-purple-200',
};

const buttonStyles = {
  orange: 'bg-brand-orange hover:bg-brand-orange/90 text-white',
  blue: 'bg-blue-600 hover:bg-blue-700 text-white',
  green: 'bg-green-600 hover:bg-green-700 text-white',
  purple: 'bg-purple-600 hover:bg-purple-700 text-white',
};

export function NextStepHint({ title, description, buttonText, to, variant = 'orange' }: NextStepHintProps) {
  return (
    <div className={`bg-gradient-to-r ${variantStyles[variant]} rounded-2xl p-6 border`}>
      <div className="flex flex-col md:flex-row items-start md:items-center justify-between gap-4">
        <div className="flex items-start gap-4">
          <div className="w-12 h-12 bg-white rounded-xl flex items-center justify-center shadow-sm flex-shrink-0">
            <Lightbulb className="w-6 h-6 text-brand-orange" />
          </div>
          <div>
            <h4 className="font-semibold text-gray-900">{title}</h4>
            <p className="text-sm text-gray-600 mt-1">{description}</p>
          </div>
        </div>
        <Link to={to}>
          <Button className={`${buttonStyles[variant]} gap-2 whitespace-nowrap`}>
            {buttonText}
            <ArrowRight className="w-4 h-4" />
          </Button>
        </Link>
      </div>
    </div>
  );
}

/**
 * 页面底部工具推荐
 */
interface ToolRecommendationProps {
  tools: {
    name: string;
    path: string;
    icon: React.ComponentType<{ className?: string }>;
    color: string;
  }[];
}

export function ToolRecommendation({ tools }: ToolRecommendationProps) {
  return (
    <div className="mt-12 pt-12 border-t border-gray-100">
      <p className="text-center text-gray-500 text-sm mb-6">更多求职工具</p>
      <div className="flex flex-wrap justify-center gap-4">
        {tools.map((tool) => (
          <Link
            key={tool.name}
            to={tool.path}
            className="flex items-center gap-2 px-4 py-2 bg-white rounded-xl border border-gray-200 hover:border-brand-orange hover:shadow-md transition-all"
          >
            <div className={`w-8 h-8 ${tool.color} rounded-lg flex items-center justify-center`}>
              <tool.icon className="w-4 h-4 text-white" />
            </div>
            <span className="font-medium text-gray-900 text-sm">{tool.name}</span>
          </Link>
        ))}
      </div>
    </div>
  );
}
