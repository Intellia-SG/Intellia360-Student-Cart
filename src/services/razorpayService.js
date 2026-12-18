/**
 * Razorpay Order Creation & Checkout Sandbox Hook
 * Uses VITE_RAZORPAY_ORDER_ENDPOINT when configured; otherwise executes
 * a realistic local sandbox simulation with configurable outcome for QA.
 */

export async function createRazorpayOrder({
  amount,
  currency,
  countryCode,
  paymentMethod,
  isTrialVerification,
  items,
  user,
  childrenProfiles,
}) {
  const endpoint = import.meta.env.VITE_RAZORPAY_ORDER_ENDPOINT;

  if (endpoint) {
    const response = await fetch(endpoint, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        amount,
        currency,
        countryCode,
        paymentMethod,
        isTrialVerification,
        items,
        userId: user?.id,
        childrenCount: childrenProfiles?.length || 1,
      }),
    });

    if (!response.ok) {
      throw new Error(`Order API failed with status ${response.status}`);
    }
    return response.json();
  }

  // Sandbox stub delay
  await new Promise((r) => setTimeout(r, 850));

  const randomHex = Math.random().toString(16).slice(2, 10).toUpperCase();
  return {
    mode: 'sandbox',
    orderId: `order_rzp_${randomHex}`,
    keyId: import.meta.env.VITE_RAZORPAY_KEY_ID || 'rzp_test_sandbox_intellia360',
    amount,
    currency,
    isTrialVerification,
    paymentMethod,
    createdAt: new Date().toISOString(),
  };
}

export async function confirmRazorpaySandboxPayment({
  order,
  simulateOutcome = 'success',
}) {
  await new Promise((r) => setTimeout(r, 950));

  if (simulateOutcome === 'failure') {
    const error = new Error(
      'Payment authorization was declined by the sandbox gateway. Please verify your UPI/Card or retry.'
    );
    error.code = 'GATEWAY_DECLINED';
    throw error;
  }

  const randomHex = Math.random().toString(16).slice(2, 10).toUpperCase();
  return {
    status: 'captured',
    orderId: order.orderId,
    paymentId: `pay_rzp_${randomHex}`,
    verifiedAt: new Date().toISOString(),
  };
}
