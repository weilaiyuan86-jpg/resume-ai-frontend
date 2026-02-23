# 语言切换按钮位置调整

## 调整内容

### 1. 首页 (Home.tsx)
- **页眉**: 显示语言切换按钮
- **页脚**: 不显示语言切换按钮

### 2. 其他页面
- **页眉**: 显示地区选择器（RegionSelector）
- **页脚**: 显示语言切换按钮

## 实现方式

### 新增组件
- `LanguageSwitcher.tsx` - 简洁的语言切换按钮组件

### 修改的组件

#### Navbar.tsx
- 添加 `showLanguageSwitcher` prop
- `showLanguageSwitcher={true}`: 显示 LanguageSwitcher
- `showLanguageSwitcher={false}`: 显示 RegionSelector

#### Footer.tsx & FooterEn.tsx
- 非首页显示 LanguageSwitcher
- 首页隐藏语言切换

#### Home.tsx
- 使用 `<Navbar showLanguageSwitcher={true} />`

## 页面行为

| 页面类型 | 页眉 | 页脚 |
|---------|------|------|
| 首页 (/) | 语言切换 | 无 |
| 英文首页 (/en) | 语言切换 | 无 |
| 其他中文页 | 地区选择器 | 语言切换 |
| 其他英文页 | 地区选择器 | 语言切换 |

## 验证
```bash
npx tsc --noEmit
# ✅ 通过，无错误
```
