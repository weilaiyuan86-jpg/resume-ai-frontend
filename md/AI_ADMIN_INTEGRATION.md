# AI 管理功能整合完成

## 变更摘要

将独立的 AI 管理页面 (`/admin/ai`) 整合到现有的后台管理 (`/admin`) 中，作为"AI 配置"标签页的内容。

## 文件结构

```
src/pages/
├── Admin.tsx           # 主后台管理页面
└── AdminAIPanel.tsx    # AI 配置面板组件（新增）
```

## 整合方式

### 1. 组件拆分
将 AI 管理功能从 Admin.tsx 中抽离到独立的 AdminAIPanel.tsx 组件：
- 保持 Admin.tsx 的简洁
- AI 功能独立维护
- 便于复用和测试

### 2. 使用方式
在 Admin.tsx 中导入并使用：
```tsx
import AdminAIPanel from './AdminAIPanel';

const renderAI = () => <AdminAIPanel />;
```

### 3. 路由保持不变
访问 `/admin`，点击左侧"AI 配置"菜单即可看到新的 AI 管理界面。

## 功能特性

### 配置向导
- 顶部显示配置进度（0-100%）
- 三步配置流程：API Keys → 启用模型 → 设置默认模型
- 未完成步骤可一键跳转

### 标签页结构
1. **概览** - 统计数据和快速操作
2. **API Keys** - 配置各提供商 API Key
3. **模型配置** - 启用/禁用模型，查看成本
4. **默认模型** - 为各功能设置默认模型
5. **提示词** - 管理 AI 提示词和版本

### 快捷跳转
- 默认模型选择器旁有跳转按钮到模型配置
- 底部有"去模型配置页面"按钮
- 未完成步骤可直接点击跳转

## API 接口

所有 AI 管理 API 保持不变：
```
GET    /api/admin/ai/prompts
PUT    /api/admin/ai/prompts/:id
GET    /api/admin/ai/models
PUT    /api/admin/ai/models/:id
GET    /api/admin/ai/configs
PUT    /api/admin/ai/configs/:key
```

## 使用说明

1. 访问 `/admin` 进入管理后台
2. 点击左侧"AI 配置"菜单
3. 按配置向导完成三步设置：
   - 配置 API Keys（至少一个）
   - 启用需要的模型
   - 设置各功能的默认模型
4. 开始使用 AI 功能

## 优势

- **统一的界面风格** - 与后台管理其他页面保持一致
- **简化的配置流程** - 向导式配置，降低上手门槛
- **实时的状态反馈** - 进度条和状态指示器
- **灵活的跳转方式** - 多入口快速导航
