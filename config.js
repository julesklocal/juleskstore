// JULESK store settings. Edit this file for payments, shipping and analytics.
window.JULESK_CONFIG = {
  // PayPal client ID (developer.paypal.com > Apps & Credentials > Live).
  // "test" runs PayPal's sandbox so you can try checkout without real money.
  paypalClientId: "test",
  currency: "USD",
  // Shipping is included in the price. Set above 0 to charge a flat rate.
  shippingFlat: 0,
  // Only used when shippingFlat is above 0. Orders at or above this subtotal ship free. 0 turns it off.
  freeShippingOver: 0,
  // Google Analytics 4 measurement ID, like "G-ABC123XYZ". Leave blank to skip.
  gaId: "",
  contactEmail: "JulesKstoreco@gmail.com"
};
