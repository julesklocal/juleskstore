// JULESK store settings. Edit this file for payments, shipping and analytics.
window.JULESK_CONFIG = {
  // PayPal client ID (developer.paypal.com > Apps & Credentials > Live).
  // "test" runs PayPal's sandbox so you can try checkout without real money.
  paypalClientId: "BAA0hi-kKYaXDMrj1A0mB2YOYslDwZUV7PIFROB6a33hj4F41-Nhm1NrbYXgZiLZJsh0AYnb78z2TOqK_Y",
  currency: "USD",
  // JULESK covers shipping up to this amount per order. Anything above is added at checkout.
  shippingCovered: 9.99,
  // Extra weight added for the box and packing, in lb.
  packagingLb: 0.2,
  // Google Analytics 4 measurement ID, like "G-ABC123XYZ". Leave blank to skip.
  gaId: "",
  contactEmail: "info@julesk.store"
};
