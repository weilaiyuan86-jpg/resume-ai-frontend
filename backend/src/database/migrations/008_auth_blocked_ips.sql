CREATE TABLE IF NOT EXISTS auth_blocked_ips (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  ip VARCHAR(100) NOT NULL UNIQUE,
  reason VARCHAR(255),
  created_by UUID,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX IF NOT EXISTS idx_auth_blocked_ips_ip ON auth_blocked_ips(ip);

