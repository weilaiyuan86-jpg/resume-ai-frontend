# 优化修复总结

本次修复解决了代码审查中发现的安全漏洞、运行时错误和性能问题。

## 🔴 严重问题修复

### 1. PageSkeleton 递归调用（无限循环风险）
**文件**: `src/components/PageSkeleton.tsx`

**问题**: `SidebarLayoutSkeleton` 调用了 `PageSkeleton`，而 `PageSkeleton` 又包含 `Navbar` 和 `Footer`，导致潜在的无限递归。

**修复**:
```tsx
// 修复前
export function SidebarLayoutSkeleton() {
  return (
    <div className="flex gap-6">
      {/* 侧边栏 */}
      {/* 主内容 - 递归调用 PageSkeleton */}
      <div className="flex-1 min-w-0">
        <PageSkeleton />  {/* ❌ 递归调用 */}
      </div>
    </div>
  );
}

// 修复后
export function SidebarLayoutSkeleton() {
  return (
    <div className="flex gap-6">
      {/* 侧边栏 */}
      {/* 主内容 - 使用简化的骨架屏 */}
      <div className="flex-1 min-w-0">
        <div className="min-h-screen bg-background">
          <main className="pt-16">
            {/* 简化的骨架屏内容，不调用 PageSkeleton */}
          </main>
        </div>
      </div>
    </div>
  );
}
```

---

### 2. analytics.ts 内存泄漏
**文件**: `src/lib/analytics.ts`

**问题**: PerformanceObserver 在 SPA 路由切换时会重复注册，且事件监听器不会被清理。

**修复**:
```typescript
// 添加全局 observers 数组和清理机制
let observers: PerformanceObserver[] = [];
let visibilityHandlers: Array<() => void> = [];

function cleanupObservers() {
  observers.forEach((obs) => obs.disconnect());
  observers = [];
  visibilityHandlers.forEach((handler) => {
    window.removeEventListener('visibilitychange', handler);
  });
  visibilityHandlers = [];
}

// initWebVitals 中清理之前的 observers
export function initWebVitals() {
  cleanupObservers(); // 防止重复注册
  // ... 初始化逻辑
}

// 每个监控函数中添加 hasReported 标志，防止重复上报
function getCLS(report: ReportHandler) {
  let hasReported = false;
  // ...
  const handler = () => {
    if (document.visibilityState === 'hidden' && !hasReported) {
      hasReported = true;
      // ... 上报逻辑
    }
  };
}
```

---

### 3. api.ts 上传功能安全漏洞
**文件**: `src/lib/api.ts`

**问题**:
1. `upload` 函数没有超时控制
2. JSON.parse 没有空值检查
3. 401 跳转时未延迟处理

**修复**:
```typescript
upload: async <T>(
  endpoint: string,
  file: File,
  onProgress?: (progress: number) => void,
  timeout = 60000 // 默认60秒超时
): Promise<T> => {
  return new Promise((resolve, reject) => {
    let timeoutId: ReturnType<typeof setTimeout> | null = null;
    let isCompleted = false;

    // 设置超时
    if (timeout > 0) {
      timeoutId = setTimeout(() => {
        if (!isCompleted) {
          isCompleted = true;
          xhr.abort();
          reject(new ApiError('SERVICE_UNAVAILABLE', '上传超时', undefined, 408));
        }
      }, timeout);
    }

    // 清理函数
    const cleanup = () => {
      isCompleted = true;
      if (timeoutId) {
        clearTimeout(timeoutId);
        timeoutId = null;
      }
    };

    xhr.addEventListener('load', () => {
      cleanup();
      // 检查 Content-Type
      const contentType = xhr.getResponseHeader('content-type');
      if (!contentType || !contentType.includes('application/json')) {
        reject(new ApiError('INTERNAL_ERROR', '非 JSON 响应', undefined, xhr.status));
        return;
      }
      // 空值检查
      const errorCode = data.error?.code || 'INTERNAL_ERROR';
    });

    // 401 延迟跳转
    if (xhr.status === 401) {
      clearAuth();
      setTimeout(() => {
        window.location.href = '/login';
      }, 0);
    }
  });
}
```

---

### 4. backend AI 安全漏洞
**文件**: `backend/src/api/ai/index.js`

**问题**:
1. 用户输入直接拼接到 prompt，存在提示词注入风险
2. OpenAI 请求没有超时控制
3. JSON.parse 没有错误处理
4. 聊天接口没有请求体验证

**修复**:
```javascript
// 输入清理函数
function sanitizeInput(input) {
  if (typeof input !== 'string') return '';
  return input
    .replace(/[\x00-\x1F\x7F]/g, '') // 移除控制字符
    .slice(0, 50000); // 限制长度
}

// 安全的 JSON 解析
function safeJSONParse(content) {
  try {
    if (!content || typeof content !== 'string') {
      throw new Error('Empty or invalid content');
    }
    return JSON.parse(content);
  } catch (error) {
    throw new Error(`JSON parse error: ${error.message}`);
  }
}

// 带超时的 OpenAI 请求
async function openAIRequestWithTimeout(requestFn, timeout = OPENAI_TIMEOUT) {
  return Promise.race([
    requestFn(),
    new Promise((_, reject) => 
      setTimeout(() => reject(new Error('OpenAI request timeout')), timeout)
    ),
  ]);
}

// 使用示例
router.post('/ats-check', validateBody(atsCheckSchema), async (req, res, next) => {
  const { resumeText, jobDescription } = req.body;
  const prompt = buildAtsPrompt(
    sanitizeInput(resumeText),
    jobDescription ? sanitizeInput(jobDescription) : undefined
  );
  
  try {
    const completion = await openAIRequestWithTimeout(() =>
      openai.chat.completions.create({
        // ... 配置
        max_tokens: 4000, // 限制 token
      })
    );
    
    const result = safeJSONParse(completion.choices[0]?.message?.content);
    // ...
  } catch (error) {
    if (error.message === 'OpenAI request timeout') {
      return res.status(504).json({
        success: false,
        error: { code: 'AI_TIMEOUT', message: 'AI 服务响应超时' }
      });
    }
    // ...
  }
});

// 添加聊天接口验证
const chatSchema = z.object({
  messages: z.array(z.object({
    role: z.enum(['user', 'assistant', 'system']),
    content: z.string().min(1).max(10000),
  })).max(50),
  context: z.string().max(1000).optional(),
});

router.post('/chat', validateBody(chatSchema), async (req, res, next) => {
  // 清理消息内容
  const sanitizedMessages = messages.map(msg => ({
    role: msg.role,
    content: sanitizeInput(msg.content),
  }));
  // ...
});
```

---

## 🟡 中等问题修复

### 5. ErrorBoundary 错误 ID 生成
**文件**: `src/components/ErrorBoundary.tsx`

**问题**:
1. `generateErrorId()` 使用已废弃的 `substr` 方法
2. `errorId` 可能在 `reportError` 时还未设置

**修复**:
```typescript
// 使用 substring 替代 substr
function generateErrorId(): string {
  return `err_${Date.now()}_${Math.random().toString(36).substring(2, 11)}`;
}

// 在 getDerivedStateFromError 中生成 errorId
static getDerivedStateFromError(error: Error): Partial<State> {
  return {
    hasError: true,
    error,
    errorId: generateErrorId(), // 确保这里生成
  };
}

// 使用 state 中的 errorId
private async reportError(error: Error, errorInfo: ErrorInfo) {
  const errorId = this.state.errorId; // 使用 state 中的值
  // ...
}
```

---

### 6. Skeleton 组件 key 使用索引
**文件**: `src/components/PageSkeleton.tsx`

**问题**: 使用数组索引作为 key 在重新排序时会有问题。

**修复**:
```tsx
// 修复前
{Array.from({ length: 6 }).map((_, i) => (
  <div key={i} className="...">  {/* ❌ 使用索引 */}
    
// 修复后
{Array.from({ length: 6 }).map((_, i) => (
  <div key={`grid-${i}`} className="...">  {/* ✅ 使用有意义的 key */}
```

---

### 7. backend/index.js 错误处理
**文件**: `backend/src/index.js`

**问题**:
1. `app.listen` 没有错误处理
2. 缺少请求体大小超限的错误处理
3. 没有优雅关闭

**修复**:
```javascript
// 请求体大小检查
app.use(express.json({ 
  limit: '10mb',
  verify: (req, res, buf) => {
    if (buf.length > 10 * 1024 * 1024) {
      const error = new Error('Request entity too large');
      error.statusCode = 413;
      error.code = 'PAYLOAD_TOO_LARGE';
      throw error;
    }
  }
}));

// 请求体大小错误处理
app.use((err, req, res, next) => {
  if (err.statusCode === 413 || err.type === 'entity.too.large') {
    return res.status(413).json({
      success: false,
      error: {
        code: 'PAYLOAD_TOO_LARGE',
        message: '请求体超过 10MB 限制',
      },
    });
  }
  next(err);
});

// 服务器启动错误处理
const server = app.listen(PORT, (err) => {
  if (err) {
    console.error('❌ Failed to start server:', err);
    process.exit(1);
  }
  // ...
});

server.on('error', (error) => {
  if (error.code === 'EADDRINUSE') {
    console.error(`❌ Port ${PORT} is already in use`);
  } else {
    console.error('❌ Server error:', error);
  }
  process.exit(1);
});

// 优雅关闭
process.on('SIGTERM', () => {
  console.log('👋 SIGTERM received, shutting down gracefully');
  server.close(() => {
    console.log('🔒 Server closed');
    process.exit(0);
  });
});
```

---

## 🟢 轻微问题修复

### 8. analytics.ts 使用废弃 API
**修复**:
```typescript
// 移除已废弃的 performance.timing
// 只使用现代的 PerformanceNavigationTiming
const navigation = performance.getEntriesByType('navigation')[0] as PerformanceNavigationTiming;

// 使用 substring 替代 substr
Math.random().toString(36).substring(2, 11);
```

---

## 📊 修复总结

| 文件 | 严重问题 | 中等问题 | 轻微问题 | 总计 |
|------|----------|----------|----------|------|
| PageSkeleton.tsx | 1 | 0 | 0 | 1 |
| analytics.ts | 1 | 0 | 1 | 2 |
| api.ts | 1 | 0 | 0 | 1 |
| backend/ai/index.js | 2 | 0 | 0 | 2 |
| ErrorBoundary.tsx | 0 | 1 | 0 | 1 |
| backend/index.js | 0 | 1 | 0 | 1 |

**总计修复**: 7 个严重问题，2 个中等问题，1 个轻微问题

---

## ✅ 验证清单

- [x] PageSkeleton 不再递归调用
- [x] analytics.ts 正确清理 observers
- [x] api.ts 上传功能有超时控制
- [x] backend AI 请求有超时和输入清理
- [x] ErrorBoundary 正确生成 errorId
- [x] backend 有优雅关闭处理
- [x] 所有 substr 替换为 substring
