# AI 面试页面 API 集成指南

## 📋 概述

本文档说明如何将现有的 `AIInterview.tsx` 页面迁移到新的后端 API 系统。

---

## 🔧 需要修改的部分

### 1. 导入新的 API 客户端和 Hook

**在文件顶部添加：**

```typescript
// 添加在现有导入之后
import { interviewApi, type InterviewEvaluation } from '@/lib/interviewApi';
import { useSpeechRecognition } from '@/hooks/useSpeechRecognition';
import { useEntitlements } from '@/hooks/useEntitlements';
```

---

### 2. 替换语音识别 Hook

**原代码（约第 400 行）：**
```typescript
// 使用旧的 useSpeechRecognition
function useSpeechRecognition() {
  const [transcript, setTranscript] = useState('');
  // ... 旧实现
}
```

**替换为：**
```typescript
// 使用新的增强语音识别
const {
  transcript,
  isListening,
  isSupported,
  startListening,
  stopListening,
  resetTranscript,
  error,
  lang,
  setLang,
} = useSpeechRecognition({
  lang: selectedLanguage === 'zh' ? 'zh-CN' : 'en-US',
  continuous: true,
  interimResults: true,
  onResult: (text, isFinal) => {
    if (isFinal) {
      setTextAnswer(prev => prev + ' ' + text);
    }
  },
  onError: (error) => {
    toast.error(`语音识别错误：${error}`);
  },
});
```

---

### 3. 替换面试评估逻辑

**原代码（约第 1600 行）：**
```typescript
// 旧的本地评估
const generateReport = () => {
  const avgWpm = answers.reduce((sum, a) => sum + a.metrics.wpm, 0) / answers.length;
  const overallScore = Math.round(avgWpm / 150 * 100);
  // ... 简单规则生成
};
```

**替换为：**
```typescript
// 使用新的 AI 评估 API
const handleViewReport = async () => {
  setIsReportLoading(true);
  setReportError(null);

  try {
    // 1. 调用 AI 评估 API 生成综合报告
    const reportData = await interviewApi.report({
      answers: answers.map(a => ({
        questionId: a.questionId,
        question: interviewQuestions.find(q => q.id === a.questionId)?.question || '',
        answerText: a.transcript,
        duration: a.duration,
        wpm: a.metrics.wpm,
        metrics: a.metrics,
      })),
      category: selectedCategory,
      language: selectedLanguage === 'zh' ? 'zh' : 'en',
    });

    // 2. 设置报告状态
    setReportState({
      overallScore: reportData.overallScore,
      totalDuration: reportData.totalDuration,
      strengths: reportData.strengths,
      improvements: reportData.improvements,
      answers: reportData.answers,
      category: reportData.category,
    });

    // 3. 保存到后端历史
    await saveInterviewToHistory(reportData);

    // 4. 显示报告
    setShowReport(true);
  } catch (error) {
    console.error('生成报告失败:', error);
    setReportError('AI 评估服务暂时不可用，已使用本地评估结果');
    // 降级到本地评估
    const localReport = generateLocalReport();
    setReportState(localReport);
    setShowReport(true);
  } finally {
    setIsReportLoading(false);
  }
};

// 保存到历史
const saveInterviewToHistory = async (reportData: any) => {
  try {
    // 1. 保存会话
    const sessionResult = await interviewApi.saveSession({
      category: selectedCategory,
      mode: 'practice',
      overallScore: reportData.overallScore,
      totalDuration: reportData.totalDuration,
      questionsCount: answers.length,
      completed: true,
      metadata: {
        language: selectedLanguage,
      },
    });

    // 2. 保存回答详情
    await interviewApi.saveAnswers({
      sessionId: sessionResult.sessionId,
      answers: answers.map(a => ({
        questionId: a.questionId,
        question: interviewQuestions.find(q => q.id === a.questionId)?.question || '',
        answerText: a.transcript,
        duration: a.duration,
        wpm: a.metrics.wpm,
        metrics: a.metrics,
        evaluation: a.evaluation,
      })),
    });
  } catch (error) {
    console.error('保存历史记录失败:', error);
    // 不阻断用户流程
  }
};
```

---

### 4. 添加实时 AI 评估

**在回答完成后添加：**

```typescript
// 添加实时评估功能
const evaluateCurrentAnswer = async () => {
  const currentAnswer = answers[currentQuestionIndex];
  if (!currentAnswer || !currentAnswer.transcript) return;

  try {
    const question = interviewQuestions.find(q => q.id === currentAnswer.questionId);
    
    // 调用 AI 评估 API
    const evaluation = await interviewApi.evaluate({
      question: question?.question || '',
      answer: currentAnswer.transcript,
      category: selectedCategory,
      duration: currentAnswer.duration,
      wpm: currentAnswer.metrics.wpm,
      language: selectedLanguage === 'zh' ? 'zh' : 'en',
    });

    // 更新回答的评估结果
    setAnswers(prev => prev.map((a, i) => 
      i === currentQuestionIndex 
        ? { ...a, evaluation }
        : a
    ));

    // 显示评估反馈
    toast.success('AI 评估完成');

    // 生成追问问题
    if (evaluation.overallScore < 80) {
      const followUpData = await interviewApi.followUp({
        question: question?.question || '',
        answer: currentAnswer.transcript,
        completenessScore: evaluation.dimensionScores.contentCompleteness,
        depthScore: evaluation.dimensionScores.logicalStructure,
        language: selectedLanguage === 'zh' ? 'zh' : 'en',
      });

      if (followUpData.followUpQuestions.length > 0) {
        setFollowUpQuestions(followUpData.followUpQuestions);
        setShowFollowUpDialog(true);
      }
    }
  } catch (error) {
    console.error('实时评估失败:', error);
    // 静默失败，不影响主流程
  }
};
```

---

### 5. 会员权益检查

**在开始面试前添加：**

```typescript
// 添加权益检查
const { entitlements, checkEntitlement, recordUsage } = useEntitlements();

const startInterview = async (category: string = 'all') => {
  // 1. 检查 AI 面试权益
  const checkResult = await checkEntitlement('ai_interview');
  
  if (!checkResult.allowed && checkResult.limit !== -1) {
    // 显示升级对话框
    setShowUpgradeDialog(true);
    return;
  }

  // 2. 记录使用
  await recordUsage('ai_interview', 1, { category });

  // 3. 显示剩余次数
  if (checkResult.remaining !== -1 && checkResult.remaining <= 2) {
    toast.info(`本月剩余 AI 面试次数：${checkResult.remaining}`);
  }

  // 4. 开始面试
  setSelectedCategory(category);
  setInterviewStarted(true);
  setCurrentQuestionIndex(0);
};
```

---

### 6. 升级引导对话框

**添加组件：**

```typescript
// 在组件末尾添加升级对话框
{showUpgradeDialog && (
  <Dialog open={showUpgradeDialog} onOpenChange={setShowUpgradeDialog}>
    <DialogContent className="max-w-md">
      <DialogHeader>
        <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
          <Award className="w-8 h-8 text-primary" />
        </div>
        <DialogTitle className="text-center text-xl">AI 面试次数已用完</DialogTitle>
        <DialogDescription className="text-center pt-4">
          <div className="space-y-4">
            <p className="text-sm">
              免费版每月包含 <strong>5 次</strong> AI 面试
            </p>
            <div className="bg-muted rounded-lg p-4 space-y-2">
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">专业版：无限次 AI 面试</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">详细评分报告</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">进步追踪曲线</span>
              </div>
              <div className="flex items-center gap-2">
                <Check className="w-4 h-4 text-green-600" />
                <span className="text-sm">弱项分析</span>
              </div>
            </div>
            <div className="flex flex-col gap-3">
              <Button 
                onClick={() => navigate('/pricing')} 
                className="w-full"
              >
                立即升级 - $19.9/月
              </Button>
              <Button 
                variant="outline" 
                onClick={() => setShowUpgradeDialog(false)}
                className="w-full"
              >
                下次再说
              </Button>
            </div>
          </div>
        </DialogDescription>
      </DialogHeader>
    </DialogContent>
  </Dialog>
);
```

---

### 7. 添加历史入口

**在页面 Header 添加：**

```typescript
// 在 Header 区域添加历史入口
<header className="border-b border-border bg-card">
  <div className="max-w-6xl mx-auto px-4 py-4 flex items-center justify-between">
    <Link to="/" className="flex items-center gap-2">
      <ArrowLeft className="w-5 h-5 text-muted-foreground" />
      <span className="text-muted-foreground">返回首页</span>
    </Link>
    <h1 className="text-xl font-semibold">AI 面试模拟</h1>
    <div className="flex items-center gap-4">
      <Link to="/ai-interview/history">
        <Button variant="outline" size="sm" className="gap-2">
          <FileText className="w-4 h-4" />
          面试历史
        </Button>
      </Link>
    </div>
  </div>
</header>
```

---

### 8. 添加评估维度展示

**在报告页面添加：**

```typescript
// 在报告展示区域添加维度评分
{reportState && (
  <div className="space-y-6">
    {/* 整体评分 */}
    <div className="text-center">
      <div className="text-6xl font-bold mb-2">
        <span className={getScoreColor(reportState.overallScore)}>
          {reportState.overallScore}
        </span>
        <span className="text-2xl text-muted-foreground">/100</span>
      </div>
      <Badge className={getScoreBadge(reportState.overallScore)}>
        {getScoreLabel(reportState.overallScore)}
      </Badge>
    </div>

    {/* 维度评分 */}
    <Card>
      <CardHeader>
        <CardTitle>维度评分</CardTitle>
      </CardHeader>
      <CardContent>
        <div className="grid grid-cols-5 gap-4">
          {Object.entries(reportState.dimensionScores || {}).map(([key, value]) => (
            <div key={key} className="text-center">
              <div className="text-2xl font-bold mb-1">
                <span className={getScoreColor(value)}>{value}</span>
              </div>
              <div className="text-xs text-muted-foreground">
                {getDimensionName(key)}
              </div>
            </div>
          ))}
        </div>
      </CardContent>
    </Card>

    {/* 优点和改进 */}
    <div className="grid md:grid-cols-2 gap-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-green-600 flex items-center gap-2">
            <CheckCircle className="w-5 h-5" />
            优点
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {reportState.strengths.map((strength, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="text-green-600 mt-0.5">✓</span>
                <span>{strength}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-blue-600 flex items-center gap-2">
            <Lightbulb className="w-5 h-5" />
            改进建议
          </CardTitle>
        </CardHeader>
        <CardContent>
          <ul className="space-y-2">
            {reportState.improvements.map((improvement, i) => (
              <li key={i} className="flex items-start gap-2 text-sm">
                <span className="text-blue-600 mt-0.5">💡</span>
                <span>{improvement}</span>
              </li>
            ))}
          </ul>
        </CardContent>
      </Card>
    </div>
  </div>
)}

// 辅助函数
const getDimensionName = (key: string): string => {
  const names: Record<string, string> = {
    contentCompleteness: '内容完整性',
    logicalStructure: '逻辑结构',
    clarity: '表达清晰度',
    confidence: '自信度',
    relevance: '相关性',
  };
  return names[key] || key;
};
```

---

## 📊 完整修改清单

### 必须修改
- [ ] 导入新的 API 客户端和 Hook
- [ ] 替换语音识别 Hook
- [ ] 替换面试评估逻辑
- [ ] 添加会员权益检查
- [ ] 添加保存到历史功能

### 推荐修改
- [ ] 添加实时 AI 评估
- [ ] 添加升级引导对话框
- [ ] 添加历史入口链接
- [ ] 添加维度评分展示
- [ ] 添加追问功能

### 可选修改
- [ ] 添加面试官角色选择
- [ ] 添加面试模式选择
- [ ] 添加视频面试支持
- [ ] 添加社交分享功能

---

## 🔍 测试检查清单

### 功能测试
- [ ] 语音识别正常工作（中英文）
- [ ] AI 评估返回结果
- [ ] 报告生成成功
- [ ] 历史记录保存成功
- [ ] 统计数据更新

### 权益测试
- [ ] 免费版限制次数正确
- [ ] 专业版无限次
- [ ] 升级引导显示正确

### 错误处理
- [ ] API 失败降级到本地评估
- [ ] 语音识别失败提示
- [ ] Token 过期跳转登录

---

## 📝 注意事项

1. **向后兼容**：保留本地评估逻辑作为降级方案
2. **错误处理**：所有 API 调用都要有 try-catch
3. **用户体验**：API 调用时显示加载状态
4. **性能优化**：使用 React Query 缓存数据

---

**更新时间：** 2026-02-22  
**版本：** v2.0.0
