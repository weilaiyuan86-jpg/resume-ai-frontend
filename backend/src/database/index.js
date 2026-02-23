/**
 * 数据库连接管理
 * Database Connection Manager
 */

import pg from 'pg';
const { Pool } = pg;

// 数据库连接池
let pool = null;

/**
 * 初始化数据库连接
 */
export function initDatabase() {
  const databaseUrl = process.env.DATABASE_URL;
  
  if (!databaseUrl) {
    console.log('⚠️ DATABASE_URL not configured, using memory storage');
    return null;
  }

  try {
    // 检查是否需要 SSL（Docker 内网连接不需要）
    const useSsl = process.env.DATABASE_SSL === 'true' || 
                   (process.env.NODE_ENV === 'production' && !databaseUrl.includes('@db:'));
    
    pool = new Pool({
      connectionString: databaseUrl,
      ssl: useSsl ? { rejectUnauthorized: false } : false,
      max: 20, // 最大连接数
      idleTimeoutMillis: 30000,
      connectionTimeoutMillis: 2000,
    });

    pool.on('error', (err) => {
      console.error('Unexpected database error:', err);
    });

    console.log('✅ Database pool initialized');
    return pool;
  } catch (error) {
    console.error('❌ Failed to initialize database:', error);
    return null;
  }
}

/**
 * 获取数据库连接池
 */
export function getPool() {
  if (!pool) {
    return initDatabase();
  }
  return pool;
}

/**
 * 执行查询
 */
export async function query(text, params) {
  const db = getPool();
  if (!db) {
    throw new Error('Database not available');
  }

  const start = Date.now();
  try {
    const result = await db.query(text, params);
    const duration = Date.now() - start;
    console.log('Executed query', { text: text.substring(0, 50), duration, rows: result.rowCount });
    return result;
  } catch (error) {
    console.error('Query error:', error);
    throw error;
  }
}

/**
 * 执行事务
 */
export async function transaction(callback) {
  const db = getPool();
  if (!db) {
    throw new Error('Database not available');
  }

  const client = await db.connect();
  try {
    await client.query('BEGIN');
    const result = await callback(client);
    await client.query('COMMIT');
    return result;
  } catch (error) {
    await client.query('ROLLBACK');
    throw error;
  } finally {
    client.release();
  }
}

/**
 * 关闭数据库连接
 */
export async function closeDatabase() {
  if (pool) {
    await pool.end();
    pool = null;
    console.log('Database pool closed');
  }
}
