# 语言切换统一化修改

## 修改概述
将原本分散的语言切换功能统一整合到 RegionSelector 中，实现地区选择和语言切换的一体化。

## 修改内容

### 1. Footer.tsx
- **移除**: 语言切换按钮（"切换到中文"/"Switch to English"）
- **移除**: 未使用的导入（useNavigate, useLocation, Button, Globe, useTranslation）
- **移除**: handleLanguageSwitch 函数

### 2. Navbar.tsx
- **移除**: 语言切换按钮（导航栏右上角）
- **移除**: 移动端语言切换按钮
- **移除**: handleLanguageSwitch 函数
- **保留**: RegionSelector（地区选择器）

### 3. NavigationEn.tsx
- **已有**: 只保留 RegionSelector，没有语言切换按钮

### 4. RegionSelector.tsx
- **增强**: handleRegionChange 函数现在自动根据地区切换语言
  - 中文地区（CN/TW/HK）→ 自动切换到中文页面
  - 英文地区（US/GB/CA/AU/SG）→ 自动切换到英文页面
  - 日本（JP）→ 保持当前语言

## 使用方式

用户现在只需要通过**地区选择器**（显示如"中国大陆 (¥)"）即可同时完成：
1. 地区/货币选择
2. 语言切换

### 行为规则
| 选择地区 | 对应语言 | 页面跳转 |
|---------|---------|---------|
| 中国大陆 (CN) | 中文 | `/xxx` |
| 台湾 (TW) | 中文 | `/xxx` |
| 香港 (HK) | 中文 | `/xxx` |
| 美国 (US) | 英文 | `/en/xxx` |
| 英国 (GB) | 英文 | `/en/xxx` |
| 加拿大 (CA) | 英文 | `/en/xxx` |
| 澳大利亚 (AU) | 英文 | `/en/xxx` |
| 新加坡 (SG) | 英文 | `/en/xxx` |
| 日本 (JP) | 保持当前 | 不变 |

## 优势
1. **简化界面**: 页眉只保留一个切换控件
2. **智能切换**: 根据地区自动选择合适语言
3. **一致体验**: 页眉和页脚不再重复显示切换按钮
