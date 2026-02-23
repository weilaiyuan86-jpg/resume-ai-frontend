/**
 * 认证中间件
 * Authentication Middleware
 */

import jwt from 'jsonwebtoken';

/**
 * 验证用户身份
 * 支持从httpOnly Cookie或Authorization Header获取token
 */
export const requireAuth = (req, res, next) => {
  try {
    // 优先从httpOnly cookie获取token，其次从Authorization header
    const token = req.cookies?.auth_token || req.headers.authorization?.replace('Bearer ', '');
    
    if (!token) {
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '需要身份验证'
        }
      });
    }

    const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    req.user = decoded;
    next();
  } catch (error) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'INVALID_TOKEN',
        message: '无效的访问令牌'
      }
    });
  }
};

/**
 * 验证管理员权限
 */
export const requireAdmin = (req, res, next) => {
  if (!req.user) {
    return res.status(401).json({
      success: false,
      error: {
        code: 'UNAUTHORIZED',
        message: '需要身份验证'
      }
    });
  }

  const role = req.user.role;
  if (role !== 'super_admin' && role !== 'admin' && role !== 'viewer') {
    return res.status(403).json({
      success: false,
      error: {
        code: 'FORBIDDEN',
        message: '需要管理员权限'
      }
    });
  }
  next();
};

/**
 * 可选认证（不强制要求）
 * 支持从httpOnly Cookie或Authorization Header获取token
 */
export const optionalAuth = (req, res, next) => {
  try {
    // 优先从httpOnly cookie获取token，其次从Authorization header
    const token = req.cookies?.auth_token || req.headers.authorization?.replace('Bearer ', '');
    
    if (token) {
      const decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
      req.user = decoded;
    }
    
    next();
  } catch (error) {
    // 令牌无效也不阻止访问，只是不设置用户信息
    next();
  }
};
