-- 008_resume_templates_seed.sql
-- 预设5套不同行业的ATS优化简历模板
-- 这些模板经过专业设计，确保ATS系统高兼容性

-- 清空现有示例模板，插入专业模板
DELETE FROM resume_templates WHERE slug IN (
  'modern-tech-pro', 
  'classic-finance-pro', 
  'minimal-creative-portfolio',
  'elegant-business-executive',
  'entry-level-graduate'
);

-- 插入5套专业ATS模板
INSERT INTO resume_templates (
  slug, name_zh, name_en, description_zh, description_en,
  thumbnail, preview_images, template_url,
  category, tags, ats_score, ats_notes,
  color_scheme, font_family, layout_type,
  download_count, use_count,
  status, is_featured, is_premium
) VALUES
-- 1. 技术岗 - 现代技术风
(
  'modern-tech-pro',
  '现代技术专业版',
  'Modern Tech Pro',
  '专为软件工程师、数据科学家设计的现代简洁模板。单栏布局，清晰的信息层级，完美适配ATS系统解析。突出技能矩阵和项目经验，让技术背景一目了然。',
  'Modern clean template designed for software engineers and data scientists. Single-column layout with clear information hierarchy, perfectly optimized for ATS parsing. Highlights skills matrix and project experience.',
  'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=400&h=560&fit=crop',
  ARRAY[
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=1120&fit=crop',
    'https://images.unsplash.com/photo-1517694712202-14dd9538aa97?w=800&h=1120&fit=crop&sat=-100'
  ],
  '/templates/modern-tech-pro.docx',
  'tech',
  ARRAY['ATS-Optimized', 'Skills Matrix', 'Project Focus'],
  98,
  '单栏布局确保ATS最佳解析；技能矩阵设计便于关键词匹配；项目描述区域突出技术栈和量化成果；避免使用表格和图形元素',
  'blue',
  'modern',
  'single',
  0,
  0,
  'active',
  true,
  false
),

-- 2. 金融岗 - 经典专业版
(
  'classic-finance-pro',
  '经典金融专业版',
  'Classic Finance Pro',
  '专为金融、咨询、法律行业设计的经典正式模板。传统时间线布局，强调工作经历和教育背景。深色调配色展现专业稳重形象，适合申请投行、四大、律所等保守行业。',
  'Classic formal template designed for finance, consulting, and legal industries. Traditional timeline layout emphasizing work experience and education. Deep color tones convey professional stability, ideal for investment banks, Big Four, and law firms.',
  'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=400&h=560&fit=crop',
  ARRAY[
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=1120&fit=crop',
    'https://images.unsplash.com/photo-1454165804606-c3d57bc86b40?w=800&h=1120&fit=crop&sat=-100'
  ],
  '/templates/classic-finance-pro.docx',
  'business',
  ARRAY['ATS-Optimized', 'Professional', 'Finance Focus'],
  97,
  '标准字体确保跨平台兼容性；传统布局HR最熟悉；证书和资质展示区域突出；量化业绩描述模板内置；避免任何装饰性元素',
  'black',
  'classic',
  'single',
  0,
  0,
  'active',
  true,
  false
),

-- 3. 创意岗 - 极简作品集版
(
  'minimal-creative-portfolio',
  '极简创意作品集版',
  'Minimal Creative Portfolio',
  '专为设计师、产品经理、市场营销人员打造的极简风格模板。大量留白让内容呼吸，精选的项目展示区域可以链接到作品集。在保持创意感的同时确保ATS可解析。',
  'Minimalist template for designers, product managers, and marketers. Generous white space lets content breathe, with curated project showcase areas that can link to portfolios. Maintains creative feel while ensuring ATS parseability.',
  'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=400&h=560&fit=crop',
  ARRAY[
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=1120&fit=crop',
    'https://images.unsplash.com/photo-1561070791-2526d30994b5?w=800&h=1120&fit=crop&sat=-100'
  ],
  '/templates/minimal-creative-portfolio.docx',
  'creative',
  ARRAY['ATS-Friendly', 'Portfolio Link', 'Clean Design'],
  95,
  '纯文本设计确保ATS完全可读；作品集链接区域清晰标注；技能标签云设计便于扫描；字体对比度经过WCAG标准测试',
  'gray',
  'modern',
  'single',
  0,
  0,
  'active',
  false,
  false
),

-- 4. 高管岗 - 优雅商务版
(
  'elegant-business-executive',
  '优雅商务高管版',
  'Elegant Business Executive',
  '专为C-level高管、总监、VP级别设计的优雅模板。精致的细节处理，高级配色方案，展现领导力与战略视野。突出管理规模、业绩成就和商业影响力。',
  'Elegant template designed for C-level executives, directors, and VPs. Refined details with premium color scheme showcasing leadership and strategic vision. Highlights team size, achievements, and business impact.',
  'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=400&h=560&fit=crop',
  ARRAY[
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=1120&fit=crop',
    'https://images.unsplash.com/photo-1486406146926-c627a92ad1ab?w=800&h=1120&fit=crop&sat=-100'
  ],
  '/templates/elegant-business-executive.docx',
  'business',
  ARRAY['Executive Level', 'Leadership Focus', 'ATS-Optimized'],
  96,
  '管理规模量化展示；业绩数据突出区域；战略项目描述框架；避免过于花哨的设计元素；标准章节顺序确保ATS解析',
  'navy',
  'elegant',
  'single',
  0,
  0,
  'active',
  true,
  true
),

-- 5. 应届生 - 入门级潜力版
(
  'entry-level-graduate',
  '应届生入门级潜力版',
  'Entry Level Graduate',
  '专为应届毕业生和零经验求职者设计的模板。教育背景优先展示，突出实习经历、课程项目和可迁移技能。帮助新人突破"需要经验才能获得经验"的死循环。',
  'Template designed for new graduates and entry-level job seekers. Education section prioritized, highlighting internships, course projects, and transferable skills. Helps break the "need experience to get experience" catch-22.',
  'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=400&h=560&fit=crop',
  ARRAY[
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=1120&fit=crop',
    'https://images.unsplash.com/photo-1523240795612-9a054b0db644?w=800&h=1120&fit=crop&sat=-100'
  ],
  '/templates/entry-level-graduate.docx',
  'entry',
  ARRAY['New Graduate', 'Internship Focus', 'Skills First'],
  97,
  '教育背景区域突出；实习经历描述指导；课程项目成果量化；技能优先于工作经历；相关课程展示区域；社团活动领导力体现',
  'green',
  'modern',
  'single',
  0,
  0,
  'active',
  true,
  false
);

-- 更新ID序列（如果需要）
SELECT setval('resume_templates_id_seq', (SELECT MAX(id) FROM resume_templates));

-- 添加更新时间戳
UPDATE resume_templates SET updated_at = NOW() WHERE slug IN (
  'modern-tech-pro', 
  'classic-finance-pro', 
  'minimal-creative-portfolio',
  'elegant-business-executive',
  'entry-level-graduate'
);
