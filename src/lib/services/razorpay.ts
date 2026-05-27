/**
 * Razorpay Payment Service
 * Handles subscription checkout for Free/Pro/Elite plans.
 * In production, order creation would happen server-side via API route.
 */

export interface Plan {
  id: string;
  name: string;
  price: number;
  currency: string;
  period: 'monthly' | 'yearly';
  features: string[];
  maxAccounts: number;
  tradeLimit: number | null; // null = unlimited
  hasAI: boolean;
  hasBacktesting: boolean;
  hasLounge: boolean;
}

export const PLANS: Plan[] = [
  {
    id: 'plan_free',
    name: 'Free',
    price: 0,
    currency: 'INR',
    period: 'monthly',
    features: ['15 manual trades/month', 'Basic analytics', "Today's calendar", 'Single account'],
    maxAccounts: 1,
    tradeLimit: 15,
    hasAI: false,
    hasBacktesting: false,
    hasLounge: false,
  },
  {
    id: 'plan_pro',
    name: 'Pro',
    price: 2499,
    currency: 'INR',
    period: 'monthly',
    features: ['Unlimited trades', '3 MT4/MT5 accounts', 'AI-powered reports', 'Full analytics', 'Community chat', 'News & alerts'],
    maxAccounts: 3,
    tradeLimit: null,
    hasAI: true,
    hasBacktesting: false,
    hasLounge: true,
  },
  {
    id: 'plan_elite',
    name: 'Elite',
    price: 6499,
    currency: 'INR',
    period: 'monthly',
    features: ['Everything in Pro', 'Unlimited accounts', 'Backtesting engine', 'AI news analysis', 'Traders Lounge', 'VIP support'],
    maxAccounts: Infinity,
    tradeLimit: null,
    hasAI: true,
    hasBacktesting: true,
    hasLounge: true,
  },
];

/**
 * Load the Razorpay checkout script
 */
export function loadRazorpayScript(): Promise<boolean> {
  return new Promise((resolve) => {
    if (typeof window === 'undefined') {
      resolve(false);
      return;
    }

    // Check if already loaded
    if ((window as unknown as Record<string, unknown>).Razorpay) {
      resolve(true);
      return;
    }

    const script = document.createElement('script');
    script.src = 'https://checkout.razorpay.com/v1/checkout.js';
    script.onload = () => resolve(true);
    script.onerror = () => resolve(false);
    document.body.appendChild(script);
  });
}

/**
 * Simulate creating an order (in production, this calls your API)
 */
export async function createOrder(planId: string): Promise<{
  orderId: string;
  amount: number;
  currency: string;
}> {
  const plan = PLANS.find(p => p.id === planId);
  if (!plan) throw new Error('Plan not found');

  // In production: POST /api/payment/create-order
  // The server creates an order via Razorpay SDK and returns the order ID
  await new Promise(resolve => setTimeout(resolve, 500)); // Simulate API call

  return {
    orderId: `order_${Date.now()}_${Math.random().toString(36).slice(2, 8)}`,
    amount: plan.price * 100, // Razorpay uses paise
    currency: plan.currency,
  };
}

/**
 * Open Razorpay checkout modal
 */
export async function initiateCheckout(
  planId: string,
  userEmail: string,
  userName: string,
  onSuccess: (paymentId: string, orderId: string, signature: string) => void,
  onFailure: (error: string) => void
): Promise<void> {
  const loaded = await loadRazorpayScript();
  if (!loaded) {
    onFailure('Failed to load payment gateway. Please try again.');
    return;
  }

  const plan = PLANS.find(p => p.id === planId);
  if (!plan || plan.price === 0) {
    onFailure('Cannot checkout for free plan.');
    return;
  }

  try {
    const { orderId, amount, currency } = await createOrder(planId);

    const options = {
      key: process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID || 'rzp_test_demo',
      amount,
      currency,
      name: 'TradeFXBook',
      description: `${plan.name} Plan — Monthly Subscription`,
      order_id: orderId,
      prefill: {
        name: userName,
        email: userEmail,
      },
      theme: {
        color: '#3B82F6',
        backdrop_color: 'rgba(15, 23, 42, 0.8)',
      },
      handler: function (response: { razorpay_payment_id: string; razorpay_order_id: string; razorpay_signature: string }) {
        onSuccess(
          response.razorpay_payment_id,
          response.razorpay_order_id,
          response.razorpay_signature
        );
      },
      modal: {
        ondismiss: function () {
          onFailure('Payment cancelled by user.');
        },
      },
    };

    const RazorpayClass = (window as unknown as Record<string, unknown>).Razorpay as new (options: unknown) => { open: () => void };
    const rzp = new RazorpayClass(options);
    rzp.open();
  } catch (error) {
    onFailure(error instanceof Error ? error.message : 'Payment failed. Please try again.');
  }
}

/**
 * Verify payment signature (simulated — in production, this is server-side)
 */
export async function verifyPayment(
  paymentId: string,
  orderId: string,
  signature: string
): Promise<{ verified: boolean; subscriptionId?: string }> {
  // In production: POST /api/payment/verify
  // Server verifies HMAC SHA256 signature using Razorpay key secret
  await new Promise(resolve => setTimeout(resolve, 300));

  return {
    verified: true,
    subscriptionId: `sub_${Date.now()}`,
  };
}
