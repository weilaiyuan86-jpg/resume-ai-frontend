import path from "path"
import react from "@vitejs/plugin-react"
import { defineConfig, loadEnv, type PluginOption } from "vite"
import { inspectAttr } from 'kimi-plugin-inspect-react'
import { visualizer } from 'rollup-plugin-visualizer'
import { compression } from 'vite-plugin-compression2'
import { ViteImageOptimizer } from 'vite-plugin-image-optimizer'

// Service Worker 构建插件
function buildServiceWorker() {
  return {
    name: 'build-service-worker',
    closeBundle() {
      // Service Worker 已经在 public/sw.js，无需额外构建
      console.log('[Vite] Service Worker will be copied from public/sw.js');
    },
  };
}

// https://vite.dev/config/
export default defineConfig(({ mode }) => {
  // 加载环境变量
  const env = loadEnv(mode, process.cwd(), '');
  const isProduction = mode === 'production';
  const isDevelopment = mode === 'development';
  
  // 环境变量开关（从 .env 文件读取）
  const ENABLE_BUNDLE_ANALYZE = env.VITE_BUNDLE_ANALYZE === 'true';
  const ENABLE_CSS_LIGHTNING = env.VITE_CSS_LIGHTNING !== 'false'; // 默认启用
  const ENABLE_ADVANCED_SPLITTING = env.VITE_ADVANCED_SPLITTING !== 'false';
  const ENABLE_SOURCEMAP = env.VITE_SOURCEMAP === 'true';
  const ENABLE_COMPRESSION = env.VITE_ENABLE_COMPRESSION !== 'false'; // 默认启用压缩

  // 插件数组
  const plugins: PluginOption[] = [
    inspectAttr(),
    react(),
    buildServiceWorker(),
  ];

  // 生产环境启用图片优化
  if (isProduction) {
    plugins.push(
      ViteImageOptimizer({
        // PNG 优化
        png: {
          quality: 80,
        },
        // JPEG 优化
        jpeg: {
          quality: 80,
        },
        // WebP 转换（现代浏览器）
        webp: {
          quality: 75,
          lossless: false,
          effort: 4,
        },
        // AVIF 转换（更高压缩率）
        avif: {
          quality: 75,
          lossless: false,
          effort: 4,
        },
        // SVG 优化
        svg: {
          multipass: true,
          plugins: [
            {
              name: 'preset-default',
              params: {
                overrides: {
                  cleanupNumericValues: false,
                },
              },
            },
          ],
        },
        // 日志
        logStats: true,
        // 缓存
        cache: true,
        cacheLocation: 'node_modules/.vite-image-cache',
      })
    );
  }

  // 生产环境启用压缩（gzip + brotli）
  if (isProduction && ENABLE_COMPRESSION) {
    // gzip 压缩（兼容性最好）
    plugins.push(
      compression({
        include: [/\.js$/, /\.css$/, /\.html$/, /\.svg$/],
        exclude: [/\.map$/],
        algorithms: ['gzip'],
        filename: (file) => `${file}.gz`,
      })
    );

    // brotli 压缩（压缩率更高，现代浏览器支持）
    plugins.push(
      compression({
        include: [/\.js$/, /\.css$/, /\.html$/, /\.svg$/],
        exclude: [/\.map$/, /\.gz$/],
        algorithms: ['brotliCompress'],
        filename: (file) => `${file}.br`,
      })
    );
  }

  // 仅在分析模式下添加 bundle 分析器
  if (ENABLE_BUNDLE_ANALYZE) {
    plugins.push(
      visualizer({
        open: true, // 构建后自动打开浏览器
        gzipSize: true, // 显示 gzip 压缩后大小
        brotliSize: true, // 显示 brotli 压缩后大小
        filename: './dist/stats.html', // 输出文件
        template: 'treemap', // 视图类型: treemap, sunburst, network
      }) as PluginOption
    );
  }

  return {
    base: '/',
    plugins,
    resolve: {
      alias: {
        "@": path.resolve(__dirname, "./src"),
      },
      // 优化模块解析
      dedupe: ['react', 'react-dom'],
    },
    server: {
      // 开发服务器优化
      hmr: {
        overlay: false, // 禁用全屏错误覆盖层，提升开发体验
      },
      // 预编译依赖优化
      preTransformRequests: true,
      proxy: {
        '/api': {
          target: 'http://localhost:3001',
          changeOrigin: true,
          // 添加路径重写（如果需要）
          // rewrite: (path) => path.replace(/^\/api/, '/api'),
          // 配置WebSocket支持
          ws: true,
          // 添加错误处理
          configure: (proxy, options) => {
            proxy.on('error', (err) => {
              console.error('[Vite Proxy Error]', err.message);
            });
            proxy.on('proxyReq', (proxyReq, req) => {
              console.log('[Vite Proxy]', req.method, req.url, '->', options.target + proxyReq.path);
            });
          },
        },
      },
    },
    build: {
      // 代码分割配置
      rollupOptions: {
        output: {
          // 手动分块策略 - 优化后
          manualChunks: (id) => {
            // React 核心库
            if (id.includes('node_modules/react') ||
                id.includes('node_modules/react-dom') ||
                id.includes('node_modules/scheduler')) {
              return 'react-core';
            }

            // 路由库
            if (id.includes('node_modules/react-router') ||
                id.includes('node_modules/@remix-run')) {
              return 'router-vendor';
            }

            // UI 组件库 - Radix
            if (id.includes('node_modules/@radix-ui')) {
              return 'radix-ui';
            }

            // 动画库
            if (id.includes('node_modules/gsap') ||
                id.includes('node_modules/@gsap')) {
              return 'animation-vendor';
            }

            // 图标库
            if (id.includes('node_modules/lucide-react')) {
              return 'icons-vendor';
            }

            // 表单验证
            if (id.includes('node_modules/zod') ||
                id.includes('node_modules/react-hook-form')) {
              return 'form-vendor';
            }

            // 图表库
            if (id.includes('node_modules/recharts')) {
              return 'charts-vendor';
            }

            // HTTP 客户端
            if (id.includes('node_modules/axios')) {
              return 'http-vendor';
            }

            // 国际化
            if (id.includes('node_modules/i18next') ||
                id.includes('node_modules/react-i18next')) {
              return 'i18n-vendor';
            }

            // 状态管理
            if (id.includes('node_modules/zustand')) {
              return 'state-vendor';
            }

            // 查询库
            if (id.includes('node_modules/@tanstack/react-query')) {
              return 'query-vendor';
            }

            // 其他 node_modules
            if (id.includes('node_modules')) {
              return 'vendor';
            }
          },
          // 入口文件分块 - 优化命名
          entryFileNames: (chunkInfo) => {
            // 更激进的代码分割：识别大型入口点
            if (ENABLE_ADVANCED_SPLITTING && chunkInfo.name.includes('main')) {
              return 'assets/entry-[name]-[hash].js';
            }
            return 'assets/[name]-[hash].js';
          },
          // 代码分块 - 添加内容哈希
          chunkFileNames: 'assets/js/[name]-[hash].js',
          // 资源文件 - 更细致的分类
          assetFileNames: (assetInfo) => {
            const info = assetInfo.name?.split('.') || [];
            const ext = info[info.length - 1] || '';
            
            // 图片资源
            if (/png|jpe?g|svg|gif|tiff|bmp|ico/i.test(ext)) {
              return 'assets/images/[name]-[hash][extname]';
            }
            // 字体资源
            if (/woff2?|ttf|otf|eot/i.test(ext)) {
              return 'assets/fonts/[name]-[hash][extname]';
            }
            // CSS 文件
            if (ext === 'css') {
              return 'assets/css/[name]-[hash][extname]';
            }
            // 媒体文件
            if (/mp4|webm|ogg|mp3|wav|flac|aac/i.test(ext)) {
              return 'assets/media/[name]-[hash][extname]';
            }
            // 文档文件
            if (/pdf|doc|docx/i.test(ext)) {
              return 'assets/docs/[name]-[hash][extname]';
            }
            return 'assets/[name]-[hash][extname]';
          },
          // 实验性：优化代码分割
          ...(ENABLE_ADVANCED_SPLITTING && {
            inlineDynamicImports: false,
            experimentalMinChunkSize: 10000, // 最小 chunk 大小 10KB
          }),
        },
        // 外部依赖（CDN 加载时使用）
        // external: isProduction ? ['react', 'react-dom'] : [],
      },
      // 代码分割大小警告阈值
      chunkSizeWarningLimit: 500,
      // 压缩配置
      minify: 'terser',
      terserOptions: {
        compress: {
          drop_console: isProduction, // 生产环境删除 console
          drop_debugger: true, // 删除 debugger
          pure_funcs: isProduction ? ['console.log', 'console.info'] : [], // 保留 console.error/warn
          passes: 2, // 压缩 passes 次数
          dead_code: true, // 移除死代码
          unused: true, // 移除未使用变量
        },
        format: {
          comments: false, // 移除注释
        },
        mangle: {
          safari10: true, // 兼容 Safari 10
        },
      },
      // 预加载配置
      modulePreload: {
        polyfill: true,
      },
      // CSS 配置
      cssCodeSplit: true,
      // 源映射配置（通过环境变量控制）
      sourcemap: ENABLE_SOURCEMAP || !isProduction,
      // 目标浏览器
      target: 'esnext',
      // CSS 压缩
      cssMinify: isProduction,
      // 报告压缩后大小
      reportCompressedSize: true,
      // 资产内联限制（小于 4KB 的资源内联为 base64）
      assetsInlineLimit: 4096,
      // 清空输出目录
      emptyOutDir: true,
      // 复制到 dist 的 public 目录
      copyPublicDir: true,
    },
    
    // CSS 优化配置
    css: {
      // Lightning CSS 优化（如果启用）
      transformer: ENABLE_CSS_LIGHTNING ? 'lightningcss' : undefined,
      lightningcss: ENABLE_CSS_LIGHTNING ? {
        targets: {
          chrome: 80,
          firefox: 70,
          safari: 14,
          edge: 80,
        },
        drafts: {
          nesting: true, // 支持 CSS 嵌套
          customMedia: true,
        },
      } : undefined,
      // 开发 SourceMap
      devSourcemap: isDevelopment,
      // PostCSS 配置（使用单独的 postcss.config.js）
      postcss: {},
    },
    
    optimizeDeps: {
      // 预构建依赖
      include: [
        'react',
        'react-dom',
        'react-router-dom',
        'gsap',
        '@gsap/react',
        'lucide-react',
        'class-variance-authority',
        'clsx',
        'tailwind-merge',
      ],
      exclude: ['@sentry/react'], // Sentry 动态导入
      // 强制依赖预构建（开发时）
      force: isDevelopment,
      // 预构建 esbuild 选项
      esbuildOptions: {
        target: 'es2020',
      },
    },
    
    // 预览配置
    preview: {
      port: 4173,
      host: true,
      open: false,
    },
    
    // 实验性功能
    experimental: {
      // 启用 CSS 原子化（如果使用）
      // renderBuiltUrl(filename, { hostId, hostType, type }) {
      //   // 可以配置 CDN 地址
      //   return { relative: true };
      // },
    },
    
    // 性能优化：缓存策略
    cacheDir: 'node_modules/.vite_cache',
    
    // 日志级别
    logLevel: isDevelopment ? 'info' : 'warn',
    
    // 自定义Logger
    customLogger: undefined,
    
    // 环境变量前缀（只允许 VITE_ 开头的变量暴露到客户端）
    envPrefix: 'VITE_',
    
    // 清屏（构建时）
    clearScreen: false,
    
    // 全局替换（类似 webpack DefinePlugin）
    define: {
      __APP_VERSION__: JSON.stringify(process.env.npm_package_version),
      __BUILD_TIME__: JSON.stringify(new Date().toISOString()),
      __DEV__: JSON.stringify(isDevelopment),
    },
  };
});
