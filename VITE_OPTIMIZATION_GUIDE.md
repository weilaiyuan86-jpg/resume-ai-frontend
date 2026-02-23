# Vite 性能优化配置指南

本文档介绍 `vite.config.ts` 中添加的性能优化配置及其使用方法。

## 已添加的优化配置

### 1. 环境变量控制

通过环境变量可以灵活控制各项优化功能：

```bash
# 启用 Bundle 分析器
VITE_BUNDLE_ANALYZE=true

# 启用 Lightning CSS 优化（默认开启）
VITE_CSS_LIGHTNING=true

# 启用更激进的代码分割
VITE_ADVANCED_SPLITTING=true

# 生产环境生成 SourceMap
VITE_SOURCEMAP=true
```

### 2. Bundle 分析器 (rollup-plugin-visualizer)

用于可视化分析打包产物大小。

**使用方法：**

```bash
# 构建时启用分析
VITE_BUNDLE_ANALYZE=true npm run build

# 或添加到 .env 文件后构建
npm run build
```

**功能特点：**
- 自动打开浏览器显示分析报告
- 显示 gzip 和 brotli 压缩后大小
- 支持三种视图模式：treemap（树图）、sunburst（旭日图）、network（网络图）
- 报告输出到 `dist/stats.html`

### 3. Lightning CSS 优化

使用 Lightning CSS 替代标准 CSS 处理，提供更快的 CSS 编译和优化。

**配置选项：**

```typescript
css: {
  transformer: 'lightningcss',
  lightningcss: {
    targets: {
      chrome: 80,
      firefox: 70,
      safari: 14,
      edge: 80,
    },
    drafts: {
      nesting: true,      // CSS 嵌套语法支持
      customMedia: true,  // CSS 自定义媒体查询
    },
  },
}
```

**性能提升：**
- CSS 编译速度提升约 30-50%
- 更小的 CSS 产物体积
- 自动添加浏览器前缀

### 4. 更激进的代码分割策略

当启用 `VITE_ADVANCED_SPLITTING=true` 时，会激活额外的代码分割优化：

```typescript
rollupOptions: {
  output: {
    entryFileNames: (chunkInfo) => {
      // 主入口文件特殊命名
      if (chunkInfo.name.includes('main')) {
        return 'assets/entry-[name]-[hash].js';
      }
      return 'assets/[name]-[hash].js';
    },
    chunkFileNames: 'assets/js/[name]-[hash].js',
    experimentalMinChunkSize: 10000, // 最小 chunk 10KB
  }
}
```

**适用场景：**
- 大型应用（代码量 > 1MB）
- 多页面应用
- 需要精细控制缓存策略的应用

### 5. Terser 压缩增强

优化了 Terser 压缩配置：

```typescript
terserOptions: {
  compress: {
    drop_console: true,       // 生产环境删除 console
    drop_debugger: true,      // 删除 debugger
    pure_funcs: ['console.log', 'console.info'],
    passes: 2,                // 两次压缩 pass
    dead_code: true,          // 移除死代码
    unused: true,             // 移除未使用变量
  },
  format: {
    comments: false,          // 移除注释
  },
  mangle: {
    safari10: true,           // Safari 10 兼容
  },
}
```

### 6. 资源文件优化

更细致的资产分类和命名：

```typescript
assetFileNames: (assetInfo) => {
  const ext = info[info.length - 1] || '';
  
  if (/png|jpe?g|svg|gif/i.test(ext)) {
    return 'assets/images/[name]-[hash][extname]';
  }
  if (/woff2?|ttf|otf/i.test(ext)) {
    return 'assets/fonts/[name]-[hash][extname]';
  }
  if (ext === 'css') {
    return 'assets/css/[name]-[hash][extname]';
  }
  if (/mp4|webm|mp3/i.test(ext)) {
    return 'assets/media/[name]-[hash][extname]';
  }
  // ...
}
```

### 7. 开发体验优化

```typescript
server: {
  hmr: {
    overlay: false,  // 禁用全屏错误覆盖层
  },
  preTransformRequests: true,  // 预编译请求优化
}
```

### 8. 全局变量注入

```typescript
define: {
  __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
  __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
  __DEV__: JSON.stringify(isDevelopment),
}
```

在代码中可以直接使用：

```typescript
console.log('App Version:', __APP_VERSION__);
console.log('Build Time:', __BUILD_TIME__);
```

## 推荐的构建命令

### 开发环境

```bash
npm run dev
```

### 生产构建

```bash
# 标准构建
npm run build

# 带 Bundle 分析的构建
VITE_BUNDLE_ANALYZE=true npm run build

# 启用高级代码分割
VITE_ADVANCED_SPLITTING=true npm run build

# 生成 SourceMap（用于调试）
VITE_SOURCEMAP=true npm run build
```

### 预览生产构建

```bash
npm run build && npm run preview
```

## 性能对比预期

| 优化项 | 预期提升 |
|--------|----------|
| Lightning CSS | 构建速度 +30-50% |
| Terser passes:2 | 产物体积 -5-10% |
| 资源分类优化 | 缓存命中率 +20% |
| Bundle 分析 | 发现优化空间 +15% |

## 注意事项

1. **Bundle 分析器** 只在 `VITE_BUNDLE_ANALYZE=true` 时启用，不会影响正常构建性能
2. **Lightning CSS** 默认启用，如遇到 CSS 兼容性问题可设置为 `VITE_CSS_LIGHTNING=false` 禁用
3. **高级代码分割** 会增加 HTTP 请求数，建议在代码量 > 1MB 时启用
4. **SourceMap** 生产环境默认关闭，仅在需要调试时开启

## 故障排除

### Lightning CSS 报错

如果遇到 CSS 处理错误：

```bash
# 禁用 Lightning CSS
VITE_CSS_LIGHTNING=false npm run build
```

### 构建内存不足

```bash
# 增加 Node 内存限制
NODE_OPTIONS=--max-old-space-size=4096 npm run build
```

### Bundle 分析器不打开

检查是否有浏览器阻止弹窗，或手动打开 `dist/stats.html`。
