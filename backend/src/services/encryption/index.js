/**
 * 数据加密服务
 * Data Encryption Service
 * 
 * 加密存储用户敏感数据（简历、个人信息等）
 */

import crypto from 'crypto';

const ENCRYPTION_KEY = process.env.DATA_ENCRYPTION_KEY || process.env.ENCRYPTION_KEY || 'default-key-32-chars-long!!!!!';

/**
 * 加密文本
 * @param text 要加密的文本
 * @returns 加密后的文本（包含 IV 和 authTag）
 */
export function encrypt(text) {
  try {
    const iv = crypto.randomBytes(16);
    const cipher = crypto.createCipheriv(
      'aes-256-gcm',
      Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)),
      iv
    );
    
    let encrypted = cipher.update(text, 'utf8', 'hex');
    encrypted += cipher.final('hex');
    
    const authTag = cipher.getAuthTag();
    
    // 组合 IV + authTag + 加密数据
    return iv.toString('hex') + ':' + authTag.toString('hex') + ':' + encrypted;
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('数据加密失败');
  }
}

/**
 * 解密文本
 * @param encryptedData 加密后的数据
 * @returns 解密后的原始文本
 */
export function decrypt(encryptedData) {
  try {
    if (!encryptedData) return '';
    
    const parts = encryptedData.split(':');
    if (parts.length !== 3) return encryptedData; // 未加密的数据
    
    const [ivHex, authTagHex, encrypted] = parts;
    
    const decipher = crypto.createDecipheriv(
      'aes-256-gcm',
      Buffer.from(ENCRYPTION_KEY.padEnd(32).slice(0, 32)),
      Buffer.from(ivHex, 'hex')
    );
    
    decipher.setAuthTag(Buffer.from(authTagHex, 'hex'));
    
    let decrypted = decipher.update(encrypted, 'hex', 'utf8');
    decrypted += decipher.final('utf8');
    
    return decrypted;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('数据解密失败');
  }
}

/**
 * 哈希密码（用于密码存储）
 * @param password 密码
 * @param salt 盐值
 * @returns 哈希值
 */
export function hashPassword(password, salt) {
  return crypto
    .pbkdf2Sync(password, salt, 100000, 64, 'sha512')
    .toString('hex');
}

/**
 * 生成随机盐值
 */
export function generateSalt() {
  return crypto.randomBytes(16).toString('hex');
}

/**
 * 验证密码
 * @param password 密码
 * @param salt 盐值
 * @param hashedPassword 已存储的哈希密码
 * @returns 是否匹配
 */
export function verifyPassword(password, salt, hashedPassword) {
  const hashed = hashPassword(password, salt);
  return crypto.timingSafeEqual(Buffer.from(hashed), Buffer.from(hashedPassword));
}

/**
 * 加密敏感字段
 * @param data 包含敏感字段的数据对象
 * @param sensitiveFields 需要加密的字段名数组
 * @returns 加密后的数据对象
 */
export function encryptSensitiveFields(data, sensitiveFields) {
  const encrypted = { ...data };
  
  for (const field of sensitiveFields) {
    if (data[field]) {
      encrypted[field] = encrypt(JSON.stringify(data[field]));
    }
  }
  
  return encrypted;
}

/**
 * 解密敏感字段
 * @param data 包含加密字段的数据对象
 * @param sensitiveFields 需要解密的字段名数组
 * @returns 解密后的数据对象
 */
export function decryptSensitiveFields(data, sensitiveFields) {
  const decrypted = { ...data };
  
  for (const field of sensitiveFields) {
    if (data[field]) {
      try {
        decrypted[field] = JSON.parse(decrypt(data[field]));
      } catch (error) {
        console.error(`Failed to decrypt field ${field}:`, error);
        decrypted[field] = data[field];
      }
    }
  }
  
  return decrypted;
}

export default {
  encrypt,
  decrypt,
  hashPassword,
  generateSalt,
  verifyPassword,
  encryptSensitiveFields,
  decryptSensitiveFields,
};
