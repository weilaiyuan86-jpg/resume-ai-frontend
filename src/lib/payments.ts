const API_BASE_URL = import.meta.env.VITE_API_BASE_URL || '/api';

export interface CreateCheckoutParams {
  planId: string;
  locale: 'zh' | 'en';
  sourcePage?: string;
}

export async function createCheckoutSession(params: CreateCheckoutParams) {
  const token =
    typeof window !== 'undefined' ? localStorage.getItem('auth_token') || '' : '';

  const resp = await fetch(`${API_BASE_URL}/payments/checkout`, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    },
    body: JSON.stringify(params),
  });

  if (!resp.ok) {
    throw new Error('Failed to create checkout session');
  }

  const data = (await resp.json()) as { checkoutUrl?: string };
  if (!data.checkoutUrl) {
    throw new Error('Missing checkout URL');
  }

  if (typeof window !== 'undefined') {
    window.location.href = data.checkoutUrl;
  }
}
