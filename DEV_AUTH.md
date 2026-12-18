# Local Auth & Payment Sandbox Guide

- **Auth Sandbox:** `/login` and Checkout Step 1 accept any valid email address and a password of 6+ characters to create or resume a local parent/student session in `localStorage`.
- **Optional Prefill:** Set `VITE_TEST_USER_EMAIL` and `VITE_TEST_USER_PASSWORD` in your untracked `.env.local` if you want `/login` pre-populated during local development.
- **Guest-to-Login Merge:** Add items to your cart as a guest (`intellia360_cart_guest_v1`), then sign in via `/login` or Checkout Step 1; guest items automatically merge into `intellia360_cart_user_<id>_v1`.
- **Razorpay Sandbox:** By default `src/services/razorpayService.js` simulates order creation and lets you test both **Approval** and **Declined / Retry** flows. Set `VITE_RAZORPAY_ORDER_ENDPOINT` and `VITE_RAZORPAY_KEY_ID` in `.env.local` to connect a live Razorpay order backend.
