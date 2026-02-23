# 首页优化建议

## 🔴 严重性能问题

### 1.1 AtsQuickTestFloat 组件优化

**文件**: `src/pages/Home.tsx`

**问题**:
- 组件在首页直接渲染，占用大量内存（包含文件上传、扫描状态、弹窗等）
- `setTimeout` 未清理，可能导致内存泄漏
- 文件上传没有大小限制
- 弹窗使用 fixed 定位，但没有处理 body 滚动锁定

**优化方案**:

```typescript
// 1. 使用动态导入和懒加载
const AtsQuickTestFloat = lazy(() => import('@/components/AtsQuickTestFloat'));

// 2. 添加 Intersection Observer，只在可视区域加载
function useInViewport(ref: RefObject<HTMLElement>) {
  const [isVisible, setIsVisible] = useState(false);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.disconnect(); // 只触发一次
        }
      },
      { threshold: 0.1 }
    );
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [ref]);
  
  return isVisible;
}

// 3. 优化后的组件
function AtsQuickTestFloat({ collapsedByDefault = false }: AtsQuickTestFloatProps) {
  // 清理 setTimeout
  useEffect(() => {
    const timers: NodeJS.Timeout[] = [];
    
    const startScan = (file: File) => {
      // 验证文件大小（最大 10MB）
      if (file.size > 10 * 1024 * 1024) {
        toast.error('文件大小不能超过 10MB');
        return;
      }
      
      // ... 其他逻辑
      
      timers.push(setTimeout(() => setProgress(65), 300));
      timers.push(setTimeout(() => setProgress(100), 900));
      timers.push(setTimeout(() => { /* ... */ }, 1300));
    };
    
    return () => timers.forEach(clearTimeout);
  }, []);
  
  // 弹窗显示时锁定 body 滚动
  useEffect(() => {
    if (showReport) {
      const originalStyle = window.getComputedStyle(document.body).overflow;
      document.body.style.overflow = 'hidden';
      return () => { document.body.style.overflow = originalStyle; };
    }
  }, [showReport]);
}
```

---

### 1.2 图片懒加载和优化

**文件**: `src/sections/Hero.tsx`

**问题**:
- 首屏图片直接使用外部 URL (unsplash)，无优化
- 没有使用 WebP 格式
- 缺少图片占位符
- 没有响应式图片

**优化方案**:

```typescript
// 1. 使用优化的图片组件
import { useState } from 'react';

interface OptimizedImageProps {
  src: string;
  alt: string;
  className?: string;
  placeholderColor?: string;
}

function OptimizedImage({ src, alt, className, placeholderColor = '#f6f6f6' }: OptimizedImageProps) {
  const [isLoaded, setIsLoaded] = useState(false);
  
  return (
    <div className="relative" style={{ backgroundColor: placeholderColor }}>
      {!isLoaded && (
        <div className="absolute inset-0 animate-pulse bg-gray-200" />
      )}
      <img
        src={src}
        alt={alt}
        className={`${className} ${isLoaded ? 'opacity-100' : 'opacity-0'} transition-opacity duration-300`}
        loading="eager" // 首屏图片使用 eager
        onLoad={() => setIsLoaded(true)}
      />
    </div>
  );
}

// 2. Hero 图片使用响应式
<img
  srcSet="
    https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&q=80 400w,
    https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&q=80 800w,
    https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=1200&q=80 1200w
  "
  sizes="(max-width: 768px) 100vw, 50vw"
  src="https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&q=80"
  alt="Resume Builder Dashboard"
  className="w-full h-auto"
/>
```

---

## 🟡 中等优化

### 2.1 GSAP ScrollTrigger 性能优化

**文件**: `src/sections/Features.tsx`, `HowItWorks.tsx`, `Pricing.tsx`

**问题**:
- 使用 `document.querySelector` 而不是 ref
- 每个元素创建单独的 ScrollTrigger，数量过多
- 缺少 `prefers-reduced-motion` 支持
- 动画在移动设备上可能过于复杂

**优化方案**:

```typescript
// 1. 使用 ref 而不是 document.querySelector
const featureRefs = useRef<(HTMLDivElement | null)[]>([]);

// 2. 批量创建动画，减少 ScrollTrigger 数量
useEffect(() => {
  const ctx = gsap.context(() => {
    // 使用 batch 批量处理
    ScrollTrigger.batch('.feature-item', {
      onEnter: (elements) => {
        gsap.fromTo(
          elements,
          { x: -30, opacity: 0 },
          { x: 0, opacity: 1, duration: 0.5, stagger: 0.1, ease: 'expo.out' }
        );
      },
      start: 'top 80%',
    });
  }, sectionRef);

  return () => ctx.revert();
}, []);

// 3. 添加 prefers-reduced-motion 检测
function useReducedMotion() {
  const [prefersReducedMotion, setPrefersReducedMotion] = useState(false);
  
  useEffect(() => {
    const mediaQuery = window.matchMedia('(prefers-reduced-motion: reduce)');
    setPrefersReducedMotion(mediaQuery.matches);
    
    const handler = (e: MediaQueryListEvent) => setPrefersReducedMotion(e.matches);
    mediaQuery.addEventListener('change', handler);
    return () => mediaQuery.removeEventListener('change', handler);
  }, []);
  
  return prefersReducedMotion;
}

// 4. 在组件中使用
const prefersReducedMotion = useReducedMotion();

useEffect(() => {
  if (prefersReducedMotion) return; // 跳过动画
  
  const ctx = gsap.context(() => {
    // 动画逻辑
  }, sectionRef);

  return () => ctx.revert();
}, [prefersReducedMotion]);
```

---

### 2.2 localStorage 读取优化

**文件**: `src/sections/Pricing.tsx`

**问题**:
- 每次渲染都读取 localStorage，阻塞主线程
- 没有错误边界处理

**优化方案**:

```typescript
// 1. 使用自定义 hook 缓存 localStorage
function useLocalStorage<T>(key: string, defaultValue: T): [T, boolean] {
  const [value, setValue] = useState<T>(defaultValue);
  const [isLoading, setIsLoading] = useState(true);
  
  useEffect(() => {
    // 使用 requestIdleCallback 延迟读取
    const readStorage = () => {
      try {
        const raw = localStorage.getItem(key);
        if (raw) {
          setValue(JSON.parse(raw));
        }
      } catch (e) {
        console.error('Failed to read localStorage:', e);
      } finally {
        setIsLoading(false);
      }
    };
    
    if ('requestIdleCallback' in window) {
      requestIdleCallback(readStorage, { timeout: 1000 });
    } else {
      setTimeout(readStorage, 0);
    }
  }, [key]);
  
  return [value, isLoading];
}

// 2. 在组件中使用
const [plans, isLoading] = useLocalStorage<PricingPlan[]>('pricingPlans', defaultPlans);

if (isLoading) {
  return <PricingSkeleton />; // 显示骨架屏
}
```

---

### 2.3 FAQ 动画优化

**文件**: `src/sections/FAQ.tsx`

**问题**:
- 使用 `max-height` 做展开动画，会触发重排
- 默认展开第一个 FAQ，影响 CLS
- 使用 index 作为 key

**优化方案**:

```typescript
// 1. 使用 CSS Grid 做动画（性能更好）
.faq-content {
  display: grid;
  grid-template-rows: 0fr;
  transition: grid-template-rows 0.3s ease;
}

.faq-content.open {
  grid-template-rows: 1fr;
}

.faq-content-inner {
  overflow: hidden;
}

// 2. 优化后的组件
const [openId, setOpenId] = useState<string | null>(null); // 默认不展开

{faqs.map((faq) => (
  <div key={faq.question}> {/* 使用稳定 key */}
    <div className={`faq-content ${openId === faq.question ? 'open' : ''}`}>
      <div className="faq-content-inner">
        {faq.answer}
      </div>
    </div>
  </div>
))}
```

---

## 🟢 轻微优化

### 3.1 组件懒加载

**文件**: `src/pages/Home.tsx`

非首屏组件应该懒加载：

```typescript
// 1. 分离首屏和非首屏组件
import Hero from '@/sections/Hero';
import ClientLogos from '@/sections/ClientLogos';
import Features from '@/sections/Features';

// 非首屏懒加载
const HowItWorks = lazy(() => import('@/sections/HowItWorks'));
const Templates = lazy(() => import('@/sections/Templates'));
const Pricing = lazy(() => import('@/sections/Pricing'));
const Testimonials = lazy(() => import('@/sections/Testimonials'));
const FAQ = lazy(() => import('@/sections/FAQ'));
const CTA = lazy(() => import('@/sections/CTA'));

// 2. 使用 Intersection Observer 预加载
function useLazyImport(importFn: () => Promise<any>, ref: RefObject<HTMLElement>) {
  const [Component, setComponent] = useState<ComponentType | null>(null);
  
  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          importFn().then((mod) => setComponent(() => mod.default));
          observer.disconnect();
        }
      },
      { rootMargin: '200px' } // 提前 200px 加载
    );
    
    if (ref.current) observer.observe(ref.current);
    return () => observer.disconnect();
  }, [importFn, ref]);
  
  return Component;
}
```

---

### 3.2 CSS 动画优化

**文件**: `src/sections/ClientLogos.tsx`

无限滚动动画优化：

```css
/* 1. 使用 will-change 提示浏览器 */
.logo-scroller {
  will-change: transform;
}

/* 2. 使用 transform 而不是 left/right */
@keyframes scroll {
  from {
    transform: translateX(0);
  }
  to {
    transform: translateX(-50%);
  }
}

/* 3. 使用 contain 限制重排范围 */
.logo-scroller {
  contain: layout style paint;
}
```

---

## 📊 优化效果预估

| 优化项 | 预期效果 | 优先级 |
|--------|----------|--------|
| AtsQuickTestFloat 懒加载 | 首屏加载减少 30% | 🔴 高 |
| 图片优化 | LCP 减少 50% | 🔴 高 |
| GSAP 优化 | 减少主线程阻塞 | 🟡 中 |
| localStorage 延迟读取 | 减少 INP | 🟡 中 |
| 组件懒加载 | 减少初始 JS 体积 | 🟢 低 |

---

## 🛠️ 实施建议

1. **第一阶段**（立即实施）:
   - AtsQuickTestFloat 懒加载
   - 图片添加 loading="lazy"
   - 清理 setTimeout

2. **第二阶段**（本周内）:
   - GSAP 动画优化
   - localStorage 缓存

3. **第三阶段**（本月内）:
   - 组件懒加载
   - 添加骨架屏
