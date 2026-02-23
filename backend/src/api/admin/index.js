/**
 * 后台管理 API 路由
 * Admin API Routes
 */

import { Router } from 'express';
import { requireAuth, requireAdmin } from '../../middleware/auth.js';
import configRouter from './config.js';
import { findUserById, updateUser, listUsers, hashPassword } from '../auth/index.js';
import { query } from '../../database/index.js';
import keywordService from '../../services/keyword/index.js';

const router = Router();

router.use('/config', configRouter);

async function getSecurityAlertsConfig() {
  const defaultConfig = {
    adminRatioWarning: 20,
    aiErrorRateWarning: 5,
    loginFailureRateWarning: 15,
    loginFailureMinTotal: 20,
    loginSingleIpFailureWarning: 10,
    emailAlertsEnabled: false,
    emailRecipients: [],
  };

  try {
    const result = await query(
      'SELECT value FROM admin_settings WHERE key = $1 LIMIT 1',
      ['security_alerts']
    );
    const value = result.rows[0]?.value;
    if (!value) {
      return defaultConfig;
    }

    const parsed = typeof value === 'string' ? JSON.parse(value) : value;
    if (!parsed || typeof parsed !== 'object') {
      return defaultConfig;
    }

    return {
      ...defaultConfig,
      ...parsed,
    };
  } catch (error) {
    console.error('Load security alerts config error:', error);
    return defaultConfig;
  }
}

async function sendSecurityAlertEmail(subject, text, recipients) {
  if (!Array.isArray(recipients) || recipients.length === 0) {
    return;
  }

  try {
    const uniqueRecipients = Array.from(
      new Set(
        recipients
          .map((item) => (typeof item === 'string' ? item.trim() : ''))
          .filter((item) => item)
      )
    );

    if (uniqueRecipients.length === 0) {
      return;
    }

    const apiKey = process.env.SENDGRID_API_KEY;
    const fromEmail = process.env.EMAIL_FROM;

    if (!apiKey || !fromEmail) {
      console.log('\n========================================');
      console.log('🔔 安全告警邮件（模拟发送）');
      console.log('========================================');
      console.log('收件人:', uniqueRecipients.join(', '));
      console.log('主题:', subject);
      console.log('内容:');
      console.log(text);
      console.log('========================================\n');
      return;
    }

    const payload = {
      personalizations: [
        {
          to: uniqueRecipients.map((email) => ({ email })),
          subject,
        },
      ],
      from: { email: fromEmail },
      content: [
        {
          type: 'text/plain',
          value: text,
        },
      ],
    };

    const response = await fetch('https://api.sendgrid.com/v3/mail/send', {
      method: 'POST',
      headers: {
        Authorization: `Bearer ${apiKey}`,
        'Content-Type': 'application/json',
      },
      body: JSON.stringify(payload),
    });

    if (!response.ok) {
      const bodyText = await response.text().catch(() => '');
      console.error('Send security alert email failed', {
        status: response.status,
        body: bodyText,
      });
    }
  } catch (error) {
    console.error('Send security alert email error:', error);
  }
}

/**
 * 关键词 API 配置管理
 * GET /api/admin/keyword-configs
 */
router.get('/keyword-configs', requireAuth, requireAdmin, async (req, res) => {
  try {
    const configs = await keywordService.getAllConfigs();
    res.json({
      success: true,
      data: configs,
    });
  } catch (error) {
    console.error('Get keyword configs error:', error);
    res.status(500).json({
      success: false,
      message: '获取关键词配置失败',
    });
  }
});

/**
 * 保存关键词 API 配置
 * POST /api/admin/keyword-configs
 */
router.post('/keyword-configs', requireAuth, requireAdmin, async (req, res) => {
  try {
    const config = await keywordService.saveConfig(req.body, req.user?.id);
    res.json({
      success: true,
      data: config,
    });
  } catch (error) {
    console.error('Save keyword config error:', error);
    res.status(500).json({
      success: false,
      message: '保存关键词配置失败',
    });
  }
});

/**
 * 删除关键词 API 配置
 * DELETE /api/admin/keyword-configs/:id
 */
router.delete('/keyword-configs/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    await keywordService.deleteConfig(id);
    res.json({
      success: true,
    });
  } catch (error) {
    console.error('Delete keyword config error:', error);
    res.status(500).json({
      success: false,
      message: '删除关键词配置失败',
    });
  }
});

/**
 * 获取仪表盘统计数据
 * GET /api/admin/dashboard
 */
router.get('/dashboard', requireAuth, requireAdmin, async (req, res) => {
  try {
    // 总用户数
    let totalUsers = 0;
    try {
      const result = await query('SELECT COUNT(*) AS count FROM app_users');
      totalUsers = parseInt(result.rows[0]?.count || '0', 10);
    } catch {
      totalUsers = 0;
    }

    // 简历总数
    let totalResumes = 0;
    try {
      const result = await query('SELECT COUNT(*) AS count FROM resumes');
      totalResumes = parseInt(result.rows[0]?.count || '0', 10);
    } catch {
      totalResumes = 0;
    }

    // 检测次数（ATS 检测）
    let totalChecks = 0;
    try {
      const result = await query('SELECT COUNT(*) AS count FROM ats_analysis_history');
      totalChecks = parseInt(result.rows[0]?.count || '0', 10);
    } catch {
      totalChecks = 0;
    }

    // 今日访问
    let todayVisits = 0;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const result = await query(
        `SELECT COUNT(*) AS count FROM activities 
         WHERE DATE(created_at) = $1`,
        [today]
      );
      todayVisits = parseInt(result.rows[0]?.count || '0', 10);
    } catch {
      todayVisits = 0;
    }

    // 今日新用户
    let todayNewUsers = 0;
    try {
      const today = new Date().toISOString().slice(0, 10);
      const result = await query(
        `SELECT COUNT(*) AS count FROM app_users 
         WHERE DATE(created_at) = $1`,
        [today]
      );
      todayNewUsers = parseInt(result.rows[0]?.count || '0', 10);
    } catch {
      todayNewUsers = 0;
    }

    // 转化率（付费用户 / 总用户）
    let conversionRate = 0;
    try {
      const result = await query(
        `SELECT COUNT(*) AS count FROM user_entitlements 
         WHERE plan_type IN ('pro', 'career')`
      );
      const paidUsers = parseInt(result.rows[0]?.count || '0', 10);
      conversionRate = totalUsers > 0 ? Math.round((paidUsers / totalUsers) * 100 * 10) / 10 : 0;
    } catch {
      conversionRate = 0;
    }

    // 最近活动
    let recentActivity = [];
    try {
      // 获取最近的 ATS 检测
      const atsResult = await query(
        `SELECT user_id, created_at, job_title 
         FROM ats_analysis_history 
         ORDER BY created_at DESC 
         LIMIT 5`
      );
      
      // 获取用户邮箱
      const userIds = atsResult.rows.map(r => r.user_id).filter(Boolean);
      let userEmails = {};
      if (userIds.length > 0) {
        const emailResult = await query(
          `SELECT id, email FROM app_users WHERE id = ANY($1::uuid[])`,
          [userIds]
        );
        userEmails = Object.fromEntries(emailResult.rows.map(r => [r.id, r.email]));
      }

      recentActivity = atsResult.rows.map(row => ({
        action: '简历检测' + (row.job_title ? ` - ${row.job_title}` : ''),
        user: userEmails[row.user_id] || '匿名用户',
        time: new Date(row.created_at).toLocaleString('zh-CN', { 
          month: '2-digit', 
          day: '2-digit', 
          hour: '2-digit', 
          minute: '2-digit' 
        }),
      })).slice(0, 5);
    } catch {
      recentActivity = [];
    }

    const stats = {
      totalUsers,
      totalResumes,
      totalChecks,
      todayVisits,
      todayNewUsers,
      conversionRate,
      recentActivity,
    };

    res.json({
      success: true,
      data: stats,
    });
  } catch (error) {
    console.error('Get dashboard error:', error);
    res.status(500).json({
      success: false,
      message: '获取统计数据失败',
    });
  }
});

/**
 * 安全监控概览
 * GET /api/admin/security-overview
 */
router.get('/security-overview', requireAuth, requireAdmin, async (req, res) => {
  try {
    const now = new Date();
    const today = now.toISOString().slice(0, 10);
    const oneDayAgo = new Date(now.getTime() - 24 * 60 * 60 * 1000).toISOString();

    let totalUsers = 0;
    let adminUsers = 0;
    let todayNewUsers = 0;
    let atsChecksToday = 0;
    let atsChecks7d = 0;
    let aiRequests24h = 0;
    let aiErrors24h = 0;
    let paidOrders24h = 0;
    let failedOrders24h = 0;
    let loginTotal24h = 0;
    let loginFailed24h = 0;
    let topLoginFailedIps24h = [];
    let topLoginFailedUsers24h = [];
    let topLocations = [];
    let topAtsIp24h = [];

    try {
      const result = await query(
        `SELECT
           COUNT(*) AS total_users,
           SUM(CASE WHEN role IN ('admin', 'super_admin') THEN 1 ELSE 0 END) AS admin_users,
           SUM(CASE WHEN DATE(created_at) = $1::date THEN 1 ELSE 0 END) AS today_new_users
         FROM app_users`,
        [today]
      );
      totalUsers = parseInt(result.rows[0]?.total_users || '0', 10);
      adminUsers = parseInt(result.rows[0]?.admin_users || '0', 10);
      todayNewUsers = parseInt(result.rows[0]?.today_new_users || '0', 10);
    } catch {
      totalUsers = 0;
      adminUsers = 0;
      todayNewUsers = 0;
    }

    try {
      const result = await query(
        `SELECT
           SUM(CASE WHEN DATE(created_at) = $1::date THEN 1 ELSE 0 END) AS today_checks,
           SUM(CASE WHEN created_at >= NOW() - INTERVAL '7 days' THEN 1 ELSE 0 END) AS checks_7d
         FROM ats_analysis_history`,
        [today]
      );
      atsChecksToday = parseInt(result.rows[0]?.today_checks || '0', 10);
      atsChecks7d = parseInt(result.rows[0]?.checks_7d || '0', 10);
    } catch {
      atsChecksToday = 0;
      atsChecks7d = 0;
    }

    try {
      const result = await query(
        `SELECT
           COUNT(*) AS requests_24h,
           SUM(CASE WHEN status <> 'success' THEN 1 ELSE 0 END) AS errors_24h
         FROM ai_usage_logs
         WHERE created_at >= $1::timestamptz`,
        [oneDayAgo]
      );
      aiRequests24h = parseInt(result.rows[0]?.requests_24h || '0', 10);
      aiErrors24h = parseInt(result.rows[0]?.errors_24h || '0', 10);
    } catch {
      aiRequests24h = 0;
      aiErrors24h = 0;
    }

    try {
      const result = await query(
        `SELECT
           SUM(CASE WHEN payment_status = 'paid' THEN 1 ELSE 0 END) AS paid_24h,
           SUM(CASE WHEN payment_status IN ('failed', 'refunded', 'cancelled') THEN 1 ELSE 0 END) AS failed_24h
         FROM orders
         WHERE updated_at >= $1::timestamptz`,
        [oneDayAgo]
      );
      paidOrders24h = parseInt(result.rows[0]?.paid_24h || '0', 10);
      failedOrders24h = parseInt(result.rows[0]?.failed_24h || '0', 10);
    } catch {
      paidOrders24h = 0;
      failedOrders24h = 0;
    }

    try {
      const result = await query(
        `SELECT
           COUNT(*) AS total_24h,
           SUM(CASE WHEN success = false THEN 1 ELSE 0 END) AS failed_24h
         FROM auth_login_logs
         WHERE created_at >= $1::timestamptz`,
        [oneDayAgo]
      );
      loginTotal24h = parseInt(result.rows[0]?.total_24h || '0', 10);
      loginFailed24h = parseInt(result.rows[0]?.failed_24h || '0', 10);
    } catch {
      loginTotal24h = 0;
      loginFailed24h = 0;
    }

    try {
      const result = await query(
        `SELECT ip, COUNT(*) AS count
         FROM auth_login_logs
         WHERE success = false
           AND created_at >= $1::timestamptz
           AND ip IS NOT NULL AND ip <> ''
         GROUP BY ip
         ORDER BY count DESC
         LIMIT 5`,
        [oneDayAgo]
      );
      topLoginFailedIps24h = result.rows;
    } catch {
      topLoginFailedIps24h = [];
    }

    try {
      const result = await query(
        `SELECT email, COUNT(*) AS count
         FROM auth_login_logs
         WHERE success = false
           AND created_at >= $1::timestamptz
           AND email IS NOT NULL AND email <> ''
         GROUP BY email
         ORDER BY count DESC
         LIMIT 5`,
        [oneDayAgo]
      );
      topLoginFailedUsers24h = result.rows;
    } catch {
      topLoginFailedUsers24h = [];
    }

    try {
      const result = await query(
        `SELECT
           country_code,
           location,
           COUNT(*) AS count
         FROM app_users
         WHERE
           (country_code IS NOT NULL AND country_code <> '')
           OR (location IS NOT NULL AND location <> '')
         GROUP BY country_code, location
         ORDER BY count DESC
         LIMIT 10`
      );
      topLocations = result.rows;
    } catch {
      topLocations = [];
    }

    let topHeavyAtsUsers = [];
    try {
      const result = await query(
        `SELECT COALESCE(user_id::text, anonymous_id) AS key,
                COUNT(*) AS count
         FROM ats_analysis_history
         WHERE created_at >= NOW() - INTERVAL '24 hours'
         GROUP BY key
         HAVING COUNT(*) >= 5
         ORDER BY count DESC
         LIMIT 5`
      );
      topHeavyAtsUsers = result.rows;
    } catch {
      topHeavyAtsUsers = [];
    }

    try {
      const result = await query(
        `SELECT anonymous_id AS ip, COUNT(*) AS count
         FROM ats_analysis_history
         WHERE created_at >= NOW() - INTERVAL '24 hours'
           AND anonymous_id IS NOT NULL AND anonymous_id <> ''
         GROUP BY anonymous_id
         ORDER BY count DESC
         LIMIT 5`
      );
      topAtsIp24h = result.rows;
    } catch {
      topAtsIp24h = [];
    }

    let adminStatus = {
      totalUsers,
      adminUsers,
      adminRatio: totalUsers > 0 ? Number(((adminUsers / totalUsers) * 100).toFixed(1)) : 0,
      todayNewUsers,
    };

    let atsStats = {
      todayChecks: atsChecksToday,
      checks7d: atsChecks7d,
      heavyUsers24h: topHeavyAtsUsers.map((row) => ({
        key: row.key,
        count: parseInt(row.count || '0', 10),
      })),
    };

    let aiStats = {
      requests24h: aiRequests24h,
      errors24h: aiErrors24h,
      errorRate24h:
        aiRequests24h > 0
          ? Number(((aiErrors24h / aiRequests24h) * 100).toFixed(1))
          : 0,
    };

    let paymentStats = {
      paidOrders24h,
      failedOrders24h,
    };

    const loginStats = {
      total24h: loginTotal24h,
      failed24h: loginFailed24h,
      failureRate24h:
        loginTotal24h > 0
          ? Number(((loginFailed24h / loginTotal24h) * 100).toFixed(1))
          : 0,
      topFailedIps24h: topLoginFailedIps24h.map((row) => ({
        ip: row.ip,
        count: parseInt(row.count || '0', 10),
      })),
      topFailedUsers24h: topLoginFailedUsers24h.map((row) => ({
        email: row.email,
        count: parseInt(row.count || '0', 10),
      })),
    };

    const ipStats = {
      topAtsIp24h: topAtsIp24h.map((row) => ({
        ip: row.ip,
        count: parseInt(row.count || '0', 10),
      })),
      topLoginFailedIp24h: topLoginFailedIps24h.map((row) => ({
        ip: row.ip,
        count: parseInt(row.count || '0', 10),
      })),
    };

    const regionStats = {
      topLocations: topLocations.map((row) => {
        const parts = [];
        if (row.country_code) {
          parts.push(row.country_code);
        }
        if (row.location) {
          parts.push(row.location);
        }
        const label = parts.length > 0 ? parts.join(' / ') : '未知';
        return {
          location: label,
          count: parseInt(row.count || '0', 10),
        };
      }),
    };

    const alertsConfig = await getSecurityAlertsConfig();

    const riskSummary = [];

    if (adminStatus.adminRatio > alertsConfig.adminRatioWarning) {
      riskSummary.push({
        level: 'warning',
        code: 'ADMIN_RATIO_HIGH',
        message: '管理员占比过高，请检查是否存在权限滥用风险',
      });
    }

    if (aiStats.errorRate24h > alertsConfig.aiErrorRateWarning) {
      riskSummary.push({
        level: 'warning',
        code: 'AI_ERROR_RATE_HIGH',
        message: '过去24小时 AI 请求错误率偏高，请检查 AI 服务可用性',
      });
    }

    if (atsStats.heavyUsers24h.length > 0) {
      riskSummary.push({
        level: 'info',
        code: 'ATS_HEAVY_USERS',
        message: '检测到 ATS 高频使用用户，建议关注是否为正常使用',
      });
    }

    if (
      loginStats.failureRate24h > alertsConfig.loginFailureRateWarning &&
      loginStats.total24h >= alertsConfig.loginFailureMinTotal
    ) {
      riskSummary.push({
        level: 'warning',
        code: 'LOGIN_FAILURE_RATE_HIGH',
        message: '过去24小时登录失败率偏高，建议排查暴力破解或配置问题',
      });
    }

    if (
      loginStats.topFailedIps24h.length > 0 &&
      loginStats.topFailedIps24h[0].count >= alertsConfig.loginSingleIpFailureWarning
    ) {
      riskSummary.push({
        level: 'warning',
        code: 'LOGIN_BRUTE_FORCE_SUSPECTED',
        message: '检测到来自单一 IP 的高频登录失败，请检查是否存在暴力破解尝试',
      });
    }

    if (
      alertsConfig.emailAlertsEnabled &&
      Array.isArray(alertsConfig.emailRecipients) &&
      alertsConfig.emailRecipients.length > 0 &&
      riskSummary.length > 0
    ) {
      const subject = 'EvalShare 安全告警提醒';
      const lines = [];
      lines.push('检测到以下安全风险信号：');
      for (const item of riskSummary) {
        lines.push(`- [${item.level}] ${item.code}: ${item.message}`);
      }
      lines.push('');
      lines.push('请登录后台安全监控面板查看详情。');
      const text = lines.join('\n');

      await sendSecurityAlertEmail(subject, text, alertsConfig.emailRecipients);
    }

    res.json({
      success: true,
      data: {
        adminStatus,
        atsStats,
        aiStats,
        paymentStats,
        loginStats,
        ipStats,
        regionStats,
        riskSummary,
        generatedAt: now.toISOString(),
      },
    });
  } catch (error) {
    console.error('Get security overview error:', error);
    res.status(500).json({
      success: false,
      message: '获取安全监控数据失败',
    });
  }
});

router.get('/security/login-failures', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { email, limit } = req.query;
    if (!email || typeof email !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '缺少邮箱参数',
        },
      });
    }

    const normalizedEmail = email.trim().toLowerCase();
    const limitNumber = Math.min(
      Math.max(parseInt(typeof limit === 'string' ? limit : '20', 10) || 20, 1),
      100
    );

    const result = await query(
      `SELECT email, ip, reason, success, created_at
       FROM auth_login_logs
       WHERE email = $1 AND success = false
       ORDER BY created_at DESC
       LIMIT $2`,
      [normalizedEmail, limitNumber]
    );

    const items = result.rows.map((row) => ({
      email: row.email,
      ip: row.ip,
      reason: row.reason,
      success: row.success,
      createdAt: row.created_at,
    }));

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error('Get login failures detail error:', error);
    res.status(500).json({
      success: false,
      message: '获取登录失败详情失败',
    });
  }
});

router.get('/security/blocked-ips', requireAuth, requireAdmin, async (req, res) => {
  try {
    const result = await query(
      `SELECT ip, reason, created_by, created_at
       FROM auth_blocked_ips
       ORDER BY created_at DESC
       LIMIT 200`
    );

    res.json({
      success: true,
      data: result.rows,
    });
  } catch (error) {
    console.error('Get blocked IPs error:', error);
    res.status(500).json({
      success: false,
      message: '获取封禁 IP 列表失败',
    });
  }
});

router.post('/security/block-ip', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { ip, reason } = req.body || {};
    if (!ip || typeof ip !== 'string') {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '缺少 IP 参数',
        },
      });
    }

    const trimmedIp = ip.trim();
    if (!trimmedIp) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: 'IP 参数不能为空',
        },
      });
    }

    await query(
      `INSERT INTO auth_blocked_ips (ip, reason, created_by)
       VALUES ($1, $2, $3)
       ON CONFLICT (ip) DO UPDATE SET
         reason = EXCLUDED.reason,
         created_by = EXCLUDED.created_by,
         created_at = NOW()`,
      [trimmedIp, typeof reason === 'string' ? reason : null, req.user?.id || null]
    );

    res.json({
      success: true,
      data: {
        ip: trimmedIp,
      },
    });
  } catch (error) {
    console.error('Block IP error:', error);
    res.status(500).json({
      success: false,
      message: '封禁 IP 失败',
    });
  }
});

router.delete('/security/block-ip/:ip', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { ip } = req.params;
    if (!ip) {
      return res.status(400).json({
        success: false,
        error: {
          code: 'VALIDATION_ERROR',
          message: '缺少 IP 参数',
        },
      });
    }

    await query(
      `DELETE FROM auth_blocked_ips WHERE ip = $1`,
      [ip]
    );

    res.json({
      success: true,
      data: {
        ip,
      },
    });
  } catch (error) {
    console.error('Unblock IP error:', error);
    res.status(500).json({
      success: false,
      message: '解除 IP 封禁失败',
    });
  }
});

/**
 * 获取用户列表
 * GET /api/admin/users
 */
router.get('/users', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { page = 1, limit = 20, search = '' } = req.query;

    const {
      users,
      total,
      page: currentPage,
      limit: pageSize,
    } = await listUsers({ page, limit, search });

    res.json({
      success: true,
      data: {
        users,
        pagination: {
          page: currentPage,
          limit: pageSize,
          total,
          totalPages: Math.max(1, Math.ceil(total / pageSize)),
        },
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '获取用户列表失败',
    });
  }
});

/**
 * 更新用户信息
 * PUT /api/admin/users/:id
 */
router.put('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { name, email, role, status } = req.body;

    const currentUserRole = req.user.role;
    if (currentUserRole === 'viewer') {
      return res.status(403).json({
        success: false,
        message: '只读管理员无法修改用户信息',
      });
    }

    const targetUser = await findUserById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    if (targetUser.role === 'super_admin' && currentUserRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '无权修改超级管理员',
      });
    }

    if (role === 'super_admin' && currentUserRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '只有超级管理员可以授予超级管理员角色',
      });
    }

    const updates = {};
    if (typeof name === 'string' && name.trim()) {
      updates.name = name.trim();
    }
    if (typeof email === 'string' && email.trim()) {
      updates.email = email.trim().toLowerCase();
    }
    if (typeof role === 'string') {
      updates.role = role;
    }
    if (typeof status === 'string') {
      updates.status = status;
    }

    const updated = await updateUser(id, updates);

    res.json({
      success: true,
      message: '用户更新成功',
      data: {
        id: updated.id,
        name: updated.name || '',
        email: updated.email,
        role: updated.role,
        status: updated.status || 'active',
        createdAt: updated.createdAt,
      },
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '更新用户失败',
    });
  }
});

/**
 * 删除用户
 * DELETE /api/admin/users/:id
 */
router.delete('/users/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    const currentUserRole = req.user.role;
    if (currentUserRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '只有超级管理员可以删除用户',
      });
    }

    const targetUser = await findUserById(id);
    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    if (targetUser.role === 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '不能删除超级管理员',
      });
    }

    await updateUser(id, { status: 'deleted' });

    res.json({
      success: true,
      message: '用户删除成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '删除用户失败',
    });
  }
});

/**
 * 重置用户密码（仅管理员）
 * POST /api/admin/users/:id/reset-password
 * Body: { password: string }
 */
router.post('/users/:id/reset-password', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;
    const { password } = req.body || {};

    if (typeof password !== 'string' || password.trim().length < 8) {
      return res.status(400).json({
        success: false,
        message: '密码长度至少需要 8 位',
      });
    }

    const currentUserRole = req.user.role;
    const targetUser = await findUserById(id);

    if (!targetUser) {
      return res.status(404).json({
        success: false,
        message: '用户不存在',
      });
    }

    if (targetUser.role === 'super_admin' && currentUserRole !== 'super_admin') {
      return res.status(403).json({
        success: false,
        message: '无权重置超级管理员密码',
      });
    }

    const passwordHash = hashPassword(password.trim());
    await updateUser(id, { passwordHash });

    res.json({
      success: true,
      message: '用户密码已重置',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '重置用户密码失败',
    });
  }
});

/**
 * 评论管理：获取评论列表
 * GET /api/admin/comments
 */
router.get('/comments', requireAuth, requireAdmin, async (req, res) => {
  try {
    const {
      status,
      search,
      postId,
      limit,
      offset,
    } = req.query || {};

    const conditions = [];
    const values = [];
    let index = 1;

    if (typeof status === 'string' && status !== 'all') {
      if (status === 'approved') {
        conditions.push('c.is_approved = TRUE');
      } else if (status === 'pending') {
        conditions.push('c.is_approved = FALSE');
      }
    }

    if (typeof postId === 'string' && postId) {
      conditions.push(`c.post_id = $${index}`);
      values.push(postId);
      index += 1;
    }

    if (typeof search === 'string' && search.trim()) {
      conditions.push(
        `(c.content ILIKE $${index} OR c.author_name ILIKE $${index} OR p.title_zh ILIKE $${index} OR p.title_en ILIKE $${index})`
      );
      values.push(`%${search.trim()}%`);
      index += 1;
    }

    const whereClause = conditions.length > 0 ? `WHERE ${conditions.join(' AND ')}` : '';

    const limitNumber = Math.min(
      Math.max(parseInt(typeof limit === 'string' ? limit : '50', 10) || 50, 1),
      200
    );
    const offsetNumber = Math.max(
      parseInt(typeof offset === 'string' ? offset : '0', 10) || 0,
      0
    );

    const sql = `
      SELECT
        c.id,
        c.post_id,
        c.author_name,
        c.content,
        c.is_approved,
        c.created_at,
        p.slug,
        p.title_zh,
        p.title_en
      FROM blog_comments c
      JOIN blog_posts p ON c.post_id = p.id
      ${whereClause}
      ORDER BY c.created_at DESC
      LIMIT $${index} OFFSET $${index + 1}
    `;

    values.push(limitNumber, offsetNumber);

    const result = await query(sql, values);

    const items = result.rows.map((row) => ({
      id: row.id,
      postId: row.post_id,
      authorName: row.author_name,
      content: row.content,
      isApproved: !!row.is_approved,
      createdAt: row.created_at,
      slug: row.slug,
      titleZh: row.title_zh,
      titleEn: row.title_en,
    }));

    res.json({
      success: true,
      data: items,
    });
  } catch (error) {
    console.error('Get comments error:', error);
    res.status(500).json({
      success: false,
      message: '获取评论列表失败',
    });
  }
});

/**
 * 评论管理：审核通过
 * POST /api/admin/comments/:id/approve
 */
router.post('/comments/:id/approve', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await query(
      `UPDATE blog_comments
       SET is_approved = TRUE, updated_at = NOW()
       WHERE id = $1`,
      [id]
    );

    res.json({
      success: true,
      message: '评论已通过审核',
    });
  } catch (error) {
    console.error('Approve comment error:', error);
    res.status(500).json({
      success: false,
      message: '审核评论失败',
    });
  }
});

/**
 * 评论管理：删除评论
 * DELETE /api/admin/comments/:id
 */
router.delete('/comments/:id', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { id } = req.params;

    await query('DELETE FROM blog_comments WHERE id = $1', [id]);

    res.json({
      success: true,
      message: '评论已删除',
    });
  } catch (error) {
    console.error('Delete comment error:', error);
    res.status(500).json({
      success: false,
      message: '删除评论失败',
    });
  }
});

/**
 * 保存系统配置
 * POST /api/admin/settings
 */
router.post('/settings', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { siteConfig, featureFlags, appearance } = req.body;
    
    // 实际应该保存到数据库或配置文件
    console.log('Saving settings:', { siteConfig, featureFlags, appearance });
    
    res.json({
      success: true,
      message: '配置保存成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '保存配置失败',
    });
  }
});

/**
 * 保存 AI 配置
 * POST /api/admin/ai-config
 */
router.post('/ai-config', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { provider, model, apiKey, temperature } = req.body;
    
    // 实际应该保存到环境变量或加密存储
    console.log('Saving AI config:', { provider, model, temperature });
    
    res.json({
      success: true,
      message: 'AI 配置保存成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '保存 AI 配置失败',
    });
  }
});

/**
 * 保存支付配置
 * POST /api/admin/payment-config
 */
router.post('/payment-config', requireAuth, requireAdmin, async (req, res) => {
  try {
    const { stripe, paypal, alipay, wechat } = req.body;
    
    // 实际应该保存到环境变量或加密存储
    console.log('Saving payment config');
    
    res.json({
      success: true,
      message: '支付配置保存成功',
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: '保存支付配置失败',
    });
  }
});

/**
 * 关键词研究统计
 * GET /api/admin/keyword-stats
 */
router.get('/keyword-stats', requireAuth, requireAdmin, async (req, res) => {
  try {
    const totalKeywords = await query('SELECT COUNT(*) as count FROM keywords');
    const highVolume = await query('SELECT COUNT(*) as count FROM keywords WHERE search_volume >= 1000');
    const byIntent = await query(`SELECT intent, COUNT(*) as count FROM keywords 
           WHERE intent IS NOT NULL 
           GROUP BY intent 
           ORDER BY count DESC`);
    const recentResearch = await query(`SELECT DATE(created_at) as date, COUNT(*) as count 
           FROM keyword_research_logs 
           WHERE created_at >= NOW() - INTERVAL '7 days'
           GROUP BY DATE(created_at) 
           ORDER BY date`);
    const apiUsage = await query(`SELECT provider, SUM(total_requests) as requests
           FROM keyword_api_configs
           WHERE is_active = true
           GROUP BY provider`);
    
    res.json({
      success: true,
      data: {
        totalKeywords: parseInt(totalKeywords.rows[0]?.count || 0),
        highVolume: parseInt(highVolume.rows[0]?.count || 0),
        byIntent: byIntent.rows,
        recentResearch: recentResearch.rows,
        apiUsage: apiUsage.rows,
      },
    });
  } catch (error) {
    console.error('Get keyword stats error:', error);
    res.status(500).json({
      success: false,
      message: '获取关键词统计失败',
    });
  }
});

export default router;
