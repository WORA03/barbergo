export function getAppUrl() {
  return process.env.APP_URL ?? "http://localhost:3000";
}

export function getGoogleMapsApiKey() {
  return process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY || "";
}

export function isGoogleMapsConfigured() {
  return Boolean(getGoogleMapsApiKey());
}

export function isStripeConfigured() {
  return Boolean(process.env.STRIPE_SECRET_KEY && process.env.NEXT_PUBLIC_STRIPE_PUBLISHABLE_KEY);
}

export function getStripeCurrency() {
  return (process.env.STRIPE_CURRENCY || "usd").toLowerCase();
}
