-- 用户试用表
-- 创建时间：2026-02-22
-- 说明：记录用户免费试用信息

-- 创建用户试用表
CREATE TABLE IF NOT EXISTS user_trials (
  id SERIAL PRIMARY KEY,
  user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  trial_started_at TIMESTAMPTZ DEFAULT NOW(),
  trial_ends_at TIMESTAMPTZ NOT NULL,
  plan_type VARCHAR(20) NOT NULL DEFAULT 'pro',
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW(),
  UNIQUE(user_id)
);

-- 添加索引
CREATE INDEX idx_user_trials_user ON user_trials(user_id);
CREATE INDEX idx_user_trials_ends_at ON user_trials(trial_ends_at);

-- 添加注释
COMMENT ON TABLE user_trials IS '用户免费试用记录表';
COMMENT ON COLUMN user_trials.plan_type IS '试用套餐类型：pro-专业版，career-求职版';

-- 授予权限
GRANT SELECT, INSERT, UPDATE ON user_trials TO app_user;
GRANT DELETE ON user_trials TO admin;

-- 完成提示
DO $$
BEGIN
  RAISE NOTICE '用户试用表创建完成！';
END $$;
