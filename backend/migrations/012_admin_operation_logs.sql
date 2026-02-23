-- 管理员操作日志表
-- 创建时间：2026-02-22
-- 说明：记录管理员对用户权益的操作

-- 创建管理员操作日志表
CREATE TABLE IF NOT EXISTS admin_operation_logs (
  id SERIAL PRIMARY KEY,
  admin_id UUID NOT NULL REFERENCES app_users(id) ON DELETE SET NULL,
  operation_type VARCHAR(50) NOT NULL, -- 'upgrade_plan', 'adjust_entitlements', 'add_bonus', etc.
  target_user_id UUID NOT NULL REFERENCES app_users(id) ON DELETE CASCADE,
  details JSONB DEFAULT '{}',
  created_at TIMESTAMPTZ DEFAULT NOW()
);

-- 添加索引
CREATE INDEX idx_admin_logs_admin ON admin_operation_logs(admin_id);
CREATE INDEX idx_admin_logs_target_user ON admin_operation_logs(target_user_id);
CREATE INDEX idx_admin_logs_operation ON admin_operation_logs(operation_type);
CREATE INDEX idx_admin_logs_created_at ON admin_operation_logs(created_at);

-- 添加注释
COMMENT ON TABLE admin_operation_logs IS '管理员操作日志表';
COMMENT ON COLUMN admin_operation_logs.operation_type IS '操作类型：upgrade_plan-升级套餐，adjust_entitlements-调整权益，add_bonus-添加奖励';

-- 授予权限
GRANT SELECT, INSERT ON admin_operation_logs TO app_user;
GRANT DELETE ON admin_operation_logs TO admin;

-- 完成提示
DO $$
BEGIN
  RAISE NOTICE '管理员操作日志表创建完成！';
END $$;
