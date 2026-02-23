/**
 * 认证相关 API 路由
 * Authentication API Routes
 */

import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { query } from '../../database/index.js';
import { entitlementService } from '../../services/entitlementService.js';

// Cookie配置
const COOKIE_CONFIG = {
  httpOnly: true,
  secure: process.env.NODE_ENV === 'production',
  sameSite: process.env.NODE_ENV === 'production' ? 'none' : 'lax',
  maxAge: 7 * 24 * 60 * 60 * 1000, // 7天
  path: '/',
};

// 设置认证Cookie
function setAuthCookie(res, token) {
  res.cookie('auth_token', token, COOKIE_CONFIG);
}

// 清除认证Cookie
function clearAuthCookie(res) {
  res.clearCookie('auth_token', { path: '/' });
}

const router = Router();

const DEFAULT_ADMIN_EMAIL = (process.env.DEFAULT_ADMIN_EMAIL || 'zhangyang_0105@qq.com').toLowerCase();
const DEFAULT_ADMIN_PASSWORD = process.env.DEFAULT_ADMIN_PASSWORD || 'Zy929931114@';

const mockUsers = [];

let userStoreMode = 'unknown';

async function ensureUserStore() {
  if (userStoreMode !== 'unknown') {
    return userStoreMode;
  }

  try {
    await query(
      `
      CREATE TABLE IF NOT EXISTS app_users (
        id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
        email VARCHAR(255) NOT NULL UNIQUE,
        password_hash TEXT,
        name VARCHAR(255),
        role VARCHAR(20) NOT NULL DEFAULT 'user',
        status VARCHAR(20) NOT NULL DEFAULT 'active',
        avatar VARCHAR(500),
        google_id VARCHAR(255),
        linkedin_id VARCHAR(255),
        full_name VARCHAR(255),
        phone VARCHAR(50),
        location VARCHAR(255),
        country_code VARCHAR(10),
        city VARCHAR(255),
        plan VARCHAR(50) DEFAULT 'free',
        reset_password_token TEXT,
        reset_password_expires TIMESTAMPTZ,
        created_at TIMESTAMPTZ DEFAULT NOW(),
        updated_at TIMESTAMPTZ DEFAULT NOW()
      );

      CREATE INDEX IF NOT EXISTS idx_app_users_email ON app_users(email);
      CREATE INDEX IF NOT EXISTS idx_app_users_role ON app_users(role);
      CREATE INDEX IF NOT EXISTS idx_app_users_status ON app_users(status);

      ALTER TABLE app_users
        ADD COLUMN IF NOT EXISTS country_code VARCHAR(10);

      ALTER TABLE app_users
        ADD COLUMN IF NOT EXISTS city VARCHAR(255);
      `
    );

    userStoreMode = 'db';
  } catch (error) {
    console.log('User database not available, using in-memory storage');
    userStoreMode = 'memory';
  }

  return userStoreMode;
}

async function getUserStoreMode() {
  return ensureUserStore();
}

async function logLoginAttempt({ email, userId, success, reason, ip, userAgent }) {
  try {
    await query(
      `INSERT INTO auth_login_logs (email, user_id, success, reason, ip, user_agent)
       VALUES ($1, $2, $3, $4, $5, $6)`,
      [email || null, userId || null, success, reason || null, ip || null, userAgent || null]
    );
  } catch (error) {
    console.error('Auth login log insert error', {
      error: error instanceof Error ? error.message : String(error),
    });
  }
}

async function isIpBlocked(ip) {
  if (!ip) return false;
  try {
    const result = await query(
      `SELECT 1 FROM auth_blocked_ips WHERE ip = $1 LIMIT 1`,
      [ip]
    );
    return result.rows.length > 0;
  } catch (error) {
    console.error('Auth check blocked IP error', {
      error: error instanceof Error ? error.message : String(error),
    });
    return false;
  }
}

export async function findUserByEmail(email) {
  if (!email || typeof email !== 'string') return null;
  const normalizedEmail = email.trim().toLowerCase();
  const mode = await getUserStoreMode();

  if (mode === 'db') {
    const result = await query(
      'SELECT * FROM app_users WHERE email = $1 LIMIT 1',
      [normalizedEmail]
    );
    const row = result.rows[0];
    if (!row) return null;
    return mapDbUserToModel(row);
  }

  return mockUsers.find(u => u.email === normalizedEmail) || null;
}

export async function findUserById(userId) {
  if (!userId) return null;
  const mode = await getUserStoreMode();

  if (mode === 'db') {
    const result = await query(
      'SELECT * FROM app_users WHERE id = $1 LIMIT 1',
      [userId]
    );
    const row = result.rows[0];
    if (!row) return null;
    return mapDbUserToModel(row);
  }

  return mockUsers.find(u => u.id === userId) || null;
}

export async function updateUser(userId, updates) {
  const mode = await getUserStoreMode();

  if (mode === 'db') {
    const fields = [];
    const values = [];
    let index = 1;

    if (typeof updates.email === 'string') {
      fields.push(`email = $${index++}`);
      values.push(updates.email.trim().toLowerCase());
    }
    if (typeof updates.name === 'string') {
      fields.push(`name = $${index++}`);
      values.push(updates.name);
    }
    if (typeof updates.role === 'string') {
      fields.push(`role = $${index++}`);
      values.push(updates.role);
    }
    if (typeof updates.status === 'string') {
      fields.push(`status = $${index++}`);
      values.push(updates.status);
    }
    if (typeof updates.avatar === 'string') {
      fields.push(`avatar = $${index++}`);
      values.push(updates.avatar);
    }
    if (typeof updates.googleId === 'string') {
      fields.push(`google_id = $${index++}`);
      values.push(updates.googleId);
    }
    if (typeof updates.linkedinId === 'string') {
      fields.push(`linkedin_id = $${index++}`);
      values.push(updates.linkedinId);
    }
    if (typeof updates.fullName === 'string') {
      fields.push(`full_name = $${index++}`);
      values.push(updates.fullName);
    }
    if (typeof updates.phone === 'string') {
      fields.push(`phone = $${index++}`);
      values.push(updates.phone);
    }
    if (typeof updates.location === 'string') {
      fields.push(`location = $${index++}`);
      values.push(updates.location);
    }
    if (typeof updates.countryCode === 'string') {
      fields.push(`country_code = $${index++}`);
      values.push(updates.countryCode);
    }
    if (typeof updates.city === 'string') {
      fields.push(`city = $${index++}`);
      values.push(updates.city);
    }
    if (typeof updates.plan === 'string') {
      fields.push(`plan = $${index++}`);
      values.push(updates.plan);
    }
    if (typeof updates.passwordHash === 'string') {
      fields.push(`password_hash = $${index++}`);
      values.push(updates.passwordHash);
    }
    if (typeof updates.resetPasswordToken === 'string' || updates.resetPasswordToken === null) {
      fields.push(`reset_password_token = $${index++}`);
      values.push(updates.resetPasswordToken);
    }
    if (typeof updates.resetPasswordExpires !== 'undefined') {
      fields.push(`reset_password_expires = $${index++}`);
      values.push(
        updates.resetPasswordExpires === null
          ? null
          : new Date(updates.resetPasswordExpires)
      );
    }

    if (fields.length === 0) {
      const existing = await findUserById(userId);
      return existing;
    }

    fields.push(`updated_at = NOW()`);

    values.push(userId);

    const result = await query(
      `UPDATE app_users SET ${fields.join(', ')} WHERE id = $${index} RETURNING *`,
      values
    );
    const row = result.rows[0];
    if (!row) return null;
    return mapDbUserToModel(row);
  }

  const index = mockUsers.findIndex(u => u.id === userId);
  if (index === -1) return null;
  const updated = { ...mockUsers[index], ...updates };
  if (typeof updates.passwordHash === 'string') {
    updated.password = updates.passwordHash;
  }
  mockUsers[index] = updated;
  return updated;
}

export async function createUser({ email, passwordHash, name, role }) {
  const mode = await getUserStoreMode();

  if (mode === 'db') {
    const result = await query(
      `INSERT INTO app_users (email, password_hash, name, role) 
       VALUES ($1, $2, $3, $4) 
       RETURNING *`,
      [email, passwordHash, name, role]
    );
    const row = result.rows[0];
    return mapDbUserToModel(row);
  }

  const user = {
    id: `user_${Date.now()}`,
    email,
    password: passwordHash,
    name,
    role,
    status: 'active',
    createdAt: new Date().toISOString(),
    updatedAt: new Date().toISOString(),
  };
  mockUsers.push(user);
  return user;
}

export async function listUsers({ page = 1, limit = 20, search = '' } = {}) {
  const mode = await getUserStoreMode();

  const currentPage = Math.max(1, parseInt(page, 10) || 1);
  const pageSize = Math.max(1, parseInt(limit, 10) || 20);
  const keyword =
    typeof search === 'string' ? search.trim().toLowerCase() : '';

  if (mode === 'db') {
    const params = [];
    let where = '';
    if (keyword) {
      params.push(`%${keyword}%`);
      params.push(`%${keyword}%`);
      where =
        'WHERE LOWER(email) LIKE $1 OR LOWER(COALESCE(name, full_name, \'\')) LIKE $2';
    }

    const countResult = await query(
      `SELECT COUNT(*) AS count FROM app_users ${where}`,
      params
    );
    const total = parseInt(countResult.rows[0]?.count || '0', 10);

    params.push(pageSize);
    params.push((currentPage - 1) * pageSize);

    const listResult = await query(
      `
      SELECT id, email, COALESCE(name, full_name) AS name, role, status, created_at 
      FROM app_users
      ${where}
      ORDER BY created_at DESC
      LIMIT $${params.length - 1} OFFSET $${params.length}
      `,
      params
    );

    const users = listResult.rows.map((row) => ({
      id: row.id,
      name: row.name || '',
      email: row.email,
      role: row.role || 'user',
      status: row.status || 'active',
      createdAt: row.created_at ? row.created_at.toISOString() : undefined,
    }));

    return {
      users,
      total,
      page: currentPage,
      limit: pageSize,
    };
  }

  let users = [...mockUsers];
  if (keyword) {
    users = users.filter((u) => {
      const email = u.email?.toLowerCase() || '';
      const name = (u.name || '').toLowerCase();
      return email.includes(keyword) || name.includes(keyword);
    });
  }

  const total = users.length;
  const start = (currentPage - 1) * pageSize;
  const slice = users.slice(start, start + pageSize);

  const mapped = slice.map((u) => ({
    id: u.id,
    name: u.name || '',
    email: u.email,
    role: u.role || 'user',
    status: u.status || 'active',
    createdAt: u.createdAt,
  }));

  return {
    users: mapped,
    total,
    page: currentPage,
    limit: pageSize,
  };
}

async function ensureDefaultAdmin() {
  if (!DEFAULT_ADMIN_EMAIL || !DEFAULT_ADMIN_PASSWORD) {
    return;
  }

  const passwordHash = hashPassword(DEFAULT_ADMIN_PASSWORD);

  const adminUsers = [
    {
      email: DEFAULT_ADMIN_EMAIL,
      name: 'Super Admin',
      role: 'super_admin',
    },
    {
      email: 'admin@example.com',
      name: 'Admin User',
      role: 'admin',
    },
    {
      email: 'user@example.com',
      name: 'Normal User',
      role: 'user',
    },
  ];

  for (const adminUser of adminUsers) {
    const existing = await findUserByEmail(adminUser.email);
    let user = existing;
    if (!user) {
      user = await createUser({
        email: adminUser.email,
        passwordHash,
        name: adminUser.name,
        role: adminUser.role,
      });
    }

    try {
      if (user?.id) {
        const planType =
          adminUser.role === 'admin' || adminUser.role === 'super_admin'
            ? 'career'
            : 'free';
        await entitlementService.upgradeUserPlan(user.id, planType);
      }
    } catch {
      // 如果商业化数据库未准备好，忽略初始化失败
    }
  }
}

function mapDbUserToModel(row) {
  return {
    id: row.id,
    email: row.email,
    password: row.password_hash,
    name: row.name || row.full_name || null,
    role: row.role || 'user',
    status: row.status || 'active',
    avatar: row.avatar || null,
    googleId: row.google_id || null,
    linkedinId: row.linkedin_id || null,
    fullName: row.full_name || null,
    phone: row.phone || null,
    location: row.location || null,
    countryCode: row.country_code || null,
    city: row.city || null,
    plan: row.plan || 'free',
    resetPasswordToken: row.reset_password_token || null,
    resetPasswordExpires: row.reset_password_expires
      ? row.reset_password_expires.getTime()
      : null,
    createdAt: row.created_at ? row.created_at.toISOString() : new Date().toISOString(),
    updatedAt: row.updated_at ? row.updated_at.toISOString() : new Date().toISOString(),
  };
}

/**
 * 用户注册
 * POST /api/auth/register
 */
router.post('/register', async (req, res) => {
  try {
    const { email, password, name, fullName } = req.body || {};
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : email;

    // 验证必填字段
    if (!normalizedEmail || !password) {
      console.warn('Auth register validation failed', {
        email: normalizedEmail,
        ip: req.ip,
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '邮箱和密码不能为空',
        },
      });
    }

    const existing = await findUserByEmail(normalizedEmail);
    if (existing) {
      console.warn('Auth register conflict', {
        email: normalizedEmail,
        ip: req.ip,
      });
      return res.status(409).json({
        success: false,
        error: {
          code: 'CONFLICT',
          message: '该邮箱已被注册',
        },
      });
    }

    const displayName =
      name || fullName || (typeof email === 'string' ? email.split('@')[0] : 'User');

    const user = await createUser({
      email: normalizedEmail,
      passwordHash: hashPassword(password),
      name: displayName,
      role: 'user',
    });
    const token = generateTokenForUser(user);

    // 设置httpOnly cookie
    setAuthCookie(res, token);

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan || 'free',
    };

    console.info('Auth register success', {
      userId: user.id,
      email: user.email,
      ip: req.ip,
    });

    res.status(201).json({
      success: true,
      data: {
        user: safeUser,
        token,
      },
      ok: true,
      user: safeUser,
      token,
      message: '注册成功',
    });
  } catch (error) {
    console.error('Auth register error', {
      error: error instanceof Error ? error.message : String(error),
      email: req.body?.email,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '注册失败',
      },
    });
  }
});

/**
 * 用户登录
 * POST /api/auth/login
 */
router.post('/login', async (req, res) => {
  try {
    const { email, password } = req.body || {};
    const normalizedEmail =
      typeof email === 'string' ? email.trim().toLowerCase() : email;

    const clientIp = req.ip;

    const blocked = await isIpBlocked(clientIp);
    if (blocked) {
      await logLoginAttempt({
        email: normalizedEmail,
        userId: null,
        success: false,
        reason: 'ip_blocked',
        ip: clientIp,
        userAgent: req.get('user-agent'),
      });
      return res.status(403).json({
        success: false,
        error: {
          code: 'IP_BLOCKED',
          message: '当前 IP 已被限制登录，如有疑问请联系管理员',
        },
      });
    }

    if (!normalizedEmail || !password) {
      console.warn('Auth login validation failed', {
        email: normalizedEmail,
        ip: req.ip,
      });
      await logLoginAttempt({
        email: normalizedEmail,
        userId: null,
        success: false,
        reason: 'validation_error',
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '邮箱和密码不能为空',
        },
      });
    }

    const user = await findUserByEmail(normalizedEmail);
    if (!user) {
      console.warn('Auth login failed: user not found', {
        email: normalizedEmail,
        ip: req.ip,
      });
      await logLoginAttempt({
        email: normalizedEmail,
        userId: null,
        success: false,
        reason: 'user_not_found',
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '邮箱或密码错误',
        },
      });
    }

    if (!verifyPassword(password, user.password)) {
      console.warn('Auth login failed: invalid password', {
        email: normalizedEmail,
        userId: user.id,
        ip: req.ip,
      });
      await logLoginAttempt({
        email: normalizedEmail,
        userId: user.id,
        success: false,
        reason: 'invalid_password',
        ip: req.ip,
        userAgent: req.get('user-agent'),
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '邮箱或密码错误',
        },
      });
    }

    const token = generateTokenForUser(user);

    // 设置httpOnly cookie
    setAuthCookie(res, token);

    const safeUser = {
      id: user.id,
      email: user.email,
      name: user.name,
      role: user.role,
      plan: user.plan || 'free',
    };

    console.info('Auth login success', {
      userId: user.id,
      email: user.email,
      ip: req.ip,
    });

    await logLoginAttempt({
      email: normalizedEmail,
      userId: user.id,
      success: true,
      reason: null,
      ip: req.ip,
      userAgent: req.get('user-agent'),
    });

    res.json({
      success: true,
      data: {
        user: safeUser,
        token,
      },
      ok: true,
      user: safeUser,
      token,
      message: '登录成功',
    });
  } catch (error) {
    console.error('Auth login error', {
      error: error instanceof Error ? error.message : String(error),
      email: req.body?.email,
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '登录失败',
      },
    });
  }
});

router.post('/refresh', async (req, res) => {
  try {
    const { token } = req.body || {};
    if (!token || typeof token !== 'string') {
      console.warn('Auth refresh validation failed', {
        ip: req.ip,
      });
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '缺少 Token',
        },
      });
    }

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    } catch (err) {
      console.warn('Auth refresh token invalid', {
        ip: req.ip,
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token 已过期',
        },
      });
    }

    const user = await findUserById(decoded.userId);
    if (!user) {
      console.warn('Auth refresh failed: user not found', {
        userId: decoded.userId,
        ip: req.ip,
      });
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '用户不存在',
        },
      });
    }

    const newToken = generateTokenForUser(user);

    console.info('Auth refresh success', {
      userId: user.id,
      ip: req.ip,
    });

    res.json({
      success: true,
      data: { token: newToken },
    });
  } catch (error) {
    console.error('Auth refresh error', {
      error: error instanceof Error ? error.message : String(error),
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '刷新 Token 失败',
      },
    });
  }
});

/**
 * 退出登录
 * POST /api/auth/logout
 */
router.post('/logout', async (req, res) => {
  try {
    console.info('Auth logout', {
      ip: req.ip,
    });
    res.json({
      success: true,
      message: '退出登录成功',
    });
  } catch (error) {
    console.error('Auth logout error', {
      error: error instanceof Error ? error.message : String(error),
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '退出登录失败',
      },
    });
  }
});

/**
 * 获取当前用户信息
 * GET /api/auth/me
 */
router.get('/me', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader) {
      console.warn('Auth me unauthorized: missing authorization header', {
        ip: req.ip,
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'UNAUTHORIZED',
          message: '未提供认证信息',
        },
      });
    }

    const token = authHeader.replace('Bearer ', '');
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    } catch (err) {
      console.warn('Auth me token invalid', {
        ip: req.ip,
      });
      return res.status(401).json({
        success: false,
        error: {
          code: 'TOKEN_EXPIRED',
          message: 'Token 已过期',
        },
      });
    }

    const user = await findUserById(decoded.userId);
    if (!user) {
      console.warn('Auth me failed: user not found', {
        userId: decoded.userId,
        ip: req.ip,
      });
      return res.status(404).json({
        success: false,
        error: {
          code: 'NOT_FOUND',
          message: '用户不存在',
        },
      });
    }

    const effectivePlan =
      user.role === 'admin' || user.role === 'super_admin'
        ? 'career'
        : user.plan || 'free';

    res.json({
      success: true,
      data: {
        id: user.id,
        email: user.email,
        name: user.name,
        role: user.role,
        plan: effectivePlan,
      },
    });
  } catch (error) {
    console.error('Auth me error', {
      error: error instanceof Error ? error.message : String(error),
      ip: req.ip,
    });
    res.status(500).json({
      success: false,
      error: {
        code: 'INTERNAL_ERROR',
        message: '获取用户信息失败',
      },
    });
  }
});

export function hashPassword(password) {
  return crypto.createHash('sha256').update(password).digest('hex');
}

export function verifyPassword(password, hashed) {
  return hashPassword(password) === hashed;
}

function generateTokenForUser(user) {
  const payload = {
    userId: user.id,
    email: user.email,
    role: user.role,
    isAdmin: user.role === 'admin' || user.role === 'super_admin',
  };
  const token = jwt.sign(payload, process.env.JWT_SECRET || 'dev-secret', {
    expiresIn: process.env.JWT_EXPIRES_IN || '7d',
  });
  return token;
}

ensureDefaultAdmin();

export { router as authRouter };
