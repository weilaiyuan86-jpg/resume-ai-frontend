# 语言切换功能说明

## ✅ 已完成的工作

### 1. Navbar 添加语言切换按钮

**位置**: 导航栏右侧，登录按钮左侧

**样式**:
- 🌐 Globe 图标 + 文字（中文/English）
- Ghost 按钮样式
- Hover 效果

**功能**:
- 点击切换语言
- 自动跳转到对应语言页面
- 保存到 localStorage

### 2. Footer 添加语言切换按钮

**位置**: 页脚左侧，社交媒体图标下方

**样式**:
- Outline 按钮样式
- 🌐 Globe 图标 + 文字
- 深色背景适配

**功能**:
- 同 Navbar 语言切换

---

## 🎯 语言切换逻辑

### 路径映射规则

| 当前路径 | 切换后 | 说明 |
|----------|--------|------|
| `/` | `/en` | 中文首页 → 英文首页 |
| `/en` | `/` | 英文首页 → 中文首页 |
| `/ats-checker` | `/en/ats-checker` | 中文功能页 → 英文功能页 |
| `/en/ats-checker` | `/ats-checker` | 英文功能页 → 中文功能页 |
| `/en/blog` | `/blog` | 英文内容页 → 中文内容页 |

### 实现代码

```typescript
const handleLanguageSwitch = () => {
  const newLang = isEnglish ? 'zh' : 'en';
  const currentPath = location.pathname;
  
  // 切换 i18n 语言
  i18n.changeLanguage(newLang);
  localStorage.setItem('i18nextLng', newLang);
  
  // 计算新路径
  let newPath: string;
  if (isEnglish) {
    // /en/xxx -> /xxx
    newPath = currentPath.replace(/^\/en(\/|$)/, '/');
  } else {
    // /xxx -> /en/xxx
    newPath = currentPath === '/' ? '/en' : `/en${currentPath}`;
  }
  
  navigate(newPath);
};
```

---

## 📐 UI 设计

### Desktop 端

```
┌─────────────────────────────────────────────────────────────┐
│  Logo    ATS 检测  简历编辑  ...   🌐English  登录  CTA 按钮  │
└─────────────────────────────────────────────────────────────┘
```

### Mobile 端

```
┌─────────────────────────────┐
│  Logo             ☰ 菜单    │
├─────────────────────────────┤
│  ATS 检测                   │
│  简历编辑                   │
│  ...                        │
├─────────────────────────────┤
│  [🌐 切换到 English]        │
├─────────────────────────────┤
│  登录 / 注册按钮            │
└─────────────────────────────┘
```

---

## 🎨 按钮样式

### Navbar（桌面端）
```tsx
<Button
  variant="ghost"
  size="sm"
  className="flex items-center gap-2 text-brand-gray-1 hover:text-brand-orange"
>
  <Globe className="w-4 h-4" />
  {isEnglish ? '中文' : 'English'}
</Button>
```

### Footer
```tsx
<Button
  variant="outline"
  className="border-gray-700 bg-gray-800 hover:bg-gray-700 text-white"
>
  <Globe className="w-4 h-4 mr-2" />
  {isEnglish ? '切换到中文' : 'Switch to English'}
</Button>
```

---

## 🚀 使用方式

### 访问中文首页
```
http://localhost:5173/
```

### 访问英文首页
```
http://localhost:5173/en
```

### 切换语言
1. 点击导航栏或页脚的语言切换按钮
2. 自动跳转到对应语言的页面
3. 语言设置自动保存

---

## 📁 修改的文件

| 文件 | 修改内容 |
|------|----------|
| `src/components/Navbar.tsx` | 添加语言切换按钮和逻辑 |
| `src/components/Footer.tsx` | 添加语言切换按钮和逻辑 |

---

## ✅ 验证结果

```bash
npx tsc --noEmit
# ✓ TypeScript 检查通过
```

---

## 🎯 功能特点

### 1. 智能路径映射
- 自动识别当前语言
- 自动计算目标路径
- 保持页面路径不变（只切换语言前缀）

### 2. 状态持久化
- 语言选择保存到 localStorage
- 刷新页面保持语言设置
- 跨标签页同步

### 3. 用户体验
- 桌面端：导航栏快捷切换
- 移动端：菜单内切换
- 页脚：备用切换入口

### 4. 视觉反馈
- 按钮显示当前可切换的语言
- Hover 效果
- 图标 + 文字清晰提示

---

## 📊 切换流程

```
用户点击语言切换按钮
    ↓
1. i18n.changeLanguage(newLang)
2. localStorage.setItem('i18nextLng', newLang)
3. 计算新路径
4. navigate(newPath)
    ↓
页面重新渲染
    ↓
显示对应语言内容
```

---

## 🎨 响应式设计

### Desktop (≥ 1024px)
- 导航栏显示语言切换按钮
- 页脚显示语言切换按钮

### Mobile (< 1024px)
- 导航栏隐藏，显示汉堡菜单
- 展开菜单后显示语言切换按钮
- 页脚仍显示语言切换按钮

---

## ✅ 总结

- ✅ 导航栏添加语言切换按钮
- ✅ 页脚添加语言切换按钮
- ✅ 智能路径映射（/en ↔ /）
- ✅ 语言设置持久化
- ✅ 响应式设计
- ✅ TypeScript 检查通过

现在用户可以通过导航栏或页脚的语言切换按钮，在中英文页面之间自由切换！

---

**最后更新**: 2024-02-19
**版本**: 6.0.0 - Language Switcher
