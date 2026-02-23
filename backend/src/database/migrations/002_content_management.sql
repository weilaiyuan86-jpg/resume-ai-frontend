-- 内容管理系统数据库迁移
-- Migration: 002_content_management

-- 1. 博客分类表
CREATE TABLE IF NOT EXISTS blog_categories (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(100) NOT NULL UNIQUE,
  name_zh         VARCHAR(200) NOT NULL,
  name_en         VARCHAR(200),
  description_zh  TEXT,
  description_en  TEXT,
  icon            VARCHAR(100),
  sort_order      INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 2. 博客文章表
CREATE TABLE IF NOT EXISTS blog_posts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(200) NOT NULL UNIQUE,
  title_zh        VARCHAR(300) NOT NULL,
  title_en        VARCHAR(300),
  summary_zh      TEXT,
  summary_en      TEXT,
  content_zh      TEXT NOT NULL,
  content_en      TEXT,
  cover_image     VARCHAR(500),
  category_id     UUID REFERENCES blog_categories(id),
  
  -- SEO 字段
  meta_title_zh   VARCHAR(300),
  meta_title_en   VARCHAR(300),
  meta_desc_zh    TEXT,
  meta_desc_en    TEXT,
  keywords        TEXT[],
  
  -- 作者信息
  author_name     VARCHAR(100),
  author_avatar   VARCHAR(500),
  author_bio      TEXT,
  
  -- 统计
  view_count      INTEGER DEFAULT 0,
  like_count      INTEGER DEFAULT 0,
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'draft', -- draft, published, archived
  published_at    TIMESTAMPTZ,
  is_featured     BOOLEAN DEFAULT false,
  
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID,
  updated_by      UUID
);

-- 3. 文章标签表
CREATE TABLE IF NOT EXISTS blog_tags (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_zh         VARCHAR(100) NOT NULL,
  name_en         VARCHAR(100),
  slug            VARCHAR(100) NOT NULL UNIQUE,
  usage_count     INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 4. 文章-标签关联表
CREATE TABLE IF NOT EXISTS blog_post_tags (
  post_id         UUID REFERENCES blog_posts(id) ON DELETE CASCADE,
  tag_id          UUID REFERENCES blog_tags(id) ON DELETE CASCADE,
  PRIMARY KEY (post_id, tag_id)
);

-- 5. 简历模板表
CREATE TABLE IF NOT EXISTS resume_templates (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(100) NOT NULL UNIQUE,
  name_zh         VARCHAR(200) NOT NULL,
  name_en         VARCHAR(200),
  description_zh  TEXT,
  description_en  TEXT,
  
  -- 模板文件
  thumbnail       VARCHAR(500),      -- 缩略图
  preview_images  TEXT[],            -- 预览图列表
  template_url    VARCHAR(500),      -- 模板文件地址
  
  -- 分类和标签
  category        VARCHAR(50),       -- tech, business, creative, simple
  tags            TEXT[],
  
  -- ATS 评分
  ats_score       INTEGER DEFAULT 95,
  ats_notes       TEXT,
  
  -- 样式配置
  color_scheme    VARCHAR(50),       -- blue, green, dark, etc.
  font_family     VARCHAR(100),
  layout_type     VARCHAR(50),       -- single, double, creative
  
  -- 使用统计
  download_count  INTEGER DEFAULT 0,
  use_count       INTEGER DEFAULT 0,
  
  -- 状态
  status          VARCHAR(20) DEFAULT 'active', -- active, inactive
  is_featured     BOOLEAN DEFAULT false,
  is_premium      BOOLEAN DEFAULT false,
  
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  created_by      UUID,
  updated_by      UUID
);

-- 6. 热门话题表
CREATE TABLE IF NOT EXISTS hot_topics (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  slug            VARCHAR(100) NOT NULL UNIQUE,
  name_zh         VARCHAR(200) NOT NULL,
  name_en         VARCHAR(200),
  search_count    INTEGER DEFAULT 0,
  post_count      INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  sort_order      INTEGER DEFAULT 0,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 7. 团队成员表
CREATE TABLE IF NOT EXISTS team_members (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name_zh         VARCHAR(100) NOT NULL,
  name_en         VARCHAR(100),
  role_zh         VARCHAR(200),
  role_en         VARCHAR(200),
  bio_zh          TEXT,
  bio_en          TEXT,
  avatar          VARCHAR(500),
  email           VARCHAR(200),
  linkedin        VARCHAR(500),
  sort_order      INTEGER DEFAULT 0,
  is_active       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_blog_posts_category ON blog_posts(category_id);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status ON blog_posts(status);
CREATE INDEX IF NOT EXISTS idx_blog_posts_published_at ON blog_posts(published_at);
CREATE INDEX IF NOT EXISTS idx_blog_posts_featured ON blog_posts(is_featured);
CREATE INDEX IF NOT EXISTS idx_blog_posts_created_at ON blog_posts(created_at);
CREATE INDEX IF NOT EXISTS idx_templates_category ON resume_templates(category);
CREATE INDEX IF NOT EXISTS idx_templates_status ON resume_templates(status);
CREATE INDEX IF NOT EXISTS idx_templates_featured ON resume_templates(is_featured);

-- 插入默认分类数据
INSERT INTO blog_categories (slug, name_zh, name_en, description_zh, description_en, icon, sort_order) VALUES
('resume', '简历评估与优化', 'Resume & ATS', '简历优化技巧和ATS系统解析', 'Resume optimization tips and ATS guide', 'FileText', 1),
('interview', '面试准备', 'Interview', '面试技巧、题库和模拟练习', 'Interview skills, questions and practice', 'Users', 2),
('visa', '签证指南', 'Visa & Status', 'OPT、H1B、绿卡等签证资讯', 'OPT, H1B, Green card guides', 'Globe', 3),
('career', '职业发展', 'Career Growth', '职业规划、跳槽、晋升指南', 'Career planning, job hopping, promotion', 'Target', 4),
('networking', '社交技巧', 'Networking', 'LinkedIn、人脉拓展、内推技巧', 'LinkedIn, networking, referral tips', 'Zap', 5)
ON CONFLICT (slug) DO NOTHING;

-- 插入默认热门话题
INSERT INTO hot_topics (slug, name_zh, name_en, search_count, post_count, sort_order) VALUES
('faang', 'FAANG 面经', 'FAANG interviews', 156, 45, 1),
('opt', 'OPT 延期', 'OPT extension', 89, 23, 2),
('h1b', 'H1B 抽签', 'H1B lottery', 124, 38, 3),
('salary', '薪资谈判', 'Salary negotiation', 76, 19, 4),
('ats', 'ATS 优化', 'ATS optimization', 98, 28, 5),
('behavioral', '行为面试', 'Behavioral interview', 67, 22, 6),
('system-design', '系统设计', 'System design', 54, 15, 7),
('green-card', '绿卡申请', 'Green card', 82, 31, 8),
('startup', '创业签证', 'Startup visa', 43, 12, 9),
('remote', '远程工作', 'Remote work', 61, 18, 10)
ON CONFLICT (slug) DO NOTHING;

-- 插入示例博客文章
INSERT INTO blog_posts (
  slug, title_zh, title_en, summary_zh, summary_en, content_zh, content_en,
  cover_image, category_id, author_name, author_avatar, author_bio,
  status, published_at, is_featured, view_count
) VALUES (
  'ats-optimization-guide',
  '如何通过ATS筛选：简历优化完全指南',
  'How to Pass ATS Screening: Complete Resume Optimization Guide',
  '90%的大厂使用ATS系统筛选简历。学习如何优化简历，让你的申请通过初筛。',
  '90% of large companies use ATS to screen resumes. Learn how to optimize yours.',
  '<h2>什么是ATS系统？</h2><p>ATS（Applicant Tracking System）是...</p>',
  '<h2>What is ATS?</h2><p>ATS (Applicant Tracking System) is...</p>',
  'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=800&h=400&fit=crop',
  (SELECT id FROM blog_categories WHERE slug = 'resume'),
  '张明远',
  'https://images.unsplash.com/photo-1472099645785-5658abf4ff4e?w=200&h=200&fit=crop',
  '前Google HR，10年招聘经验',
  'published',
  NOW(),
  true,
  1250
) ON CONFLICT (slug) DO NOTHING;

-- 插入示例模板
INSERT INTO resume_templates (
  slug, name_zh, name_en, description_zh, description_en,
  thumbnail, category, ats_score, color_scheme, layout_type,
  status, is_featured
) VALUES
('modern-tech', '现代技术风', 'Modern Tech', '简洁现代，适合技术岗位', 'Clean and modern, perfect for tech roles',
 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=560&fit=crop', 'tech', 98, 'blue', 'single', 'active', true),

('classic-pro', '经典专业', 'Classic Pro', '传统布局，适合金融咨询', 'Traditional layout, ideal for finance/consulting',
 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=560&fit=crop', 'business', 96, 'black', 'single', 'active', true),

('minimal', '极简风格', 'Minimal', '极简设计，突出内容', 'Minimalist design, content-focused',
 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=560&fit=crop', 'simple', 95, 'gray', 'single', 'active', false),

('creative', '创意设计', 'Creative', '独特设计，适合创意行业', 'Unique design for creative industries',
 'https://images.unsplash.com/photo-1586281380349-632531db7ed4?w=400&h=560&fit=crop', 'creative', 92, 'purple', 'creative', 'active', false)
ON CONFLICT (slug) DO NOTHING;

-- 更新时间戳触发器
CREATE OR REPLACE FUNCTION update_updated_at_column()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

-- 为各表添加更新时间戳触发器
DROP TRIGGER IF EXISTS update_blog_categories_updated_at ON blog_categories;
CREATE TRIGGER update_blog_categories_updated_at
  BEFORE UPDATE ON blog_categories
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_blog_posts_updated_at ON blog_posts;
CREATE TRIGGER update_blog_posts_updated_at
  BEFORE UPDATE ON blog_posts
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_resume_templates_updated_at ON resume_templates;
CREATE TRIGGER update_resume_templates_updated_at
  BEFORE UPDATE ON resume_templates
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_hot_topics_updated_at ON hot_topics;
CREATE TRIGGER update_hot_topics_updated_at
  BEFORE UPDATE ON hot_topics
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();

DROP TRIGGER IF EXISTS update_team_members_updated_at ON team_members;
CREATE TRIGGER update_team_members_updated_at
  BEFORE UPDATE ON team_members
  FOR EACH ROW
  EXECUTE FUNCTION update_updated_at_column();
