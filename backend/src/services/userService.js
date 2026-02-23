/**
 * 用户服务
 */
import { query } from '../database/db.js';
import { entitlementService } from './entitlementService.js';

class UserService {
  /**
   * 获取用户详情
   */
  async getUserById(userId) {
    const result = await query(
      `SELECT u.id, u.email, u.name, u.avatar, u.plan, u.created_at,
              ue.plan_type, ue.plan_expires_at, ue.entitlements
       FROM users u
       LEFT JOIN user_entitlements ue ON u.id = ue.user_id
       WHERE u.id = $1`,
      [userId]
    );
    
    if (result.rows.length === 0) return null;
    
    const user = result.rows[0];
    return {
      id: user.id,
      email: user.email,
      name: user.name,
      avatar: user.avatar,
      plan: user.plan_type || user.plan || 'free',
      planExpiresAt: user.plan_expires_at,
      entitlements: user.entitlements,
      createdAt: user.created_at,
    };
  }

  /**
   * 更新用户会员等级
   */
  async updateUserPlan(userId, planType, expiresAt = null) {
    // 更新users表的plan字段（向后兼容）
    await query(
      'UPDATE users SET plan = $1 WHERE id = $2',
      [planType, userId]
    );
    
    // 更新权益系统
    await entitlementService.upgradeUserPlan(userId, planType, expiresAt);
    
    return this.getUserById(userId);
  }

  /**
   * 获取用户完整信息（包含权益）
   */
  async getUserWithEntitlements(userId) {
    const user = await this.getUserById(userId);
    if (!user) return null;
    
    const entitlements = await entitlementService.getUserEntitlements(userId);
    
    return {
      ...user,
      entitlements,
    };
  }
}

export const userService = new UserService();
export default userService;
