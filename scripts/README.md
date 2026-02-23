# 构建分析工具

本目录包含用于分析和监控构建性能的工具脚本。

## 功能概览

| 工具 | 功能 | 输出 |
|------|------|------|
| `analyze-build.ts` | 构建分析、chunk 分析、重复依赖检测 | HTML 报告、JSON 数据 |
| `check-performance-budget.ts` | 性能预算检查 | 控制台报告、CI 状态码 |
| `performance-budget.json` | 性能预算配置 | 配置文件 |

## 快速开始

### 1. 构建并分析

```bash
# 构建并自动分析
npm run build:analyze

# 仅分析现有构建
npm run analyze
```

### 2. 检查性能预算

```bash
# 检查性能预算
npm run perf:check

# CI 模式（用于自动化检查）
npm run perf:check:ci
```

## 性能预算配置

编辑 `performance-budget.json` 来自定义预算：

```json
{
  "budgets": {
    "javascript": {
      "limit": 512000,    // 500KB gzip
      "severity": "error"
    },
    "css": {
      "limit": 102400,    // 100KB gzip
      "severity": "error"
    },
    "images": {
      "limit": 204800,    // 200KB per file
      "severity": "warning"
    },
    "total": {
      "limit": 2097152,   // 2MB gzip
      "severity": "error"
    }
  }
}
```

## 脚本详细说明

### analyze-build.ts

分析构建输出，生成可视化报告。

**用法：**

```bash
npx tsx scripts/analyze-build.ts [options]
```

**选项：**

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--build-dir <path>` | 构建目录路径 | `./dist` |
| `--output-dir <path>` | 输出目录路径 | `./dist` |
| `--no-json` | 不生成 JSON 报告 | - |
| `--no-html` | 不生成 HTML 报告 | - |
| `--open` | 自动在浏览器中打开报告 | - |
| `--help, -h` | 显示帮助信息 | - |

**输出文件：**

- `build-analysis.html` - 可视化 HTML 报告
- `build-analysis.json` - JSON 格式分析数据

**报告内容包括：**

- 构建摘要（总大小、文件数量等）
- Chunk 分析（大小、依赖关系）
- 依赖分析（大小、重复检测）
- 优化建议（按严重程度分类）

### check-performance-budget.ts

检查构建输出是否符合性能预算。

**用法：**

```bash
npx tsx scripts/check-performance-budget.ts [options]
```

**选项：**

| 选项 | 说明 | 默认值 |
|------|------|--------|
| `--config <path>` | 配置文件路径 | `./scripts/performance-budget.json` |
| `--build-dir <path>` | 构建目录路径（覆盖配置） | - |
| `--help, -h` | 显示帮助信息 | - |

**退出码：**

| 退出码 | 含义 |
|--------|------|
| 0 | 所有预算通过 |
| 1 | 有错误级别的预算超出 |

**输出文件：**

- `performance-budget-report.json` - 详细检查报告

## CI/CD 集成

### GitHub Actions

项目已配置 `.github/workflows/performance-check.yml`，会在以下情况自动运行：

- 推送到 `main` 或 `develop` 分支
- 针对 `main` 或 `develop` 分支的 Pull Request

**功能：**

1. 自动构建应用
2. 检查性能预算
3. 生成分析报告
4. 在 PR 中发表评论（包含性能摘要）
5. 根据构建大小自动添加标签（`size: small/medium/large/x-large`）

### 本地 CI 测试

```bash
# 模拟 CI 环境检查
npm run build
npm run perf:check:ci
```

## 性能预算标准

### 当前预算

| 资源类型 | 预算限制 | 严重程度 |
|----------|----------|----------|
| JavaScript | 500 KB (gzip) | Error |
| CSS | 100 KB (gzip) | Error |
| 单个图片 | 200 KB | Warning |
| 总大小 | 2 MB (gzip) | Error |
| 单个 Chunk | 250 KB (gzip) | Warning |
| 单个字体 | 100 KB | Warning |

### 调整预算

1. 编辑 `performance-budget.json`
2. 修改相应预算的 `limit` 值
3. 提交更改

## 优化建议

当检测到性能问题时，脚本会提供以下类型的建议：

### 🔴 Critical（关键）

- 总包大小超过 2MB
- 需要立即优化

### ⚠️ Warning（警告）

- 单个 Chunk 过大（>250KB）
- 重复依赖
- 建议进行代码分割或依赖优化

### ℹ️ Info（信息）

- 未使用的 Chunk
- 一般性优化建议

## 常见问题

### Q: 如何忽略特定文件的预算检查？

在 `performance-budget.json` 的 `options.excludePatterns` 中添加排除模式：

```json
{
  "options": {
    "excludePatterns": [
      "**/*.map",
      "**/*.html",
      "**/legacy/**"
    ]
  }
}
```

### Q: 如何只检查警告不阻止构建？

将预算的 `severity` 改为 `warning`：

```json
{
  "budgets": {
    "javascript": {
      "severity": "warning"
    }
  }
}
```

### Q: 报告文件在哪里？

- HTML 报告：`dist/build-analysis.html`
- JSON 报告：`dist/build-analysis.json`
- 预算报告：`dist/performance-budget-report.json`

### Q: 如何在浏览器中查看报告？

```bash
npm run analyze
# 或使用 --open 标志
npx tsx scripts/analyze-build.ts --open
```

## 扩展阅读

- [Web Vitals](https://web.dev/vitals/)
- [Performance Budgets 101](https://web.dev/performance-budgets-101/)
- [Vite 构建优化](https://vitejs.dev/guide/build.html)
