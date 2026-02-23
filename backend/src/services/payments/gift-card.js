/**
 * 礼品卡支付接口
 * Gift Card Payment
 */

import { query } from '../../database/db.js';

/**
 * 验证礼品卡
 */
export async function verifyGiftCard(code) {
 try {
 const result = await query(
 `SELECT * FROM gift_cards 
 WHERE code = $1 
 AND is_active = true 
 AND (used_by IS NULL OR used_by = '') 
 AND (expires_at IS NULL OR expires_at > NOW())`,
 [code]
 );

 if (result.rows.length > 0) {
 const giftCard = result.rows[0];
 return {
 success: true,
 data: {
 valid: true,
 amount: giftCard.amount,
 currency: giftCard.currency,
 expiresAt: giftCard.expires_at,
 },
 };
 }

 return {
 success: true,
 data: {
 valid: false,
 message: '礼品卡无效或已使用',
 },
 };
 } catch (error) {
 console.error('Verify gift card error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '验证失败',
 },
 };
 }
}

/**
 * 使用礼品卡
 */
export async function useGiftCard(code, userId, orderId) {
 await query('BEGIN');
 
 try {
 // 验证礼品卡
 const cardResult = await verifyGiftCard(code);
 
 if (!cardResult.success || !cardResult.data || !cardResult.data.valid) {
 await query('ROLLBACK');
 return cardResult;
 }

 // 获取订单金额
 const orderResult = await query(
 'SELECT amount, currency FROM orders WHERE id = $1',
 [orderId]
 );

 if (orderResult.rows.length === 0) {
 await query('ROLLBACK');
 return {
 success: false,
 error: {
 code: 'ORDER_NOT_FOUND',
 message: '订单不存在',
 },
 };
 }

 const order = orderResult.rows[0];
 const cardData = cardResult.data;

 // 检查礼品卡金额是否足够
 if (cardData.amount < order.amount) {
 await query('ROLLBACK');
 return {
 success: false,
 error: {
 code: 'INSUFFICIENT_AMOUNT',
 message: `礼品卡余额不足，需要 ${order.amount} ${order.currency}，礼品卡余额 ${cardData.amount} ${order.currency}`,
 },
 };
 }

 // 更新礼品卡状态
 await query(
 `UPDATE gift_cards 
 SET used_by = $1, 
 used_at = NOW(), 
 order_id = $2
 WHERE code = $3`,
 [userId, orderId, code]
 );

 // 更新订单状态
 await query(
 `UPDATE orders 
 SET status = 'paid', 
 payment_method = 'gift_card',
 gift_card_code = $1,
 updated_at = NOW()
 WHERE id = $2`,
 [code, orderId]
 );

 await query('COMMIT');

 return {
 success: true,
 data: {
 message: '礼品卡支付成功',
 remainingAmount: cardData.amount - order.amount,
 },
 };
 } catch (error) {
 await query('ROLLBACK');
 console.error('Use gift card error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '使用失败',
 },
 };
 }
}

/**
 * 创建礼品卡
 */
export async function createGiftCard(data) {
 try {
 // 生成礼品卡代码
 const code = data.code || `GIFT-${Math.random().toString(36).substring(2, 10).toUpperCase()}-${Date.now().toString(36).toUpperCase()}`;

 const result = await query(
 `INSERT INTO gift_cards (code, amount, currency, expires_at, is_active)
 VALUES ($1, $2, $3, $4, true)
 RETURNING *`,
 [code, data.amount, data.currency, data.expiresAt || null]
 );

 return {
 success: true,
 data: result.rows[0],
 };
 } catch (error) {
 console.error('Create gift card error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '创建失败',
 },
 };
 }
}

/**
 * 批量创建礼品卡
 */
export async function createGiftCards(count, data) {
 try {
 const cards = [];
 
 for (let i = 0; i < count; i++) {
 const result = await createGiftCard({
 ...data,
 code: `GIFT-${Math.random().toString(36).substring(2, 8).toUpperCase()}-${Date.now().toString(36).toUpperCase()}-${i}`,
 });
 
 if (result.success) {
 cards.push(result.data);
 }
 }

 return {
 success: true,
 data: cards,
 };
 } catch (error) {
 console.error('Create gift cards error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '批量创建失败',
 },
 };
 }
}

/**
 * 获取礼品卡信息
 */
export async function getGiftCardInfo(code) {
 try {
 const result = await query(
 `SELECT * FROM gift_cards WHERE code = $1`,
 [code]
 );

 if (result.rows.length > 0) {
 const card = result.rows[0];
 return {
 success: true,
 data: {
 code: card.code,
 amount: card.amount,
 currency: card.currency,
 isActive: card.is_active,
 usedBy: card.used_by,
 usedAt: card.used_at,
 expiresAt: card.expires_at,
 createdAt: card.created_at,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'NOT_FOUND',
 message: '礼品卡不存在',
 },
 };
 } catch (error) {
 console.error('Get gift card info error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '查询失败',
 },
 };
 }
}
