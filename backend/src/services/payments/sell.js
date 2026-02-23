/**
 * Sell.app 支付接口
 * https://sell.app/
 */

import { query } from '../../database/db.js';
import crypto from 'crypto';

const SELL_API_URL = 'https://sell.app/api/v2';
const SELL_API_KEY = process.env.SELL_API_KEY || '';
const SELL_API_SECRET = process.env.SELL_API_SECRET || '';

/**
 * 创建 Sell 订单
 */
export async function createSellOrder(data) {
 try {
 const response = await fetch(`${SELL_API_URL}/invoices`, {
 method: 'POST',
 headers: {
 'Authorization': `Bearer ${SELL_API_KEY}`,
 'Content-Type': 'application/json',
 },
 body: JSON.stringify({
 product_id: data.productId,
 customer_email: data.customerEmail,
 customer_name: data.customerName,
 metadata: {
 plan_code: data.planCode,
 },
 }),
 });

 const result = await response.json();

 if (result.success) {
 return {
 success: true,
 data: {
 checkoutUrl: result.data.url,
 invoiceId: result.data.id,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'SELL_ERROR',
 message: result.error || '创建订单失败',
 },
 };
 } catch (error) {
 console.error('Create Sell order error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '创建订单失败',
 },
 };
 }
}

/**
 * 验证 Sell 支付回调
 */
export async function verifySellPayment(invoiceId) {
 try {
 const response = await fetch(`${SELL_API_URL}/invoices/${invoiceId}`, {
 headers: {
 'Authorization': `Bearer ${SELL_API_KEY}`,
 },
 });

 const result = await response.json();

 if (result.success) {
 const status = result.data.status;
 return {
 success: true,
 data: {
 status,
 paid: status === 'paid',
 amount: result.data.total,
 currency: result.data.currency,
 customerEmail: result.data.email,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'SELL_ERROR',
 message: result.error || '验证失败',
 },
 };
 } catch (error) {
 console.error('Verify Sell payment error:', error);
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
 * 处理 Sell Webhook
 */
export async function handleSellWebhook(payload, signature) {
 try {
 // 验证签名
 const hmac = crypto.createHmac('sha256', SELL_API_SECRET);
 hmac.update(JSON.stringify(payload));
 const calculatedSignature = hmac.digest('hex');

 if (calculatedSignature !== signature) {
 return {
 success: false,
 error: {
 code: 'INVALID_SIGNATURE',
 message: '签名验证失败',
 },
 };
 }

 // 处理事件
 const event = payload.event;
 
 if (event === 'invoice.paid') {
 // 支付成功，更新订单状态
 const invoiceId = payload.data.id;
 await query(
 `UPDATE orders 
 SET status = 'paid', 
 payment_method = 'sell',
 sell_invoice_id = $1,
 updated_at = NOW()
 WHERE sell_invoice_id = $1`,
 [invoiceId]
 );
 }

 return {
 success: true,
 message: 'Webhook processed',
 };
 } catch (error) {
 console.error('Handle Sell webhook error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '处理失败',
 },
 };
 }
}

/**
 * 获取产品信息
 */
export async function getSellProduct(productId) {
 try {
 const response = await fetch(`${SELL_API_URL}/products/${productId}`, {
 headers: {
 'Authorization': `Bearer ${SELL_API_KEY}`,
 },
 });

 const result = await response.json();

 if (result.success) {
 return {
 success: true,
 data: result.data,
 };
 }

 return {
 success: false,
 error: {
 code: 'SELL_ERROR',
 message: result.error || '获取产品信息失败',
 },
 };
 } catch (error) {
 console.error('Get Sell product error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '获取产品信息失败',
 },
 };
 }
}
