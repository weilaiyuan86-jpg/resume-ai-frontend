/**
 * Sellix.io 支付接口
 * https://sellix.io/
 */

import { query } from '../../database/db.js';
import crypto from 'crypto';

const SELLIX_API_URL = 'https://dev.sellix.io/v1';
const SELLIX_API_KEY = process.env.SELLIX_API_KEY || '';

/**
 * 创建 Sellix 订单
 */
export async function createSellixOrder(data) {
 try {
 const response = await fetch(`${SELLIX_API_URL}/invoices`, {
 method: 'POST',
 headers: {
 'Authorization': `Bearer ${SELLIX_API_KEY}`,
 'Content-Type': 'application/json',
 },
 body: JSON.stringify({
 title: data.title,
 price: data.price,
 currency: data.currency,
 customer_email: data.customerEmail,
 return_url: data.returnUrl,
 cancel_url: data.cancelUrl,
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
 checkoutUrl: result.data.checkout_url,
 invoiceId: result.data.unid,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'SELLIX_ERROR',
 message: result.error || '创建订单失败',
 },
 };
 } catch (error) {
 console.error('Create Sellix order error:', error);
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
 * 验证 Sellix 支付回调
 */
export async function verifySellixPayment(invoiceId) {
 try {
 const response = await fetch(`${SELLIX_API_URL}/invoices/${invoiceId}`, {
 headers: {
 'Authorization': `Bearer ${SELLIX_API_KEY}`,
 },
 });

 const result = await response.json();

 if (result.success) {
 const status = result.data.status;
 return {
 success: true,
 data: {
 status,
 paid: status === 'PAID',
 amount: result.data.amount,
 currency: result.data.currency,
 customerEmail: result.data.customer_email,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'SELLIX_ERROR',
 message: result.error || '验证失败',
 },
 };
 } catch (error) {
 console.error('Verify Sellix payment error:', error);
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
 * 处理 Sellix Webhook
 */
export async function handleSellixWebhook(payload, signature) {
 try {
 // 验证签名
 const hmac = crypto.createHmac('sha256', SELLIX_API_KEY);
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
 
 if (event === 'invoice:paid') {
 // 支付成功，更新订单状态
 const invoiceId = payload.data.unid;
 await query(
 `UPDATE orders 
 SET status = 'paid', 
 payment_method = 'sellix',
 sellix_invoice_id = $1,
 updated_at = NOW()
 WHERE sellix_invoice_id = $1`,
 [invoiceId]
 );
 }

 return {
 success: true,
 message: 'Webhook processed',
 };
 } catch (error) {
 console.error('Handle Sellix webhook error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '处理失败',
 },
 };
 }
}
