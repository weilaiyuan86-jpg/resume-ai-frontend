# 图片优化指南

## 手动替换步骤

### 1. 查找未优化的图片

```bash
grep -r "<img " src/pages src/components --include="*.tsx" | grep -v "OptimizedImage"
```

### 2. 替换为 OptimizedImage

**旧代码：**
```tsx
<img src={image} alt="Description" />
```

**新代码：**
```tsx
<OptimizedImage
  src={image}
  alt="Description"
  loading="lazy"
  width={800}
  height={600}
  className="w-full h-auto"
/>
```

### 3. 添加导入

```tsx
import { OptimizedImage } from '@/components/OptimizedImage';
```

## 需要优化的文件

请手动替换以下文件中的 img 标签：

- [ ] src/pages/Templates.tsx (2 处)
- [ ] src/pages/admin/TemplateManagement.tsx (3 处)
- [ ] src/components/AIArticleGenerator.tsx (1 处)
