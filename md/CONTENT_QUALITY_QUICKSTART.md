# 内容质量管理快速指南

**版本：** v1.0.0  
**日期：** 2026-02-22  

---

## 🚀 快速开始

### 1. 数据库迁移

```bash
# 进入后端目录
cd backend

# 运行迁移
psql $DATABASE_URL -f migrations/010_content_quality_management.sql

# 验证迁移
psql $DATABASE_URL -c "SELECT table_name FROM information_schema.tables WHERE table_name LIKE '%quality%';"
```

### 2. 启动服务

```bash
# 后端
cd backend
npm run dev

# 前端（新终端）
npm run dev
```

### 3. 访问管理页面

```
访问：http://localhost:5173/admin
标签：内容质量管理
```

---

## 📋 功能测试清单

### 基础功能

- [ ] 访问内容质量管理页面
- [ ] 查看质量统计概览
- [ ] 查看文章列表
- [ ] 筛选不同状态文章

### 质量评分

- [ ] 查看单篇质量评分
- [ ] 查看 SEO 评分
- [ ] 查看问题列表
- [ ] 使用 AI 优化功能

### 关键词研究

- [ ] 输入关键词查询
- [ ] 查看搜索量数据
- [ ] 查看竞争难度
- [ ] 保存关键词分组
- [ ] 导出 CSV 报告

### 内容日历

- [ ] 查看日历视图
- [ ] 添加内容排期
- [ ] 设置定时发布
- [ ] 查看当日内容

### 评论系统

- [ ] 在博客文章显示评论
- [ ] 发表新评论
- [ ] 回复评论
- [ ] 点赞评论

### 分享功能

- [ ] 分享到 Facebook
- [ ] 分享到 Twitter
- [ ] 分享到 LinkedIn
- [ ] 复制链接

---

## 🖥️ 控制台测试

### 测试 API

```bash
# 获取质量统计
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/api/admin/content/quality/stats

# 获取质量列表
curl -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/api/admin/content/quality/list

# AI 优化文章
curl -X POST \
  -H "Authorization: Bearer YOUR_TOKEN" \
  http://localhost:3001/api/admin/content/quality/optimize/1
```

### 数据库检查

```sql
-- 查看质量评分分布
SELECT 
  CASE 
    WHEN quality_score >= 80 THEN '优秀'
    WHEN quality_score >= 60 THEN '良好'
    ELSE '需改进'
  END as 质量等级,
  COUNT(*) as 文章数
FROM blog_posts
GROUP BY 质量等级;

-- 查看问题统计
SELECT 
  type,
  COUNT(*) as 数量
FROM content_quality_issues
GROUP BY type;

-- 查看热门内容
SELECT 
  title,
  quality_score,
  seo_score,
  views,
  likes
FROM blog_posts
WHERE status = 'published'
ORDER BY quality_score DESC
LIMIT 10;
```

---

## 💡 最佳实践

### 内容创作流程

```
1. 关键词研究
   └─ 使用关键词工具找到高价值词
   
2. 内容规划
   └─ 在日历中创建排期
   
3. 内容创作
   └─ 写作时查看实时质量评分
   
4. 质量检查
   └─ 修复所有标红问题
   
5. AI 优化
   └─ 点击 AI 优化获取建议
   
6. 定时发布
   └─ 设置最佳发布时间
```

### 质量标准

**优秀内容（≥80 分）：**
- ✅ 字数 1500-3000
- ✅ 结构完整（有目录）
- ✅ 关键词密度 2-3%
- ✅ 至少 3 个内部链接
- ✅ 有图片且带 Alt 文本
- ✅ 有 FAQ 或案例

**需改进内容（<70 分）：**
- ❌ 字数不足 1000
- ❌ 缺少结构
- ❌ 无关键词优化
- ❌ 无内部链接
- ❌ 无图片或无 Alt

### SEO 优化清单

**发布前检查：**
- [ ] 标题包含主关键词
- [ ] Meta 描述完整（150-160 字）
- [ ] URL 简洁含关键词
- [ ] H1 标签唯一
- [ ] H2/H3 结构清晰
- [ ] 内部链接 3-5 个
- [ ] 图片有 Alt 文本
- [ ] 有外部权威引用

---

## 🐛 故障排查

### 问题 1: 质量评分不显示

**检查：**
```sql
-- 检查字段是否存在
SELECT column_name 
FROM information_schema.columns 
WHERE table_name = 'blog_posts' 
  AND column_name LIKE '%quality%';
```

**解决：**
```bash
# 重新运行迁移
psql $DATABASE_URL -f migrations/010_content_quality_management.sql
```

### 问题 2: AI 优化失败

**检查：**
```bash
# 检查 AI 服务状态
curl http://localhost:3001/health

# 查看日志
tail -f backend/logs/app.log
```

**解决：**
- 检查 AI API Key 配置
- 验证网络连接
- 重试或联系管理员

### 问题 3: 评论无法提交

**检查：**
```javascript
// 浏览器控制台
console.log(localStorage.getItem('auth_token'));
// 应该返回 token
```

**解决：**
- 确保已登录
- 清除浏览器缓存
- 检查评论长度（至少 10 字）

---

## 📊 数据监控

### 关键指标

**每日检查：**
- 新增文章数
- 平均质量评分
- AI 优化使用次数
- 评论数量

**每周检查：**
- 质量评分趋势
- SEO 评分变化
- 热门内容排行
- 低质量内容占比

**每月检查：**
- 内容总量
- 质量分布变化
- 用户互动趋势
- SEO 流量变化

### 报告模板

```markdown
## 内容质量周报

**日期范围：** 2026-02-19 ~ 2026-02-22

### 核心指标
- 新增文章：5 篇
- 平均质量分：78.5 (+3.2)
- 平均 SEO 分：82.1 (+1.5)
- 总评论数：45 条

### 表现最佳
1. 文章 A - 质量分 92
2. 文章 B - 质量分 89
3. 文章 C - 质量分 87

### 需改进
1. 文章 D - 质量分 58
2. 文章 E - 质量分 62

### 下周计划
- 优化低质量文章 3 篇
- 新增高质量文章 5 篇
- 关键词研究 2 个主题
```

---

## 🎯 KPI 设定

### 内容团队

| 指标 | 目标 | 考核周期 |
|------|------|---------|
| 周文章数 | ≥ 5 篇 | 每周 |
| 平均质量分 | ≥ 80 | 每月 |
| 低质量占比 | ≤ 10% | 每月 |
| 评论互动 | ≥ 50 条 | 每月 |

### SEO 团队

| 指标 | 目标 | 考核周期 |
|------|------|---------|
| Google 收录 | ≥ 200 页 | 每季度 |
| 关键词排名 | Top 10 ≥ 20 | 每季度 |
| 有机流量 | ≥ 5000/月 | 每月 |
| 域名权重 | ≥ 4.0 | 每半年 |

---

## 📚 资源链接

### 内部文档
- [内容质量优化方案](./CONTENT_QUALITY_OPTIMIZATION.md)
- [实施完成报告](./CONTENT_QUALITY_COMPLETE.md)
- [API 文档](./backend/src/api/content/quality.js)

### 外部资源
- [Google SEO 指南](https://developers.google.com/search)
- [内容营销最佳实践](https://contentmarketinginstitute.com)
- [Ahrefs 关键词研究](https://ahrefs.com/keyword-research)

---

## 🆘 获取帮助

### 技术支持

**问题分类：**
- 🐛 Bug 报告 → GitHub Issues
- 💡 功能建议 → 产品团队
- 📖 使用问题 → 内部文档

**联系方式：**
- 技术负责人：tech@evalshare.com
- 产品负责人：product@evalshare.com

### 培训计划

**新员工培训：**
1. 阅读本文档
2. 实操练习（2 小时）
3. 通过测试
4. 开始创作内容

**进阶培训：**
- SEO 高级技巧（每月）
- AI 工具使用（双周）
- 数据分析（每周）

---

**文档版本：** v1.0.0  
**下次更新：** 根据用户反馈
