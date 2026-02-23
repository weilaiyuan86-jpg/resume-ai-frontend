-- 内容质量管理系统数据库迁移
-- 创建时间：2026-02-22

-- 1. 为 blog_posts 表添加质量相关字段
ALTER TABLE blog_posts 
ADD COLUMN IF NOT EXISTS quality_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS seo_score INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS word_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS read_time_minutes INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS difficulty VARCHAR(20) DEFAULT 'intermediate',
ADD COLUMN IF NOT EXISTS last_reviewed_at TIMESTAMP,
ADD COLUMN IF NOT EXISTS likes INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS shares INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS comments_count INTEGER DEFAULT 0,
ADD COLUMN IF NOT EXISTS table_of_contents JSONB,
ADD COLUMN IF NOT EXISTS related_posts TEXT[],
ADD COLUMN IF NOT EXISTS resources JSONB;

-- 2. 创建内容质量问题表
CREATE TABLE IF NOT EXISTS content_quality_issues (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES blog_posts(id) ON DELETE CASCADE,
  type VARCHAR(20) NOT NULL CHECK (type IN ('error', 'warning', 'info')),
  message TEXT NOT NULL,
  suggestion TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

-- 3. 创建索引
CREATE INDEX IF NOT EXISTS idx_blog_posts_quality_score ON blog_posts(quality_score);
CREATE INDEX IF NOT EXISTS idx_blog_posts_seo_score ON blog_posts(seo_score);
CREATE INDEX IF NOT EXISTS idx_blog_posts_status_quality ON blog_posts(status, quality_score);
CREATE INDEX IF NOT EXISTS idx_content_quality_issues_post_id ON content_quality_issues(post_id);

-- 4. 创建关键词研究相关表
CREATE TABLE IF NOT EXISTS keyword_research (
  id SERIAL PRIMARY KEY,
  keyword VARCHAR(255) NOT NULL,
  search_volume INTEGER DEFAULT 0,
  difficulty INTEGER DEFAULT 0,
  cpc DECIMAL(10, 2) DEFAULT 0,
  trend JSONB,
  related_keywords TEXT[],
  created_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_keyword_research_keyword ON keyword_research(keyword);
CREATE INDEX IF NOT EXISTS idx_keyword_research_volume ON keyword_research(search_volume);

-- 5. 创建关键词分组表
CREATE TABLE IF NOT EXISTS keyword_groups (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  description TEXT,
  keywords TEXT[] DEFAULT '{}',
  created_by INTEGER REFERENCES users(id),
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_keyword_groups_name ON keyword_groups(name);

-- 6. 创建关键词分组关联表
CREATE TABLE IF NOT EXISTS keyword_group_items (
  id SERIAL PRIMARY KEY,
  group_id INTEGER REFERENCES keyword_groups(id) ON DELETE CASCADE,
  keyword_id INTEGER REFERENCES keyword_research(id) ON DELETE CASCADE,
  created_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(group_id, keyword_id)
);

-- 7. 创建内容日历表
CREATE TABLE IF NOT EXISTS content_calendar (
  id SERIAL PRIMARY KEY,
  title VARCHAR(255) NOT NULL,
  type VARCHAR(20) NOT NULL CHECK (type IN ('blog', 'social', 'newsletter')),
  status VARCHAR(20) NOT NULL DEFAULT 'draft' CHECK (status IN ('draft', 'scheduled', 'published')),
  publish_date TIMESTAMP NOT NULL,
  author_id INTEGER REFERENCES users(id),
  post_id INTEGER REFERENCES blog_posts(id),
  keywords TEXT[],
  notes TEXT,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_content_calendar_publish_date ON content_calendar(publish_date);
CREATE INDEX IF NOT EXISTS idx_content_calendar_status ON content_calendar(status);

-- 8. 创建评论表
CREATE TABLE IF NOT EXISTS comments (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES blog_posts(id) ON DELETE CASCADE,
  user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
  parent_id INTEGER REFERENCES comments(id) ON DELETE CASCADE,
  content TEXT NOT NULL,
  status VARCHAR(20) DEFAULT 'pending' CHECK (status IN ('pending', 'approved', 'rejected')),
  likes INTEGER DEFAULT 0,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_comments_post_id ON comments(post_id);
CREATE INDEX IF NOT EXISTS idx_comments_parent_id ON comments(parent_id);
CREATE INDEX IF NOT EXISTS idx_comments_status ON comments(status);

-- 9. 创建分享统计表
CREATE TABLE IF NOT EXISTS share_stats (
  id SERIAL PRIMARY KEY,
  post_id INTEGER REFERENCES blog_posts(id) ON DELETE CASCADE,
  platform VARCHAR(50) NOT NULL,
  share_count INTEGER DEFAULT 0,
  last_shared_at TIMESTAMP,
  created_at TIMESTAMP DEFAULT NOW(),
  updated_at TIMESTAMP DEFAULT NOW(),
  UNIQUE(post_id, platform)
);

-- 10. 插入示例数据
-- 示例关键词
INSERT INTO keyword_research (keyword, search_volume, difficulty, cpc, trend) VALUES
('ATS 简历', 5000, 45, 2.5, '[60, 65, 70, 75, 80, 85, 90, 95, 100, 105, 110, 120]'),
('简历优化', 3500, 40, 3.0, '[40, 42, 45, 48, 50, 55, 58, 60, 65, 68, 70, 75]'),
('求职技巧', 2800, 35, 1.8, '[30, 32, 35, 38, 40, 42, 45, 48, 50, 52, 55, 58]'),
('面试准备', 4200, 50, 2.2, '[50, 55, 58, 60, 65, 68, 70, 75, 78, 80, 85, 90]'),
('简历模板', 6000, 55, 1.5, '[70, 72, 75, 78, 80, 85, 88, 90, 95, 98, 100, 105]')
ON CONFLICT DO NOTHING;

-- 示例关键词分组
INSERT INTO keyword_groups (name, description, keywords) VALUES
('ATS 优化', '与 ATS 简历优化相关的关键词', ARRAY['ATS 简历', '简历优化', '关键词匹配']),
('求职技巧', '求职过程中的技巧和建议', ARRAY['求职技巧', '面试准备', '职业规划']),
('简历写作', '简历写作相关的关键词', ARRAY['简历模板', '简历格式', '简历内容'])
ON CONFLICT DO NOTHING;

-- 更新现有文章的质量评分（示例）
UPDATE blog_posts 
SET 
  quality_score = FLOOR(RANDOM() * 30 + 60)::INTEGER,
  seo_score = FLOOR(RANDOM() * 25 + 65)::INTEGER,
  word_count = FLOOR(RANDOM() * 2000 + 1000)::INTEGER,
  read_time_minutes = FLOOR(RANDOM() * 10 + 5)::INTEGER
WHERE quality_score = 0;

-- 11. 创建视图：内容质量概览
CREATE OR REPLACE VIEW content_quality_overview AS
SELECT 
  bp.id,
  bp.title,
  bp.slug,
  bp.status,
  bp.quality_score,
  bp.seo_score,
  bp.word_count,
  bp.read_time_minutes,
  bp.views,
  bp.likes,
  bp.shares,
  bp.publish_date,
  bp.updated_at,
  COUNT(cqi.id) as issues_count,
  COUNT(CASE WHEN cqi.type = 'error' THEN 1 END) as error_count,
  COUNT(CASE WHEN cqi.type = 'warning' THEN 1 END) as warning_count
FROM blog_posts bp
LEFT JOIN content_quality_issues cqi ON bp.id = cqi.post_id
WHERE bp.status IN ('published', 'draft', 'scheduled')
GROUP BY bp.id;

-- 12. 创建视图：热门内容
CREATE OR REPLACE VIEW top_performing_content AS
SELECT 
  id,
  title,
  slug,
  quality_score,
  seo_score,
  views,
  likes,
  shares,
  (quality_score * 0.4 + seo_score * 0.3 + (views / 100) * 0.2 + likes * 0.1) as performance_score
FROM blog_posts
WHERE status = 'published'
ORDER BY performance_score DESC
LIMIT 20;

COMMENT ON TABLE content_quality_issues IS '内容质量问题记录表';
COMMENT ON TABLE keyword_research IS '关键词研究数据表';
COMMENT ON TABLE keyword_groups IS '关键词分组表';
COMMENT ON TABLE content_calendar IS '内容日历表';
COMMENT ON TABLE comments IS '评论表';
COMMENT ON TABLE share_stats IS '分享统计表';
COMMENT ON VIEW content_quality_overview IS '内容质量概览视图';
COMMENT ON VIEW top_performing_content IS '热门内容视图';
