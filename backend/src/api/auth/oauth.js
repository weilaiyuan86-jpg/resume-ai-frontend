/**
 * OAuth 认证路由
 * Google + LinkedIn OAuth Routes
 */

import { Router } from 'express';
import passport from '../../config/passport.js';

const router = Router();

// 检查 OAuth 是否配置
const isGoogleConfigured = !!process.env.GOOGLE_CLIENT_ID;
const isLinkedInConfigured = !!process.env.LINKEDIN_CLIENT_ID;

/**
 * Google 登录
 * GET /api/auth/oauth/google
 */
router.get(
  '/google',
  isGoogleConfigured
    ? passport.authenticate('google', {
        scope: ['profile', 'email'],
        prompt: 'select_account',
      })
    : (req, res) => {
        res.status(503).json({
          success: false,
          message: 'Google OAuth not configured',
        });
      }
);

/**
 * Google 回调
 * GET /api/auth/oauth/google/callback
 */
router.get(
  '/google/callback',
  isGoogleConfigured
    ? passport.authenticate('google', { session: false, failureRedirect: '/login?error=oauth_failed' })
    : (req, res) => res.redirect('/login?error=not_configured'),
  (req, res) => {
    try {
      const { user, token } = req.user;
      
      // 构建安全的前端回调 URL
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const redirectUrl = new URL('/auth/callback', frontendUrl);
      redirectUrl.searchParams.set('token', token);
      redirectUrl.searchParams.set('provider', 'google');
      
      // 重定向到前端
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const errorUrl = new URL('/auth/error', frontendUrl);
      errorUrl.searchParams.set('message', 'Login failed, please try again');
      res.redirect(errorUrl.toString());
    }
  }
);

/**
 * LinkedIn 登录
 * GET /api/auth/oauth/linkedin
 */
router.get(
  '/linkedin',
  isLinkedInConfigured
    ? passport.authenticate('linkedin')
    : (req, res) => {
        res.status(503).json({
          success: false,
          message: 'LinkedIn OAuth not configured',
        });
      }
);

/**
 * LinkedIn 回调
 * GET /api/auth/oauth/linkedin/callback
 */
router.get(
  '/linkedin/callback',
  isLinkedInConfigured
    ? passport.authenticate('linkedin', { session: false, failureRedirect: '/login?error=oauth_failed' })
    : (req, res) => res.redirect('/login?error=not_configured'),
  (req, res) => {
    try {
      const { user, token } = req.user;
      
      // 构建安全的前端回调 URL
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const redirectUrl = new URL('/auth/callback', frontendUrl);
      redirectUrl.searchParams.set('token', token);
      redirectUrl.searchParams.set('provider', 'linkedin');
      
      // 重定向到前端
      res.redirect(redirectUrl.toString());
    } catch (error) {
      console.error('LinkedIn OAuth callback error:', error);
      const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
      const errorUrl = new URL('/auth/error', frontendUrl);
      errorUrl.searchParams.set('message', 'LinkedIn login failed, please try again');
      res.redirect(errorUrl.toString());
    }
  }
);

/**
 * 获取 OAuth 登录 URL（用于前端直接跳转）
 * GET /api/auth/oauth/providers
 */
router.get('/providers', (req, res) => {
  const baseUrl = `${req.protocol}://${req.get('host')}`;
  
  const providers = {};
  
  if (isGoogleConfigured) {
    providers.google = {
      name: 'Google',
      icon: 'google',
      url: `${baseUrl}/api/auth/oauth/google`,
    };
  }
  
  if (isLinkedInConfigured) {
    providers.linkedin = {
      name: 'LinkedIn',
      icon: 'linkedin',
      url: `${baseUrl}/api/auth/oauth/linkedin`,
    };
  }
  
  res.json({
    success: true,
    data: providers,
  });
});

export default router;
