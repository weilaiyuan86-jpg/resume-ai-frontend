import express from 'express';

const router = express.Router();

let articles = [
  {
    id: '1',
    slug: 'ats-friendly-tech-resume',
    title: '如何写出ATS友好的技术简历',
    excerpt: '学习如何优化你的简历，确保通过申请人追踪系统的筛选',
    content: '',
    category: 'resume',
    tags: ['ATS', '技术简历', '求职技巧'],
    author: 'EvalShare Team',
    status: 'published',
    publishDate: '2024-01-15',
    updatedAt: '2024-01-15',
    views: 3240,
    featured: true,
    seoTitle: 'ATS友好的技术简历写作指南 | EvalShare',
    seoDescription: '学习如何写出通过ATS筛选的技术简历，提高面试机会',
    keywords: ['ATS简历', '技术简历', '简历优化', '求职'],
    coverImage: 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=600&h=400&fit=crop',
    readTimeMinutes: 8,
    language: 'zh',
  },
  {
    id: '2',
    slug: 'h1b-visa-guide-2024',
    title: '2024年美国H1B签证申请全攻略',
    excerpt: '最新H1B签证申请流程、时间线和注意事项',
    content: '',
    category: 'visa',
    tags: ['H1B', '工作签证', '美国求职'],
    author: 'EvalShare Team',
    status: 'published',
    publishDate: '2024-01-10',
    updatedAt: '2024-01-10',
    views: 5120,
    featured: true,
    seoTitle: '2024 H1B签证申请指南 | 完整流程和时间线',
    seoDescription: '2024年最新H1B签证申请攻略，包含时间线、材料清单和注意事项',
    keywords: ['H1B签证', '美国工作签证', 'H1B申请', '美国求职'],
    coverImage: 'https://images.unsplash.com/photo-1554224155-6726b3ff858f?w=600&h=400&fit=crop',
    readTimeMinutes: 15,
    language: 'zh',
  },
];

const buildSuccess = (data) => ({
  success: true,
  data,
});

const buildError = (code, message, status = 400) => ({
  status,
  body: {
    success: false,
    error: {
      code,
      message,
    },
  },
});

router.get('/', (req, res) => {
  const { lang, status = 'published' } = req.query;

  let list = [...articles];

  if (lang === 'zh' || lang === 'en') {
    list = list.filter((a) => a.language === lang);
  }

  if (status === 'published') {
    list = list.filter((a) => a.status === 'published');
  }

  res.json(buildSuccess(list));
});

router.get('/:id', (req, res) => {
  const { id } = req.params;
  const article = articles.find((a) => a.id === id || a.slug === id);

  if (!article) {
    const err = buildError('NOT_FOUND', 'Article not found', 404);
    res.status(err.status).json(err.body);
    return;
  }

  res.json(buildSuccess(article));
});

router.post('/', (req, res) => {
  const {
    title,
    slug,
    excerpt,
    content,
    category,
    tags,
    author,
    status,
    publishDate,
    views,
    featured,
    seoTitle,
    seoDescription,
    keywords,
    coverImage,
    readTimeMinutes,
    language,
  } = req.body || {};

  if (!title || !slug || !category || !language) {
    const err = buildError('VALIDATION_ERROR', 'Missing required fields', 400);
    res.status(err.status).json(err.body);
    return;
  }

  const exists = articles.some((a) => a.slug === slug);
  if (exists) {
    const err = buildError('CONFLICT', 'Slug already exists', 409);
    res.status(err.status).json(err.body);
    return;
  }

  const now = new Date().toISOString().slice(0, 10);
  const article = {
    id: String(Date.now()),
    slug,
    title,
    excerpt: excerpt || '',
    content: content || '',
    category,
    tags: Array.isArray(tags) ? tags : [],
    author: author || 'EvalShare Team',
    status: status === 'draft' ? 'draft' : 'published',
    publishDate: publishDate || now,
    updatedAt: now,
    views: typeof views === 'number' ? views : 0,
    featured: !!featured,
    seoTitle: seoTitle || title,
    seoDescription: seoDescription || excerpt || '',
    keywords: Array.isArray(keywords) ? keywords : [],
    coverImage: coverImage || '',
    readTimeMinutes: typeof readTimeMinutes === 'number' ? readTimeMinutes : 8,
    language,
  };

  articles.push(article);

  res.status(201).json(buildSuccess(article));
});

router.put('/:id', (req, res) => {
  const { id } = req.params;
  const index = articles.findIndex((a) => a.id === id);

  if (index === -1) {
    const err = buildError('NOT_FOUND', 'Article not found', 404);
    res.status(err.status).json(err.body);
    return;
  }

  const prev = articles[index];
  const next = {
    ...prev,
    ...req.body,
    id: prev.id,
    slug: req.body.slug || prev.slug,
    language: req.body.language || prev.language,
    updatedAt: new Date().toISOString().slice(0, 10),
  };

  articles[index] = next;

  res.json(buildSuccess(next));
});

router.delete('/:id', (req, res) => {
  const { id } = req.params;
  const index = articles.findIndex((a) => a.id === id);

  if (index === -1) {
    const err = buildError('NOT_FOUND', 'Article not found', 404);
    res.status(err.status).json(err.body);
    return;
  }

  const removed = articles[index];
  articles.splice(index, 1);

  res.json(buildSuccess({ id: removed.id }));
});

export { router as blogRouter };

