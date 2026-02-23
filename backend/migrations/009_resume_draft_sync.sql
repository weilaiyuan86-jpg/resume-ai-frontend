-- 简历草稿云端同步数据库迁移
-- Migration: 009_resume_draft_sync

-- 1. 创建简历草稿表
CREATE TABLE IF NOT EXISTS resume_drafts (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
  resume_data     JSONB NOT NULL DEFAULT '{}'::jsonb,
  auto_save       BOOLEAN DEFAULT true,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 2. 创建索引
CREATE INDEX IF NOT EXISTS idx_resume_drafts_user ON resume_drafts(user_id);
CREATE INDEX IF NOT EXISTS idx_resume_drafts_updated ON resume_drafts(updated_at DESC);

-- 3. 创建触发器，自动更新 updated_at
CREATE OR REPLACE FUNCTION update_resume_draft_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

CREATE TRIGGER trigger_update_resume_draft_updated_at
  BEFORE UPDATE ON resume_drafts
  FOR EACH ROW
  EXECUTE FUNCTION update_resume_draft_updated_at();

-- 4. 添加注释
COMMENT ON TABLE resume_drafts IS '简历草稿云端同步表';
COMMENT ON COLUMN resume_drafts.user_id IS '用户 ID';
COMMENT ON COLUMN resume_drafts.resume_data IS '简历数据（JSON 格式）';
COMMENT ON COLUMN resume_drafts.auto_save IS '是否自动保存';
COMMENT ON COLUMN resume_drafts.created_at IS '创建时间';
COMMENT ON COLUMN resume_drafts.updated_at IS '最后更新时间';

-- 5. 权限设置（如果需要）
-- GRANT SELECT, INSERT, UPDATE, DELETE ON resume_drafts TO authenticated_users;
