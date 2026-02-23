-- ATS 分析历史记录表
-- ATS Analysis History Table

CREATE TABLE IF NOT EXISTS ats_analysis_history (
    id SERIAL PRIMARY KEY,
    user_id INTEGER REFERENCES users(id) ON DELETE SET NULL,
    anonymous_id VARCHAR(45), -- IP 地址或匿名标识
    file_name VARCHAR(255),
    job_title VARCHAR(255),
    score INTEGER,
    result JSONB,
    created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- 索引优化
CREATE INDEX IF NOT EXISTS idx_ats_history_user ON ats_analysis_history(user_id);
CREATE INDEX IF NOT EXISTS idx_ats_history_anonymous ON ats_analysis_history(anonymous_id);
CREATE INDEX IF NOT EXISTS idx_ats_history_created ON ats_analysis_history(created_at);
CREATE INDEX IF NOT EXISTS idx_ats_history_date_lookup ON ats_analysis_history(
    COALESCE(user_id::text, anonymous_id), 
    DATE(created_at)
);

-- 添加注释
COMMENT ON TABLE ats_analysis_history IS 'ATS 简历分析历史记录';
COMMENT ON COLUMN ats_analysis_history.user_id IS '登录用户ID';
COMMENT ON COLUMN ats_analysis_history.anonymous_id IS '匿名用户标识（IP地址）';
COMMENT ON COLUMN ats_analysis_history.result IS '完整的分析结果（JSON格式）';
