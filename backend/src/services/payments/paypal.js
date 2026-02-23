/**
 * PayPal 支付接口
 * https://www.paypal.com/
 */

import { query } from '../../database/db.js';

const PAYPAL_API_URL = process.env.PAYPAL_API_URL || 'https://api.paypal.com';
const PAYPAL_CLIENT_ID = process.env.PAYPAL_CLIENT_ID || '';
const PAYPAL_CLIENT_SECRET = process.env.PAYPAL_CLIENT_SECRET || '';

let accessToken = '';
let tokenExpiresAt = 0;

/**
 * 获取 PayPal Access Token
 */
async function getPayPalAccessToken() {
 if (accessToken && Date.now() < tokenExpiresAt) {
 return accessToken;
 }

 try {
 const response = await fetch(`${PAYPAL_API_URL}/v1/oauth2/token`, {
 method: 'POST',
 headers: {
 'Authorization': `Basic ${Buffer.from(`${PAYPAL_CLIENT_ID}:${PAYPAL_CLIENT_SECRET}`).toString('base64')}`,
 'Content-Type': 'application/x-www-form-urlencoded',
 },
 body: 'grant_type=client_credentials',
 });

 const result = await response.json();

 if (result.access_token) {
 accessToken = result.access_token;
 tokenExpiresAt = Date.now() + (result.expires_in * 1000) - 60000; // 提前 1 分钟过期
 return accessToken;
 }

 throw new Error('Failed to get access token');
 } catch (error) {
 console.error('Get PayPal access token error:', error);
 throw error;
 }
}

/**
 * 创建 PayPal 订单
 */
export async function createPayPalOrder(data) {
 try {
 const token = await getPayPalAccessToken();

 const response = await fetch(`${PAYPAL_API_URL}/v2/checkout/orders`, {
 method: 'POST',
 headers: {
 'Authorization': `Bearer ${token}`,
 'Content-Type': 'application/json',
 },
 body: JSON.stringify({
 intent: 'CAPTURE',
 purchase_units: [{
 amount: {
 value: data.amount.toFixed(2),
 currency_code: data.currency,
 },
 description: data.description,
 }],
 application_context: {
 return_url: data.returnUrl,
 cancel_url: data.cancelUrl,
 brand_name: 'EvalShare',
 landing_page: 'LOGIN',
 user_action: 'PAY_NOW',
 },
 }),
 });

 const result = await response.json();

 if (result.id) {
 const approveLink = result.links.find(
 (link) => link.rel === 'approve'
 );
 return {
 success: true,
 data: {
 orderId: result.id,
 approveUrl: approveLink?.href,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'PAYPAL_ERROR',
 message: result.message || '创建订单失败',
 },
 };
 } catch (error) {
 console.error('Create PayPal order error:', error);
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
 * 捕获 PayPal 支付
 */
export async function capturePayPalOrder(orderId) {
 try {
 const token = await getPayPalAccessToken();

 const response = await fetch(`${PAYPAL_API_URL}/v2/checkout/orders/${orderId}/capture`, {
 method: 'POST',
 headers: {
 'Authorization': `Bearer ${token}`,
 'Content-Type': 'application/json',
 },
 });

 const result = await response.json();

 if (result.status === 'COMPLETED') {
 return {
 success: true,
 data: {
 status: 'COMPLETED',
 amount: result.purchase_units[0]?.payments?.captures[0]?.amount?.value,
 currency: result.purchase_units[0]?.payments?.captures[0]?.amount?.currency_code,
 payerEmail: result.payer?.email_address,
 payerName: result.payer?.name?.given_name,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'PAYPAL_ERROR',
 message: '支付未完成',
 },
 };
 } catch (error) {
 console.error('Capture PayPal order error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '捕获支付失败',
 },
 };
 }
}

/**
 * 验证 PayPal 支付
 */
export async function verifyPayPalPayment(orderId) {
 try {
 const token = await getPayPalAccessToken();

 const response = await fetch(`${PAYPAL_API_URL}/v2/checkout/orders/${orderId}`, {
 headers: {
 'Authorization': `Bearer ${token}`,
 },
 });

 const result = await response.json();

 return {
 success: true,
 data: {
 status: result.status,
 paid: result.status === 'COMPLETED',
 amount: result.purchase_units[0]?.amount?.value,
 currency: result.purchase_units[0]?.amount?.currency_code,
 payerEmail: result.payer?.email_address,
 },
 };
 } catch (error) {
 console.error('Verify PayPal payment error:', error);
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
 * 处理 PayPal Webhook
 */


export async function handlePayPalWebhook(payload, webhookId) {
 try {
 const token = await getPayPalAccessToken();

 // 验证 Webhook
 const verificationResponse = await fetch(
 `${PAYPAL_API_URL}/v1/notifications/verify-webhook-signature`,
 {
 method: 'POST',
 headers: {
 Authorization: `Bearer ${token}`,
 'Content-Type': 'application/json',
 },
 body: JSON.stringify({
 auth_algo: payload.auth_algo,
 cert_url: payload.cert_url,
 transmission_id: payload.transmission_id,
 transmission_sig: payload.transmission_sig,
 transmission_time: payload.transmission_time,
 webhook_id: webhookId,
 event_type: payload.event_type,
 }),
 }
 );

 const verification = await verificationResponse.json();

 if (verification.verification_status !== 'SUCCESS') {
 return {
 success: false,
 error: {
 code: 'INVALID_SIGNATURE',
 message: '签名验证失败',
 },
 };
 }

 // 处理事件
 const eventType = payload.event_type;

 if (eventType === 'PAYMENT.CAPTURE.COMPLETED') {
 // 支付成功，更新订单状态
 const orderId = payload.resource.supplementary_data?.related_ids?.order_id;
 if (orderId) {
 await query(
 `UPDATE orders 
 SET status = 'paid', 
 payment_method = 'paypal',
 paypal_order_id = $1,
 updated_at = NOW()
 WHERE paypal_order_id = $1`,
 [orderId]
 );
 }
 }

 return {
 success: true,
 message: 'Webhook processed',
 };
 } catch (error) {
 console.error('Handle PayPal webhook error:', error);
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
 * 创建退款
 */
export async function createPayPalRefund(captureId, amount) {
 try {
 const token = await getPayPalAccessToken();

 const body = {};
 if (amount) {
 body.amount = {
 value: amount.toFixed(2),
 currency_code: 'USD',
 };
 }

 const response = await fetch(`${PAYPAL_API_URL}/v2/payments/captures/${captureId}/refund`, {
 method: 'POST',
 headers: {
 'Authorization': `Bearer ${token}`,
 'Content-Type': 'application/json',
 },
 body: JSON.stringify(body),
 });

 const result = await response.json();

 if (result.id) {
 return {
 success: true,
 data: {
 refundId: result.id,
 status: result.status,
 },
 };
 }

 return {
 success: false,
 error: {
 code: 'PAYPAL_ERROR',
 message: result.message || '退款失败',
 },
 };
 } catch (error) {
 console.error('Create PayPal refund error:', error);
 return {
 success: false,
 error: {
 code: 'INTERNAL_ERROR',
 message: '退款失败',
 },
 };
 }
}
