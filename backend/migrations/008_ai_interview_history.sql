-- AI 面试历史数据库迁移
-- Migration: 008_ai_interview_history

-- 1. 面试会话表
CREATE TABLE IF NOT EXISTS interview_sessions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id         UUID NOT NULL,
  category        VARCHAR(50) NOT NULL, -- Behavioral, Technical, etc.
  mode            VARCHAR(20) DEFAULT 'practice', -- practice, mock, pressure
  overall_score   INTEGER,
  total_duration  INTEGER DEFAULT 0, -- 总时长（秒）
  questions_count INTEGER DEFAULT 0,
  completed       BOOLEAN DEFAULT false,
  created_at      TIMESTAMPTZ DEFAULT NOW(),
  updated_at      TIMESTAMPTZ DEFAULT NOW(),
  metadata        JSONB DEFAULT '{}'::jsonb -- 额外元数据
);

-- 2. 面试回答表
CREATE TABLE IF NOT EXISTS interview_answers (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  session_id      UUID NOT NULL REFERENCES interview_sessions(id) ON DELETE CASCADE,
  question_id     VARCHAR(50) NOT NULL,
  question_text   TEXT NOT NULL,
  answer_text     TEXT, -- 文字回答
  audio_url       TEXT, -- 录音 URL（如果有）
  duration        INTEGER DEFAULT 0, -- 回答时长（秒）
  wpm             INTEGER DEFAULT 0, -- 语速（词/分钟）
  metrics         JSONB DEFAULT '{}'::jsonb, -- 评分指标
  evaluation      JSONB DEFAULT '{}'::jsonb, -- AI 评估结果
  follow_up_questions JSONB DEFAULT '[]'::jsonb, -- 追问问题
  created_at      TIMESTAMPTZ DEFAULT NOW()
);

-- 3. 创建索引
CREATE INDEX IF NOT EXISTS idx_interview_sessions_user ON interview_sessions(user_id);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_user_date ON interview_sessions(user_id, created_at DESC);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_category ON interview_sessions(category);
CREATE INDEX IF NOT EXISTS idx_interview_sessions_completed ON interview_sessions(completed);
CREATE INDEX IF NOT EXISTS idx_interview_answers_session ON interview_answers(session_id);
CREATE INDEX IF NOT EXISTS idx_interview_answers_question ON interview_answers(question_id);

-- 4. 添加注释
COMMENT ON TABLE interview_sessions IS 'AI 面试会话记录表';
COMMENT ON COLUMN interview_sessions.user_id IS '用户 ID';
COMMENT ON COLUMN interview_sessions.category IS '面试类别（Behavioral, Technical 等）';
COMMENT ON COLUMN interview_sessions.mode IS '面试模式（practice, mock, pressure）';
COMMENT ON COLUMN interview_sessions.overall_score IS '综合评分 (0-100)';
COMMENT ON COLUMN interview_sessions.total_duration IS '总面试时长（秒）';
COMMENT ON COLUMN interview_sessions.metadata IS '额外元数据（面试官角色、难度等）';

COMMENT ON TABLE interview_answers IS '面试回答记录表';
COMMENT ON COLUMN interview_answers.session_id IS '所属会话 ID';
COMMENT ON COLUMN interview_answers.question_id IS '问题 ID';
COMMENT ON COLUMN interview_answers.question_text IS '问题文本';
COMMENT ON COLUMN interview_answers.answer_text IS '文字回答内容';
COMMENT ON COLUMN interview_answers.audio_url IS '录音文件 URL';
COMMENT ON COLUMN interview_answers.duration IS '回答时长（秒）';
COMMENT ON COLUMN interview_answers.wpm IS '语速（词/分钟）';
COMMENT ON COLUMN interview_answers.metrics IS '评分指标（清晰度、自信度等）';
COMMENT ON COLUMN interview_answers.evaluation IS 'AI 评估结果（评分、建议等）';
COMMENT ON COLUMN interview_answers.follow_up_questions IS 'AI 生成的追问问题';

-- 5. 插入示例数据（可选）
-- INSERT INTO interview_sessions (user_id, category, mode, overall_score, total_duration, questions_count, completed)
-- VALUES ('00000000-0000-0000-0000-000000000000', 'Behavioral', 'practice', 75, 300, 3, true);
