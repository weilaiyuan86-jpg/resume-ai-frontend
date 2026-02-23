-- 面试题单与职位/公司维度扩展

-- 1. 为面试题库增加职位和公司字段
ALTER TABLE interview_questions
ADD COLUMN IF NOT EXISTS job_title VARCHAR(200),
ADD COLUMN IF NOT EXISTS company VARCHAR(200);

CREATE INDEX IF NOT EXISTS idx_interview_questions_job_title ON interview_questions(job_title);
CREATE INDEX IF NOT EXISTS idx_interview_questions_company ON interview_questions(company);

-- 2. 题单表：用于 HR 按岗位/公司勾选题目
CREATE TABLE IF NOT EXISTS interview_question_sets (
  id           UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  name         VARCHAR(200) NOT NULL,
  job_title    VARCHAR(200),
  company      VARCHAR(200),
  description  TEXT,
  is_active    BOOLEAN NOT NULL DEFAULT true,
  created_by   UUID,
  updated_by   UUID,
  created_at   TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  updated_at   TIMESTAMPTZ NOT NULL DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_interview_question_sets_job_title ON interview_question_sets(job_title);
CREATE INDEX IF NOT EXISTS idx_interview_question_sets_company ON interview_question_sets(company);
CREATE INDEX IF NOT EXISTS idx_interview_question_sets_active ON interview_question_sets(is_active);

-- 3. 题单-题目关联表（多对多）
CREATE TABLE IF NOT EXISTS interview_question_set_items (
  set_id      UUID NOT NULL REFERENCES interview_question_sets(id) ON DELETE CASCADE,
  question_id UUID NOT NULL REFERENCES interview_questions(id) ON DELETE CASCADE,
  sort_order  INTEGER NOT NULL DEFAULT 0,
  created_at  TIMESTAMPTZ NOT NULL DEFAULT NOW(),
  PRIMARY KEY (set_id, question_id)
);

CREATE INDEX IF NOT EXISTS idx_interview_question_set_items_set ON interview_question_set_items(set_id);
CREATE INDEX IF NOT EXISTS idx_interview_question_set_items_question ON interview_question_set_items(question_id);

