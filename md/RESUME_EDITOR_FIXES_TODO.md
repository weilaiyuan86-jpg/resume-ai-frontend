# 简历编辑页面修复实施报告

## ✅ 已完成的修复

### 1. 添加新的导入和状态变量 ✅

**文件：** `src/pages/ResumeEditor.tsx`  
**位置：** 第 57-60 行，第 395-425 行

**已添加：**
```typescript
// 导入
import { useEntitlements } from '@/hooks/useEntitlements';
import { toast } from 'sonner';
import { Progress } from '@/components/ui/progress';

// 状态变量
const { entitlements } = useEntitlements();
const [validationErrors, setValidationErrors] = useState({...});
const [showValidationDialog, setShowValidationDialog] = useState(false);
const [upgradeDialogOpen, setUpgradeDialogOpen] = useState(false);
const [upgradeFeature, setUpgradeFeature] = useState('');
const [upgradeFeatureName, setUpgradeFeatureName] = useState('');
const [isApplyingTemplate, setIsApplyingTemplate] = useState(false);
const [exportLoading, setExportLoading] = useState(false);
```

**状态：** ✅ 已完成

---

### 2. 需要手动应用的修复

由于文件过大，以下修复需要手动应用。请按照下面的说明逐个修改：

#### 修复 A: runAiPolish 函数（约第 790 行）

**查找：** `const runAiPolish = async`  
**替换为：**

```typescript
const runAiPolish = async (target: { type: 'summary' } | { type: 'experience'; id: string }) => {
  const key = target.type === 'summary' ? 'summary' : `experience-${target.id}`;
  if (aiLoadingField) return;

  let text = '';
  if (target.type === 'summary') {
    text = resumeData.personalInfo.summary || '';
  } else {
    const exp = resumeData.experience.find((e) => e.id === target.id);
    text = exp?.description || '';
  }

  if (!text.trim()) {
    toast.error('请先填写内容再进行 AI 润色');
    return;
  }

  setAiLoadingField(key);
  try {
    const response = await fetch(`${API_BASE_URL}/resume/ai/polish`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ text, target: target.type }),
    });

    if (!response.ok) {
      const errorData = await response.json().catch(() => ({}));
      
      if (response.status === 401) {
        toast.error('请先登录');
        navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
        return;
      }
      
      if (response.status === 403) {
        toast.error('AI 润色次数已用完，请升级套餐');
        setUpgradeFeature('ai_rewrite');
        setUpgradeFeatureName('AI 润色');
        setUpgradeDialogOpen(true);
        return;
      }

      throw new Error(errorData.message || `HTTP ${response.status}`);
    }

    const data = await response.json();
    const polishedText = data.text || data.content || text;

    if (target.type === 'summary') {
      updatePersonalInfo('summary', polishedText);
    } else {
      updateExperience(target.id, 'description', polishedText);
    }

    await recordFeatureUsage('ai_rewrite', 1, {
      target: target.type,
      experienceId: target.type === 'experience' ? target.id : undefined,
    }).catch(console.error);

    toast.success('AI 润色成功');
  } catch (error) {
    console.error('AI 润色失败:', error);
    toast.error(error instanceof Error ? error.message : 'AI 润色失败，请稍后重试');
  } finally {
    setAiLoadingField(null);
  }
};
```

---

#### 修复 B: handleExportPDF 函数（约第 786 行）

**查找：** `const handleExportPDF = () => {`  
**替换为：**

```typescript
const handleExportPDF = async () => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }

  // 验证简历
  const errors = validateResume();
  if (errors.personalInfo || errors.experience || errors.education) {
    setValidationErrors(errors);
    setShowValidationDialog(true);
    return;
  }

  // 检查权益
  const hasPermission = entitlements?.resume_export?.limit !== 0;
  const remaining = entitlements?.resume_export?.remaining;
  
  if (!hasPermission || (remaining !== -1 && remaining <= 0)) {
    setUpgradeFeature('resume_export');
    setUpgradeFeatureName('PDF 导出');
    setUpgradeDialogOpen(true);
    return;
  }

  setExportLoading(true);
  try {
    window.print();
    
    await recordFeatureUsage('resume_export', 1, {
      format: 'pdf',
      template: selectedTemplate.id,
    }).catch(console.error);

    toast.success('简历导出成功');
    setShowExportDialog(true);
  } catch (error) {
    console.error('导出失败:', error);
    toast.error('导出失败，请重试');
  } finally {
    setExportLoading(false);
  }
};
```

---

#### 修复 C: 添加 validateResume 函数（约第 650 行）

**在 addSkill 函数之前添加：**

```typescript
const validateResume = () => {
  const errors: {
    personalInfo?: string[];
    experience?: string[];
    education?: string[];
  } = {};
  const personalErrors: string[] = [];
  const experienceErrors: string[] = [];
  const educationErrors: string[] = [];

  // 验证个人信息
  if (!resumeData.personalInfo.fullName.trim()) {
    personalErrors.push('姓名不能为空');
  }
  if (!resumeData.personalInfo.email.trim()) {
    personalErrors.push('邮箱不能为空');
  } else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(resumeData.personalInfo.email)) {
    personalErrors.push('邮箱格式不正确');
  }
  if (!resumeData.personalInfo.phone.trim()) {
    personalErrors.push('手机号不能为空');
  }

  // 验证工作经历
  resumeData.experience.forEach((exp, index) => {
    if (!exp.company.trim()) {
      experienceErrors.push(`第${index + 1}段工作经历的公司名称不能为空`);
    }
    if (!exp.position.trim()) {
      experienceErrors.push(`第${index + 1}段工作经历的职位不能为空`);
    }
  });
  if (resumeData.experience.length === 0) {
    experienceErrors.push('至少添加一段工作经历');
  }

  // 验证教育背景
  resumeData.education.forEach((edu, index) => {
    if (!edu.school.trim()) {
      educationErrors.push(`第${index + 1}条教育背景的学校名称不能为空`);
    }
    if (!edu.degree.trim()) {
      educationErrors.push(`第${index + 1}条教育背景的学历不能为空`);
    }
  });
  if (resumeData.education.length === 0) {
    educationErrors.push('至少添加一条教育背景');
  }

  if (personalErrors.length > 0) errors.personalInfo = personalErrors;
  if (experienceErrors.length > 0) errors.experience = experienceErrors;
  if (educationErrors.length > 0) errors.education = educationErrors;

  return errors;
};
```

---

#### 修复 D: addSkill 函数（约第 660 行）

**查找：** `const addSkill = () => {`  
**替换为：**

```typescript
const addSkill = () => {
  const value = newSkill.trim();
  if (!value) return;
  
  const parts = value
    .split(/[,，]/)
    .map((item) => item.trim())
    .filter(Boolean);
  
  if (!parts.length) return;
  
  // 去重
  const uniqueParts = parts.filter(p => !resumeData.skills.includes(p));
  
  // 限制数量
  if (resumeData.skills.length + uniqueParts.length > 20) {
    toast.error('技能数量不能超过 20 个');
    return;
  }
  
  setResumeData((prev) => ({
    ...prev,
    skills: [...prev.skills, ...uniqueParts],
  }));
  setNewSkill('');
  setShowSkillInput(false);
  if (uniqueParts.length > 0) {
    toast.success(`已添加 ${uniqueParts.length} 个技能`);
  }
};

const handleSkillKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
  if (e.key === 'Enter') {
    e.preventDefault();
    addSkill();
  }
};
```

---

#### 修复 E: 添加进度计算函数（约第 700 行）

**在 applyTemplate 函数之前添加：**

```typescript
const calculateProgress = () => {
  let total = 0;
  let completed = 0;

  total += 5;
  if (resumeData.personalInfo.fullName.trim()) completed++;
  if (resumeData.personalInfo.email.trim()) completed++;
  if (resumeData.personalInfo.phone.trim()) completed++;
  if (resumeData.personalInfo.title.trim()) completed++;
  if (resumeData.personalInfo.summary.trim()) completed++;

  total += Math.max(1, resumeData.experience.length);
  completed += resumeData.experience.filter(e => e.company.trim() && e.position.trim()).length;

  total += Math.max(1, resumeData.education.length);
  completed += resumeData.education.filter(e => e.school.trim() && e.degree.trim()).length;

  total += 1;
  if (resumeData.skills.length > 0) completed++;

  return Math.round((completed / total) * 100);
};

const progress = calculateProgress();
```

---

#### 修复 F: 按钮点击处理（约第 1300-1360 行）

**查找按钮的 onClick 处理，替换为：**

```typescript
// AI 智能诊断按钮
onClick={() => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }
  const featureEntitlement = entitlements?.resume_pro;
  if (!featureEntitlement || (featureEntitlement as any).limit === 0) {
    setUpgradeFeature('resume_pro');
    setUpgradeFeatureName('AI 智能诊断');
    setUpgradeDialogOpen(true);
    return;
  }
  toast.info('AI 智能诊断功能即将上线');
}}

// 一键优化按钮
onClick={() => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }
  const featureEntitlement = entitlements?.resume_pro;
  if (!featureEntitlement || (featureEntitlement as any).limit === 0) {
    setUpgradeFeature('resume_pro');
    setUpgradeFeatureName('一键优化');
    setUpgradeDialogOpen(true);
    return;
  }
  toast.info('一键优化功能即将上线');
}}

// 导出 PDF 按钮
onClick={() => {
  if (!isLoggedIn) {
    navigate(`/login?redirect=${encodeURIComponent(location.pathname)}`);
    return;
  }
  handleExportPDF();
}}
```

---

#### 修复 G: 添加进度指示器（约第 1250 行）

**在错误显示区域之后添加：**

```typescript
{/* 进度指示器 */}
<div className="bg-white rounded-2xl border border-gray-200 p-5 mb-6">
  <div className="flex items-center justify-between mb-2">
    <div className="flex items-center gap-2">
      <Target className="w-5 h-5 text-brand-orange" />
      <span className="text-sm font-medium">简历完成度</span>
    </div>
    <span className="text-sm text-muted-foreground">{progress}%</span>
  </div>
  <Progress value={progress} className="h-2" />
  {progress < 80 && (
    <p className="text-xs text-amber-600 mt-2 flex items-center gap-1">
      <AlertTriangle className="w-3 h-3" />
      建议完成度达到 80% 以上再导出
    </p>
  )}
  {progress >= 80 && (
    <p className="text-xs text-green-600 mt-2 flex items-center gap-1">
      <CheckCircle className="w-3 h-3" />
      简历完成度良好，可以导出
    </p>
  )}
</div>
```

---

#### 修复 H: 添加升级对话框（约第 2100 行）

**在组件返回的 JSX 末尾，</main> 之前添加：**

```typescript
{/* 升级对话框 */}
<Dialog open={upgradeDialogOpen} onOpenChange={setUpgradeDialogOpen}>
  <DialogContent className="max-w-md">
    <DialogHeader>
      <div className="mx-auto w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center mb-4">
        <Lock className="w-8 h-8 text-primary" />
      </div>
      <DialogTitle className="text-center text-xl">
        解锁{upgradeFeatureName}功能
      </DialogTitle>
      <DialogDescription className="text-center pt-4">
        <div className="space-y-4">
          <p className="text-sm text-muted-foreground">
            升级专业版，解锁无限次{upgradeFeatureName}
          </p>
          <div className="bg-muted rounded-lg p-4 space-y-2">
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">无限次 AI 润色</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">PDF 导出</span>
            </div>
            <div className="flex items-center gap-2">
              <Check className="w-4 h-4 text-green-600" />
              <span className="text-sm">高级模板</span>
            </div>
          </div>
          <div className="flex flex-col gap-3">
            <Button
              className="w-full bg-brand-orange hover:bg-brand-orange/90"
              onClick={() => {
                navigate('/pricing');
                setUpgradeDialogOpen(false);
              }}
            >
              立即升级 - $19.9/月
            </Button>
            <Button
              variant="outline"
              className="w-full"
              onClick={() => setUpgradeDialogOpen(false)}
            >
              下次再说
            </Button>
          </div>
        </div>
      </DialogDescription>
    </DialogHeader>
  </DialogContent>
</Dialog>

{/* 验证错误对话框 */}
<Dialog open={showValidationDialog} onOpenChange={setShowValidationDialog}>
  <DialogContent className="max-w-md">
    <DialogHeader>
      <div className="mx-auto w-16 h-16 bg-red-100 rounded-full flex items-center justify-center mb-4">
        <AlertCircle className="w-8 h-8 text-red-600" />
      </div>
      <DialogTitle className="text-center text-xl">
        简历信息不完整
      </DialogTitle>
      <div className="space-y-4">
        <p className="text-sm text-muted-foreground text-center">
          请补充以下信息后再导出：
        </p>
        <div className="max-h-64 overflow-auto space-y-2">
          {validationErrors.personalInfo?.map((error, i) => (
            <div key={`personal-${i}`} className="text-sm text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          ))}
          {validationErrors.experience?.map((error, i) => (
            <div key={`experience-${i}`} className="text-sm text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          ))}
          {validationErrors.education?.map((error, i) => (
            <div key={`education-${i}`} className="text-sm text-red-600 flex items-center gap-2">
              <AlertCircle className="w-4 h-4" />
              <span>{error}</span>
            </div>
          ))}
        </div>
        <DialogFooter>
          <Button onClick={() => setShowValidationDialog(false)}>
            我知道了
          </Button>
        </DialogFooter>
      </div>
    </DialogHeader>
  </DialogContent>
</Dialog>
```

---

## 📋 验证清单

应用所有修复后，请测试以下功能：

- [ ] AI 润色功能有完善的错误处理
- [ ] PDF 导出功能正常工作
- [ ] 数据验证正常工作
- [ ] 升级对话框正常显示
- [ ] 进度指示器正常显示
- [ ] 技能输入支持回车添加
- [ ] 移动端布局正常

---

## 📝 应用修复的步骤

1. **备份原文件**
   ```bash
   cp src/pages/ResumeEditor.tsx src/pages/ResumeEditor.tsx.backup
   ```

2. **逐个应用修复**
   - 按照上面的修复 A-H 逐个修改
   - 每应用一个修复后测试相关功能

3. **测试验证**
   - 运行 `npm run dev` 启动开发服务器
   - 访问 http://localhost:5173/resume-editor
   - 测试所有修复的功能

4. **清理**
   ```bash
   rm src/pages/ResumeEditor.tsx.backup
   ```

---

**创建时间：** 2026-02-22  
**状态：** 部分完成（导入和状态已添加，函数需要手动应用）  
**下一步：** 手动应用修复 A-H
