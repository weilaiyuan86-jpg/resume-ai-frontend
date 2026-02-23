# 工具下拉菜单功能说明

## 功能概述
在导航栏新增了一个可配置的工具下拉菜单，用于展示没有在主导航和页脚中出现的工具页面链接。

## 文件修改

### 1. 类型定义 (`src/contexts/site-config-base.ts`)
添加了新的类型定义：
- `ToolItem` - 工具项类型
- `ToolsDropdownConfig` - 工具下拉菜单配置类型
- 在 `HeaderConfig` 中添加了 `tools` 属性

### 2. 默认配置 (`src/contexts/SiteConfigContext.tsx`)
在 `defaultConfig.header` 和 `headerEn` 中添加了默认的工具配置：

```typescript
tools: {
  enabled: true,
  title: '工具',
  titleEn: 'Tools',
  items: [
    { id: 'cold-email', name: '冷邮件生成', href: '/cold-email', icon: 'Mail', ... },
    { id: 'job-description', name: 'JD 解析', href: '/job-description', icon: 'FileText', ... },
    { id: 'interview-prep', name: '面试准备', href: '/interview-prep', icon: 'Target', ... },
    { id: 'visa-info', name: '签证指南', href: '/visa-info', icon: 'Globe', ... },
  ]
}
```

### 3. 导航栏组件 (`src/components/Navbar.tsx`)
- 添加了 `ToolsDropdown` 组件
- 支持桌面端和移动端显示
- 支持图标映射（Mail, FileText, Target, Globe 等）
- 支持键盘导航和焦点管理

## 配置项说明

### ToolsDropdownConfig
| 字段 | 类型 | 说明 |
|------|------|------|
| `enabled` | boolean | 是否启用工具菜单 |
| `title` | string | 菜单标题（中文） |
| `titleEn` | string | 菜单标题（英文） |
| `items` | ToolItem[] | 工具项列表 |

### ToolItem
| 字段 | 类型 | 说明 |
|------|------|------|
| `id` | string | 唯一标识符 |
| `name` | string | 显示名称（中文） |
| `nameEn` | string | 显示名称（英文） |
| `href` | string | 链接地址 |
| `icon` | string | 图标名称（对应 lucide-react 图标） |
| `description` | string | 描述（中文） |
| `descriptionEn` | string | 描述（英文） |
| `enabled` | boolean | 是否启用此项 |
| `order` | number | 排序顺序 |

## 支持的图标
工具菜单支持以下图标（来自 lucide-react）：
- `Wrench` (默认)
- `Mail`
- `Target`
- `FileText`
- `Globe`
- `BookOpen`
- `FileEdit`
- `FileSearch`
- `MessageSquare`
- `DollarSign`
- `HelpCircle`

## 后台动态配置
管理员可以通过后台管理界面修改以下配置：
1. 启用/禁用整个工具菜单
2. 修改菜单标题
3. 添加/删除/编辑工具项
4. 调整工具项的显示顺序
5. 启用/禁用单个工具项

配置存储在 `localStorage` 的 `siteConfig` 中，或通过 API 持久化到服务器。
