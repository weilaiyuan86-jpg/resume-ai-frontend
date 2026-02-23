/**
 * 数据加密工具
 * Data Encryption Utility
 * 
 * 使用 AES-256-GCM 加密用户敏感数据
 */

const ENCRYPTION_KEY = import.meta.env.VITE_ENCRYPTION_KEY || 'default-key-32-chars-long!!!!!';

/**
 * 将字符串转换为 ArrayBuffer
 */
function str2ab(str: string): ArrayBuffer {
  return new TextEncoder().encode(str).buffer;
}

/**
 * 将 ArrayBuffer 转换为字符串
 */
function ab2str(buffer: ArrayBuffer): string {
  return new TextDecoder().decode(buffer);
}

/**
 * 将 ArrayBuffer 转换为 Base64
 */
function ab2base64(buffer: ArrayBuffer): string {
  const bytes = new Uint8Array(buffer);
  let binary = '';
  for (let i = 0; i < bytes.byteLength; i++) {
    binary += String.fromCharCode(bytes[i]);
  }
  return btoa(binary);
}

/**
 * 将 Base64 转换为 ArrayBuffer
 */
function base642ab(base64: string): ArrayBuffer {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  return bytes.buffer;
}

/**
 * 生成加密密钥
 */
export async function generateKey(): Promise<CryptoKey> {
  const keyData = str2ab(ENCRYPTION_KEY.padEnd(32).slice(0, 32));
  
  return await crypto.subtle.importKey(
    'raw',
    keyData,
    { name: 'AES-GCM' },
    false,
    ['encrypt', 'decrypt']
  );
}

/**
 * 加密数据
 * @param data 要加密的数据
 * @returns 加密后的数据（包含 IV 和 authTag）
 */
export async function encrypt(data: unknown): Promise<string> {
  try {
    const key = await generateKey();
    const iv = crypto.getRandomValues(new Uint8Array(12));
    const encodedData = str2ab(JSON.stringify(data));
    
    const encryptedData = await crypto.subtle.encrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      encodedData
    );
    
    // 组合 IV + 加密数据
    const combined = new Uint8Array(iv.length + encryptedData.byteLength);
    combined.set(iv, 0);
    combined.set(new Uint8Array(encryptedData), iv.length);
    
    return ab2base64(combined.buffer);
  } catch (error) {
    console.error('Encryption failed:', error);
    throw new Error('数据加密失败');
  }
}

/**
 * 解密数据
 * @param encryptedData 加密后的数据
 * @returns 解密后的原始数据
 */
export async function decrypt<T>(encryptedData: string): Promise<T> {
  try {
    const key = await generateKey();
    const combined = new Uint8Array(base642ab(encryptedData));
    
    // 分离 IV 和加密数据
    const iv = combined.slice(0, 12);
    const data = combined.slice(12);
    
    const decryptedData = await crypto.subtle.decrypt(
      {
        name: 'AES-GCM',
        iv: iv,
      },
      key,
      data
    );
    
    return JSON.parse(ab2str(decryptedData)) as T;
  } catch (error) {
    console.error('Decryption failed:', error);
    throw new Error('数据解密失败');
  }
}

/**
 * 哈希数据（用于密码等）
 * @param data 要哈希的数据
 * @returns 哈希值（SHA-256）
 */
export async function hash(data: string): Promise<string> {
  const encoder = new TextEncoder();
  const dataBuffer = encoder.encode(data);
  
  const hashBuffer = await crypto.subtle.digest('SHA-256', dataBuffer);
  const hashArray = Array.from(new Uint8Array(hashBuffer));
  const hashHex = hashArray.map(b => b.toString(16).padStart(2, '0')).join('');
  
  return hashHex;
}

/**
 * 生成随机盐值
 */
export function generateSalt(): string {
  const array = new Uint8Array(16);
  crypto.getRandomValues(array);
  return ab2base64(array.buffer);
}

/**
 * 带盐哈希（用于密码存储）
 * @param password 密码
 * @param salt 盐值
 * @returns 哈希值
 */
export async function hashWithSalt(password: string, salt: string): Promise<string> {
  return await hash(password + salt);
}

export default {
  encrypt,
  decrypt,
  hash,
  generateSalt,
  hashWithSalt,
};
