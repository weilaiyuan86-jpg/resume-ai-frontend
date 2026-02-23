CREATE TABLE IF NOT EXISTS auth_login_logs (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id UUID,
  email VARCHAR(255),
  ip VARCHAR(100),
  user_agent TEXT,
  success BOOLEAN NOT NULL,
  reason VARCHAR(50),
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_login_logs_created ON auth_login_logs(created_at);
CREATE INDEX IF NOT EXISTS idx_auth_login_logs_ip ON auth_login_logs(ip, created_at);
CREATE INDEX IF NOT EXISTS idx_auth_login_logs_email ON auth_login_logs(email, created_at);
CREATE INDEX IF NOT EXISTS idx_auth_login_logs_success ON auth_login_logs(success, created_at);

