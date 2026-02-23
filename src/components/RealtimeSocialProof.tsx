/**
 * 实时社会证明组件
 * 显示最近的用户活动，增加信任感和紧迫感
 */
import { useEffect, useState } from 'react';
import { CheckCircle, FileText, User } from 'lucide-react';

interface Activity {
  id: string;
  type: 'upload' | 'purchase' | 'analysis';
  user: string;
  location: string;
  time: string;
}

// 模拟活动数据
const mockActivities: Activity[] = [
  { id: '1', type: 'analysis', user: '张同学', location: '北京', time: '刚刚' },
  { id: '2', type: 'upload', user: '李同学', location: '上海', time: '1分钟前' },
  { id: '3', type: 'analysis', user: '王同学', location: '深圳', time: '2分钟前' },
  { id: '4', type: 'purchase', user: '陈同学', location: '杭州', time: '3分钟前' },
  { id: '5', type: 'upload', user: '刘同学', location: '广州', time: '5分钟前' },
  { id: '6', type: 'analysis', user: '赵同学', location: '成都', time: '6分钟前' },
  { id: '7', type: 'upload', user: '孙同学', location: '武汉', time: '8分钟前' },
  { id: '8', type: 'analysis', user: '周同学', location: '南京', time: '10分钟前' },
];

const activityConfig = {
  upload: {
    icon: FileText,
    color: 'text-blue-500',
    bgColor: 'bg-blue-50',
    text: '上传了简历',
  },
  analysis: {
    icon: CheckCircle,
    color: 'text-green-500',
    bgColor: 'bg-green-50',
    text: '完成了诊断',
  },
  purchase: {
    icon: User,
    color: 'text-brand-orange',
    bgColor: 'bg-orange-50',
    text: '升级了专业版',
  },
};

export function RealtimeSocialProof() {
  const [currentActivity, setCurrentActivity] = useState<Activity>(mockActivities[0]);
  const [isVisible, setIsVisible] = useState(false);
  const [activityIndex, setActivityIndex] = useState(0);

  useEffect(() => {
    // 延迟显示第一个通知
    const showTimer = setTimeout(() => {
      setIsVisible(true);
    }, 3000);

    return () => clearTimeout(showTimer);
  }, []);

  useEffect(() => {
    if (!isVisible) return;

    // 每 5-8 秒切换一个活动
    const interval = setInterval(() => {
      // 先隐藏
      setIsVisible(false);

      // 500ms 后显示下一个
      setTimeout(() => {
        setActivityIndex((prev) => (prev + 1) % mockActivities.length);
        setCurrentActivity(mockActivities[(activityIndex + 1) % mockActivities.length]);
        setIsVisible(true);
      }, 500);
    }, 6000);

    return () => clearInterval(interval);
  }, [isVisible, activityIndex]);

  const config = activityConfig[currentActivity.type];
  const Icon = config.icon;

  return (
    <div
      className={`fixed bottom-4 left-4 z-50 transition-all duration-500 transform ${
        isVisible ? 'translate-y-0 opacity-100' : 'translate-y-4 opacity-0'
      }`}
    >
      <div className="bg-white rounded-xl shadow-lg border border-gray-100 p-4 flex items-center gap-3 max-w-sm">
        <div className={`w-10 h-10 ${config.bgColor} rounded-full flex items-center justify-center flex-shrink-0`}>
          <Icon className={`w-5 h-5 ${config.color}`} />
        </div>
        <div className="flex-1 min-w-0">
          <p className="text-sm text-gray-900">
            <span className="font-medium">{currentActivity.user}</span>
            <span className="text-gray-500">（{currentActivity.location}）</span>
          </p>
          <p className="text-sm text-gray-600">
            {config.text}
            <span className="text-gray-400 ml-1">· {currentActivity.time}</span>
          </p>
        </div>
      </div>
    </div>
  );
}

// 今日统计组件
export function TodayStats() {
  const [stats, setStats] = useState({ users: 128, diagnoses: 342 });

  useEffect(() => {
    // 模拟实时增长的数字
    const interval = setInterval(() => {
      setStats((prev) => ({
        users: prev.users + Math.floor(Math.random() * 2),
        diagnoses: prev.diagnoses + Math.floor(Math.random() * 3),
      }));
    }, 30000); // 每30秒更新一次

    return () => clearInterval(interval);
  }, []);

  return (
    <div className="inline-flex items-center gap-2 bg-white/90 backdrop-blur-sm rounded-full px-4 py-2 shadow-sm border border-gray-100">
      <div className="flex items-center gap-1.5">
        <div className="w-2 h-2 bg-green-500 rounded-full animate-pulse" />
        <span className="text-sm text-gray-600">
          今日已有 <span className="font-semibold text-gray-900">{stats.users}</span> 位用户完成诊断
        </span>
      </div>
    </div>
  );
}
