# 会员权益系统实施指南

## 概述

已更新会员权益系统，基于竞品分析优化了中英文两套配置，并明确区分了自研功能和需第三方对接的功能。

---

## 📊 权益配置概览

### 自研功能（已实现）

| 分类 | 功能 | 中文名 | 英文名 | 说明 |
|------|------|--------|--------|------|
| **简历工具** | ats_check | ATS简历检测 | ATS Resume Check | AI分析简历与岗位匹配度 |
| | ai_polish | AI智能润色 | AI Resume Polish | STAR法则优化 |
| | ai_generation | AI简历生成 | AI Resume Generator | 从零生成简历 |
| | resume_storage | 简历存储 | Resume Storage | 云端版本管理 |
| | resume_export | 简历导出 | Resume Export | PDF/Word导出 |
| | template_access | 高级模板 | Premium Templates | 15+行业模板 |
| | keyword_analysis | 关键词分析 | Keyword Analysis | JD关键词匹配 |
| | linkedin_optimizer | - | LinkedIn Optimizer | LinkedIn优化（英文独有） |
| **面试工具** | ai_interview | AI模拟面试 | AI Mock Interview | 智能面试练习 |
| | interview_analysis | 面试表现分析 | Interview Analysis | 回答质量分析 |
| **求职管理** | job_tracking | 求职追踪 | Job Application Tracker | 投递进度管理 |
| | cover_letter | 求职信生成 | Cover Letter Generator | AI生成求职信 |
| | salary_insights | 薪资洞察 | Salary Insights | 薪资数据查看 |

### 第三方对接功能（即将上线）

| 功能 | 中文名 | 英文名 | 对接方式 | 预计难度 |
|------|--------|--------|----------|----------|
| career_consulting | 职业咨询 | Career Consulting | 对接职业咨询平台 | 中 |
| resume_review_human | 人工简历精修 | Expert Resume Review | 对接HR专家平台 | 中 |
| mock_interview_live | 真人模拟面试 | Live Mock Interview | 对接面试辅导平台 | 高 |
| career_coach | 1对1求职教练 | 1-on-1 Career Coach | 对接教练平台 | 高 |
| job_referral | 岗位内推 | Job Referral Network | 对接企业HR系统 | 高 |

---

## 💰 套餐配置对比

### 中文市场

| 功能 | 免费版 | 专业版(¥29/月) | 求职加速版(¥99/月) |
|------|--------|---------------|-------------------|
| ATS检测 | 5次/月 | 无限 | 无限 |
| AI润色 | 3次/月 | 无限 | 无限 |
| AI生成 | 1次/月 | 10次/月 | 无限 |
| 简历存储 | 3份 | 20份 | 无限 |
| 简历导出 | 1次/月(水印) | 无限 | 无限 |
| 模板 | 5个 | 全部 | 全部 |
| AI面试 | 1次/月 | 10次/月 | 无限 |
| 面试分析 | - | 5次/月 | 无限 |
| 求职追踪 | 3个职位 | 20个职位 | 无限 |
| 求职信 | - | 5次/月 | 无限 |
| 职业咨询 | - | - | 1次/月 |
| 人工精修 | - | - | 1次/月 |

### 英文市场

| 功能 | 免费版 | 专业版($9.9/月) | 求职加速版($29/月) |
|------|--------|----------------|-------------------|
| ATS检测 | 10次/月 | 无限 | 无限 |
| AI润色 | 5次/月 | 无限 | 无限 |
| AI生成 | 3次/月 | 20次/月 | 无限 |
| 简历存储 | 5份 | 无限 | 无限 |
| 简历导出 | 3次/月 | 无限 | 无限 |
| LinkedIn优化 | 1次/月 | 5次/月 | 无限 |
| AI面试 | 2次/月 | 20次/月 | 无限 |
| 求职追踪 | 5个职位 | 50个职位 | 无限 |

**英文版更 generous 的原因：**
- 海外市场竞争更激烈（Jobscan, ResumeWorded等）
- 用户付费转化率相对较低
- 海外用户期望更高的免费额度

---

## 🔌 第三方对接计划

### Phase 1: 职业咨询对接（预计2-4周）

**可选平台：**
1. **职徒简历** - 已有200+导师资源
2. **超级简历** - 100+导师服务
3. **在行**（国内）- 职业咨询平台
4. **Clarity.fm**（海外）- 专家咨询平台

**对接方式：**
- API 预约咨询时段
- Webhook 接收咨询完成通知
- 积分/分成模式结算

### Phase 2: 人工简历精修（预计4-6周）

**可选平台：**
1. **自由职业平台**：Upwork, Fiverr
2. **专业HR平台**：猎聘, LinkedIn ProFinder
3. **自建专家库**：招募兼职HR专家

**对接方式：**
- 订单转发至第三方平台
- 接收修改后的简历文件
- 质量评分反馈

### Phase 3: 真人模拟面试（预计6-8周）

**可选平台：**
1. **Interviewing.io** - 技术面试平台
2. **Pramp** - 免费面试练习
3. **Prepfully** - 面试辅导平台

**对接方式：**
- 预约系统对接
- 视频通话集成（Zoom API）
- 评价反馈系统

### Phase 4: 岗位内推（预计8-12周）

**可选合作方：**
1. **脉脉** - 职场社交网络
2. **LinkedIn** - 专业人脉
3. **牛客网** - 校招内推平台
4. **企业直签**：与目标公司HR直接合作

**对接方式：**
- 内推码系统集成
- 简历直推API
- 进度追踪回调

---

## 🛠️ 技术实现说明

### 权益检查逻辑

```javascript
// 检查权益时区分自研和第三方功能
async checkEntitlement(userId, featureKey, lang = 'zh') {
  const definitions = getEntitlementDefinitions(lang);
  const definition = definitions[featureKey];
  
  // 第三方功能检查
  if (definition.external) {
    if (definition.comingSoon) {
      return {
        allowed: false,
        reason: lang === 'en' ? 'Coming soon' : '即将上线',
        featureName: definition.name,
        external: true,
        comingSoon: true,
      };
    }
    // 已对接的第三方功能，调用外部API检查
    return await checkExternalEntitlement(userId, featureKey);
  }
  
  // 自研功能正常检查
  // ... 原有逻辑
}
```

### 第三方功能标记

每个权益定义现在包含以下标记：

```javascript
{
  key: 'career_consulting',
  name: '职业咨询',
  external: true,      // 是否为第三方功能
  comingSoon: true,    // 是否即将上线
  category: 'external' // 分类
}
```

### 新增工具函数

```javascript
// 获取自研功能
getSelfHostedEntitlements(lang);

// 获取第三方功能
getExternalEntitlements(lang);
```

---

## 📋 Admin后台配置

### 权益定义管理

后台管理界面会显示：
- ✅ 自研功能：正常编辑
- 🚧 第三方功能：显示"第三方对接"标签
- 🔜 即将上线：显示"Coming Soon"标签

### 套餐配置管理

- Free/Pro套餐：第三方功能 limit = 0
- Career套餐：第三方功能显示备注"第三方对接中"

---

## 🚀 部署检查清单

- [ ] 执行 migration 文件 `006_bilingual_entitlements.sql`
- [ ] 重启后端服务加载新配置
- [ ] 验证 Admin 后台权益配置页面
- [ ] 测试 Free/Pro/Career 各套餐权限
- [ ] 验证中英文配置正确加载
- [ ] 测试权益检查API返回 external/comingSoon 标记

---

## 📈 后续优化计划

### 短期（1-2月）
1. 对接第一个第三方服务（职业咨询）
2. 完善第三方功能使用流程
3. 添加第三方服务评价系统

### 中期（3-6月）
1. 完成所有第三方服务对接
2. 建立供应商质量评估体系
3. 优化第三方服务调度算法

### 长期（6月+）
1. 自建专家库减少依赖
2. 开发内推企业直签合作
3. 构建服务 marketplace
