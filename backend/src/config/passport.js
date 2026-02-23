/**
 * Passport 配置
 * OAuth 配置 (Google + LinkedIn)
 * 
 * 注意：OAuth 凭证现在从 admin_settings 数据库表或环境变量加载
 */

import passport from 'passport';
import { Strategy as GoogleStrategy } from 'passport-google-oauth20';
import { Strategy as LinkedInStrategy } from 'passport-linkedin-oauth2';
import jwt from 'jsonwebtoken';
import { findUserByEmail, updateUser, createUser } from '../api/auth/index.js';
import { query } from '../database/index.js';

/**
 * 从数据库获取 OAuth 配置
 */
async function getOAuthConfig(provider) {
  try {
    const result = await query(
      'SELECT value FROM admin_settings WHERE key = $1 LIMIT 1',
      [`oauth_${provider}`]
    );
    
    if (result.rows[0] && result.rows[0].value) {
      const config = typeof result.rows[0].value === 'string' 
        ? JSON.parse(result.rows[0].value) 
        : result.rows[0].value;
      
      if (config && config.enabled !== false) {
        return {
          clientId: config.clientId,
          clientSecret: config.clientSecret,
          // 支持自定义回调地址（可选）
          callbackURL: config.callbackURL || null,
        };
      }
    }
  } catch (error) {
    console.error(`Get ${provider} OAuth config from DB error:`, error);
  }
  
  // 回退到环境变量
  return {
    clientId: process.env[`${provider.toUpperCase()}_CLIENT_ID`],
    clientSecret: process.env[`${provider.toUpperCase()}_CLIENT_SECRET`],
    callbackURL: null, // 使用默认回调地址
  };
}

async function findOrCreateUser({ email, name, provider, providerId, avatar }) {
  let user = await findUserByEmail(email);

  if (!user) {
    const baseUser = await createUser({
      email,
      passwordHash: null,
      name,
      role: 'user',
    });

    user = await updateUser(baseUser.id, {
      [`${provider}Id`]: providerId,
      avatar,
    }) || baseUser;
  } else {
    const updates = {};
    if (!user[`${provider}Id`]) {
      updates[`${provider}Id`] = providerId;
    }
    if (avatar && !user.avatar) {
      updates.avatar = avatar;
    }
    if (Object.keys(updates).length > 0) {
      user = (await updateUser(user.id, updates)) || user;
    }
  }

  return user;
}

/**
 * 动态初始化 OAuth 策略
 * 注意：这个函数可能在数据库初始化之前被调用，所以需要延迟执行
 */
export async function initializeOAuthStrategies() {
  // 延迟执行，确保数据库已初始化
  await new Promise(resolve => setTimeout(resolve, 1000));
  
  try {
    // 获取前端地址（用于 OAuth 回调）
    const frontendUrl = process.env.FRONTEND_URL || 'http://localhost:5173';
    
    // Google OAuth 配置
    const googleConfig = await getOAuthConfig('google');
    if (googleConfig.clientId && googleConfig.clientSecret) {
      // 清除旧策略（如果有）
      try {
        passport.unuse('google');
      } catch (e) {
        // 忽略
      }
      
      // 动态构建回调地址
      const googleCallbackURL = googleConfig.callbackURL || `${frontendUrl}/auth/callback`;
      
      passport.use(
        new GoogleStrategy(
          {
            clientID: googleConfig.clientId,
            clientSecret: googleConfig.clientSecret,
            callbackURL: '/api/auth/oauth/google/callback', // 后端回调地址固定
          },
          async (accessToken, refreshToken, profile, done) => {
            try {
              const user = await findOrCreateUser({
                email: profile.emails[0].value,
                name: profile.displayName,
                provider: 'google',
                providerId: profile.id,
                avatar: profile.photos[0]?.value,
              });

              const token = jwt.sign(
                {
                  userId: user.id,
                  email: user.email,
                  role: user.role,
                  isAdmin: user.role === 'admin' || user.role === 'super_admin',
                },
                process.env.JWT_SECRET || 'dev-secret',
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
              );

              done(null, { user, token });
            } catch (error) {
              done(error, false);
            }
          }
        )
      );
      console.log(`✅ Google OAuth strategy initialized (callback: ${googleCallbackURL})`);
    } else {
      console.log('⚠️  Google OAuth not configured');
    }

    // LinkedIn OAuth 配置
    const linkedinConfig = await getOAuthConfig('linkedin');
    if (linkedinConfig.clientId && linkedinConfig.clientSecret) {
      try {
        passport.unuse('linkedin');
      } catch (e) {
        // 忽略
      }
      
      // 动态构建回调地址
      const linkedinCallbackURL = linkedinConfig.callbackURL || `${frontendUrl}/auth/callback`;
      
      passport.use(
        new LinkedInStrategy(
          {
            clientID: linkedinConfig.clientId,
            clientSecret: linkedinConfig.clientSecret,
            callbackURL: '/api/auth/oauth/linkedin/callback', // 后端回调地址固定
            scope: ['r_emailaddress', 'r_liteprofile'],
            state: true,
          },
          async (accessToken, refreshToken, profile, done) => {
            try {
              const user = await findOrCreateUser({
                email: profile.emails[0].value,
                name: profile.displayName,
                provider: 'linkedin',
                providerId: profile.id,
                avatar: profile.photos[0]?.value,
              });

              const token = jwt.sign(
                {
                  userId: user.id,
                  email: user.email,
                  role: user.role,
                  isAdmin: user.role === 'admin' || user.role === 'super_admin',
                },
                process.env.JWT_SECRET || 'dev-secret',
                { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
              );

              done(null, { user, token });
            } catch (error) {
              done(error, false);
            }
          }
        )
      );
      console.log(`✅ LinkedIn OAuth strategy initialized (callback: ${linkedinCallbackURL})`);
    } else {
      console.log('⚠️  LinkedIn OAuth not configured');
    }
  } catch (error) {
    console.error('❌ OAuth strategies initialization error:', error.message);
  }
}

// 延迟初始调用（等待数据库准备）
setTimeout(() => {
  initializeOAuthStrategies().catch(console.error);
}, 1000);

// 序列化和反序列化用户（用于 session，但我们使用 JWT）
passport.serializeUser((user, done) => {
  done(null, user);
});

passport.deserializeUser((obj, done) => {
  done(null, obj);
});

export default passport;
