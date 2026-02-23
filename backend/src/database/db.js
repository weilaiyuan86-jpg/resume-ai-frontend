/**
 * 数据库查询封装
 * Database Query Wrapper
 * 
 * 提供统一的 query 函数供其他模块使用
 */

import { getPool, query as poolQuery } from './index.js';

/**
 * 执行 SQL 查询
 * @param {string} text - SQL 查询语句
 * @param {any[]} params - 查询参数
 * @returns {Promise<any>} 查询结果
 */
export async function query(text, params) {
  const pool = getPool();
  
  if (!pool) {
    throw new Error('Database connection not available');
  }
  
  return poolQuery(text, params);
}
