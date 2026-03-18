import Razorpay from "razorpay";

function requireEnv(name: string): string {
  const v = process.env[name];
  if (!v) throw new Error(`Missing environment variable: ${name}`);
  return v;
}

export function getRazorpayClient() {
  const key_id = requireEnv("RAZORPAY_KEY_ID");
  const key_secret = requireEnv("RAZORPAY_KEY_SECRET");

  return new Razorpay({ key_id, key_secret });
}

export function getRazorpayPublicKeyId() {
  // Prefer an explicitly public env var, but fall back to server key id.
  return process.env.NEXT_PUBLIC_RAZORPAY_KEY_ID ?? process.env.RAZORPAY_KEY_ID;
}

export function getMerchantInfo() {
  return {
    name: process.env.NEXT_PUBLIC_MERCHANT_NAME ?? "Demo Store",
    description:
      process.env.NEXT_PUBLIC_MERCHANT_DESCRIPTION ??
      "Secure payments via Razorpay",
  };
}
