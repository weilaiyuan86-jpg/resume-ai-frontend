-- 面试题库表
CREATE TABLE IF NOT EXISTS interview_questions (
  id              UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  question_zh     TEXT NOT NULL,
  question_en     TEXT,
  category        VARCHAR(100) NOT NULL,
  difficulty      VARCHAR(20) NOT NULL DEFAULT 'medium',
  tags            TEXT[] DEFAULT '{}',
  is_active       BOOLEAN NOT NULL DEFAULT true,
  source          VARCHAR(50) NOT NULL DEFAULT 'manual', -- manual / ai / import
  created_by      UUID,
  updated_by      UUID,
  created_at      TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at      TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_questions_category ON interview_questions(category);
CREATE INDEX IF NOT EXISTS idx_interview_questions_active ON interview_questions(is_active);

