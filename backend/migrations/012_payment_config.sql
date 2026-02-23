-- 支付配置管理数据库迁移
-- Payment Configuration Database Migration

-- 系统配置表（如果不存在）
CREATE TABLE IF NOT EXISTS system_config (
  id SERIAL PRIMARY KEY,
  config_key VARCHAR(100) UNIQUE NOT NULL,
  config_value JSONB NOT NULL,
  created_at TIMESTAMPTZ DEFAULT NOW(),
  updated_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_system_config_key ON system_config(config_key);

-- 插入默认支付配置
INSERT INTO system_config (config_key, config_value) VALUES
('payment_config', '{
  "stripe": {
    "enabled": false,
    "publicKey": "",
    "secretKey": "",
    "webhookSecret": ""
  },
  "sellix": {
    "enabled": false,
    "apiKey": ""
  },
  "sell": {
    "enabled": false,
    "apiKey": "",
    "apiSecret": "",
    "productId": 0
  },
  "paypal": {
    "enabled": false,
    "clientId": "",
    "clientSecret": "",
    "webhookId": "",
    "sandbox": false
  },
  "giftCard": {
    "enabled": true,
    "prefix": "GIFT",
    "defaultAmount": 50,
    "defaultCurrency": "USD",
    "defaultExpiryDays": 365
  }
}')
ON CONFLICT (config_key) DO NOTHING;

-- 礼品卡表（如果不存在）
CREATE TABLE IF NOT EXISTS gift_cards (
  id SERIAL PRIMARY KEY,
  code VARCHAR(100) UNIQUE NOT NULL,
  amount DECIMAL(10,2) NOT NULL,
  currency VARCHAR(3) DEFAULT 'USD',
  is_active BOOLEAN DEFAULT true,
  used_by INTEGER REFERENCES app_users(id),
  used_at TIMESTAMPTZ,
  order_id INTEGER REFERENCES orders(id),
  expires_at TIMESTAMPTZ,
  created_at TIMESTAMPTZ DEFAULT NOW()
);

CREATE INDEX idx_gift_cards_code ON gift_cards(code);
CREATE INDEX idx_gift_cards_active ON gift_cards(is_active);
CREATE INDEX idx_gift_cards_used_by ON gift_cards(used_by);

-- 订单表添加支付相关字段
ALTER TABLE orders 
ADD COLUMN IF NOT EXISTS paypal_order_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS sellix_invoice_id VARCHAR(255),
ADD COLUMN IF NOT EXISTS sell_invoice_id INTEGER,
ADD COLUMN IF NOT EXISTS gift_card_code VARCHAR(100);

CREATE INDEX IF NOT EXISTS idx_orders_paypal_order_id ON orders(paypal_order_id);
CREATE INDEX IF NOT EXISTS idx_orders_sellix_invoice_id ON orders(sellix_invoice_id);
CREATE INDEX IF NOT EXISTS idx_orders_sell_invoice_id ON orders(sell_invoice_id);
CREATE INDEX IF NOT EXISTS idx_orders_gift_card_code ON orders(gift_card_code);

-- 更新触发器
CREATE OR REPLACE FUNCTION update_system_config_updated_at()
RETURNS TRIGGER AS $$
BEGIN
  NEW.updated_at = NOW();
  RETURN NEW;
END;
$$ LANGUAGE plpgsql;

DROP TRIGGER IF EXISTS update_system_config_updated_at ON system_config;
CREATE TRIGGER update_system_config_updated_at
  BEFORE UPDATE ON system_config
  FOR EACH ROW
  EXECUTE FUNCTION update_system_config_updated_at();

COMMENT ON TABLE system_config IS '系统配置表，存储支付配置等系统级配置';
COMMENT ON TABLE gift_cards IS '礼品卡表，存储礼品卡信息';
COMMENT ON COLUMN gift_cards.code IS '礼品卡代码，唯一标识';
COMMENT ON COLUMN gift_cards.amount IS '礼品卡金额';
COMMENT ON COLUMN gift_cards.is_active IS '是否激活';
COMMENT ON COLUMN gift_cards.used_by IS '使用者用户 ID';
COMMENT ON COLUMN gift_cards.used_at IS '使用时间';
COMMENT ON COLUMN gift_cards.expires_at IS '过期时间';
