/**
 * 密码重置路由
 * Forgot/Reset Password Routes
 */

import { Router } from 'express';
import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import { findUserByEmail, findUserById, updateUser, hashPassword } from './index.js';

const router = Router();

const resetTokenIndex = new Map();

async function findUserByResetToken(token) {
  const userId = resetTokenIndex.get(token);
  if (!userId) return null;
  const user = await findUserById(userId);
  if (!user || user.resetPasswordToken !== token) return null;
  return user;
}

/**
 * 发送重置邮件（模拟）
 * @param {string} email - 收件人邮箱
 * @param {string} token - 重置 token
 */
async function sendResetEmail(email, token) {
  // TODO: 集成真实的邮件服务（SendGrid/Resend/AWS SES）
  const resetUrl = `${process.env.FRONTEND_URL}/reset-password?token=${token}`;
  
  console.log('\n========================================');
  console.log('📝 密码重置邮件（模拟）');
  console.log('========================================');
  console.log(`收件人: ${email}`);
  console.log(`重置链接: ${resetUrl}`);
  console.log('========================================\n');
  
  // 实际实现示例：
  // await sendgrid.send({
  //   to: email,
  //   from: process.env.EMAIL_FROM,
  //   subject: '重置您的密码',
  //   html: `<p>请点击以下链接重置密码：</p><a href="${resetUrl}">${resetUrl}</a>`,
  // });
}

/**
 * 请求重置密码
 * POST /api/auth/password/forgot
 */
router.post('/forgot', async (req, res) => {
  try {
    const { email } = req.body;

    // 验证邮箱格式
    if (!email || typeof email !== 'string' || !email.includes('@')) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: '请输入有效的邮箱地址' }
      });
    }

    // 查找用户
    const user = await findUserByEmail(email);
    if (!user) {
      // 为了安全，即使用户不存在也返回成功
      // 防止通过此接口探测注册用户
      return res.json({
        success: true,
        message: '如果该邮箱已注册，重置链接已发送到您的邮箱'
      });
    }

    const resetToken = crypto.randomBytes(32).toString('hex');
    const resetTokenExpiry = Date.now() + 3600000;

    await updateUser(user.id, {
      resetPasswordToken: resetToken,
      resetPasswordExpires: resetTokenExpiry,
    });
    resetTokenIndex.set(resetToken, user.id);

    // 发送邮件
    await sendResetEmail(email, resetToken);

    res.json({
      success: true,
      message: '如果该邮箱已注册，重置链接已发送到您的邮箱'
    });
  } catch (error) {
    console.error('Forgot password error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '请求重置失败，请稍后重试' }
    });
  }
});

/**
 * 验证重置 token
 * GET /api/auth/password/reset/verify/:token
 */
router.get('/reset/verify/:token', async (req, res) => {
  try {
    const { token } = req.params;

    if (!token || token.length !== 64) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: '无效的链接' }
      });
    }

    const user = await findUserByResetToken(token);
    if (!user || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: '链接已过期或无效' }
      });
    }

    res.json({ success: true, message: '链接有效' });
  } catch (error) {
    console.error('Verify token error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '验证失败' }
    });
  }
});

/**
 * 重置密码
 * POST /api/auth/password/reset/:token
 */
router.post('/reset/:token', async (req, res) => {
  try {
    const { token } = req.params;
    const { password } = req.body;

    // 验证 token
    if (!token || token.length !== 64) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: '无效的链接' }
      });
    }

    // 验证密码
    if (!password || typeof password !== 'string' || password.length < 8) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: '密码至少需要8位字符' }
      });
    }

    const user = await findUserByResetToken(token);
    if (!user || user.resetPasswordExpires < Date.now()) {
      return res.status(400).json({
        success: false,
        error: { code: 'INVALID_TOKEN', message: '链接已过期或无效' }
      });
    }

    const hashedPassword = hashPassword(password);

    await updateUser(user.id, {
      passwordHash: hashedPassword,
      resetPasswordToken: null,
      resetPasswordExpires: null,
    });

    res.json({
      success: true,
      message: '密码重置成功，请使用新密码登录'
    });
  } catch (error) {
    console.error('Reset password error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '重置密码失败，请稍后重试' }
    });
  }
});

/**
 * 修改密码（需要登录）
 * PUT /api/auth/password/change
 */
router.put('/change', async (req, res) => {
  try {
    const authHeader = req.headers.authorization;
    if (!authHeader || !authHeader.startsWith('Bearer ')) {
      return res.status(401).json({
        success: false,
        error: { code: 'UNAUTHORIZED', message: '请先登录' }
      });
    }

    const token = authHeader.replace('Bearer ', '');
    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET || 'dev-secret');
    } catch (err) {
      return res.status(401).json({
        success: false,
        error: { code: 'TOKEN_EXPIRED', message: '登录已过期，请重新登录' }
      });
    }

    const { currentPassword, newPassword } = req.body;

    // 验证输入
    if (!currentPassword || !newPassword) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: '请提供当前密码和新密码' }
      });
    }

    if (newPassword.length < 8) {
      return res.status(400).json({
        success: false,
        error: { code: 'VALIDATION_ERROR', message: '新密码至少需要8位字符' }
      });
    }

    const user = await findUserById(decoded.userId);
    if (!user) {
      return res.status(404).json({
        success: false,
        error: { code: 'NOT_FOUND', message: '用户不存在' }
      });
    }

    const isValidPassword = hashPassword(currentPassword) === user.password;
    if (!isValidPassword) {
      return res.status(401).json({
        success: false,
        error: { code: 'INVALID_PASSWORD', message: '当前密码错误' }
      });
    }

    const hashedPasswordChange = hashPassword(newPassword);
    await updateUser(user.id, { passwordHash: hashedPasswordChange });

    res.json({
      success: true,
      message: '密码修改成功'
    });
  } catch (error) {
    console.error('Change password error:', error);
    res.status(500).json({
      success: false,
      error: { code: 'INTERNAL_ERROR', message: '修改密码失败' }
    });
  }
});

export default router;
