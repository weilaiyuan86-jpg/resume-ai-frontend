# 导航栏语言修复

## 问题
中文页面显示英文菜单项 "Tools"，混合了中英文。

## 修复内容

### 1. Navbar.tsx（中文导航栏）
**问题**: 使用 `i18n.language` 判断语言，可能不准确

**修复**: 改用 URL 路径判断语言
```typescript
// 修改前
const currentLang = i18n.language || 'zh';
const isEnglish = currentLang === 'en';

// 修改后
const isEnglish = location.pathname.startsWith('/en');
```

### 2. NavigationEn.tsx（英文导航栏）
**新增**: Tools 下拉菜单

- 添加 `ToolsDropdown` 组件
- 桌面端导航添加 Tools 下拉菜单
- 移动端菜单添加 Tools 区块
- 使用 `titleEn` 和 `nameEn` 显示英文内容

## 菜单对照表

### 中文页面 (Navbar.tsx)
| 菜单项 | 显示文字 |
|-------|---------|
| 产品 | 产品 |
| 资源 | 资源 |
| 工具 | 工具 |
| 定价 | 定价 |
| 模板库 | 模板库 |

### 英文页面 (NavigationEn.tsx)
| 菜单项 | 显示文字 |
|-------|---------|
| 产品 | Products |
| 资源 | Resources |
| 工具 | Tools |
| 定价 | Pricing |
| 模板库 | Templates |

## 验证
```bash
npx tsc --noEmit
# ✅ 通过，无错误
```
