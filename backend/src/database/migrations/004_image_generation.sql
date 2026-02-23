-- 图片生成系统数据库迁移
-- Migration: 004_image_generation

-- 生成的图片表
CREATE TABLE IF NOT EXISTS generated_images (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- 图片信息
  original_url    TEXT NOT NULL,           -- 原始生成 URL
  local_path      TEXT,                    -- 本地存储路径
  
  -- 生成参数
  prompt          TEXT NOT NULL,           -- 使用的提示词
  title           VARCHAR(500),            -- 文章标题
  keywords        JSONB,                   -- 关键词数组
  category        VARCHAR(100),            -- 文章分类
  style           VARCHAR(50),             -- 图片风格
  size            VARCHAR(20),             -- 尺寸 1024x1024
  
  -- 模型信息
  model           VARCHAR(50),             -- dall-e-3, etc.
  quality         VARCHAR(20),             -- standard, hd
  
  -- 使用统计
  usage_count     INTEGER DEFAULT 0,       -- 使用次数
  last_used_at    TIMESTAMPTZ,
  
  -- 元数据
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 创建索引
CREATE INDEX IF NOT EXISTS idx_generated_images_category ON generated_images(category);
CREATE INDEX IF NOT EXISTS idx_generated_images_created ON generated_images(created_at);
CREATE INDEX IF NOT EXISTS idx_generated_images_title ON generated_images USING gin(to_tsvector('simple', title));

-- 图片与文章关联表（可选，用于追踪图片使用情况）
CREATE TABLE IF NOT EXISTS article_images (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  article_id      UUID REFERENCES posts(id) ON DELETE CASCADE,
  image_id        UUID REFERENCES generated_images(id) ON DELETE CASCADE,
  is_featured     BOOLEAN DEFAULT false,   -- 是否是主图
  sort_order      INTEGER DEFAULT 0,       -- 排序
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  
  UNIQUE(article_id, image_id)
);

CREATE INDEX IF NOT EXISTS idx_article_images_article ON article_images(article_id);
CREATE INDEX IF NOT EXISTS idx_article_images_image ON article_images(image_id);
