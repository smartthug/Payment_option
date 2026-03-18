"use client";

import { useMemo, useState } from "react";
import Link from "next/link";

declare global {
  interface Window {
    Razorpay?: any;
  }
}

type CreateOrderResponse = {
  orderId: string;
  amount: number;
  currency: "INR";
  keyId: string;
  merchant: { name: string; description: string };
};

async function loadRazorpayCheckout(): Promise<void> {
  if (typeof window === "undefined") return;
  if (window.Razorpay) return;

  await new Promise<void>((resolve, reject) => {
    const script = document.createElement("script");
    script.src = "https://checkout.razorpay.com/v1/checkout.js";
    script.async = true;
    script.onload = () => resolve();
    script.onerror = () => reject(new Error("Failed to load Razorpay SDK"));
    document.body.appendChild(script);
  });
}

export default function CheckoutPage() {
  const [amountInr, setAmountInr] = useState<number>(499);
  const [loading, setLoading] = useState(false);
  const [status, setStatus] = useState<
    | { kind: "idle" }
    | { kind: "success"; paymentId: string }
    | { kind: "error"; message: string }
  >({ kind: "idle" });

  const presets = [199, 499, 999, 1499] as const;

  const amountLabel = useMemo(() => {
    try {
      return new Intl.NumberFormat("en-IN", {
        style: "currency",
        currency: "INR",
        maximumFractionDigits: 2,
      }).format(amountInr);
    } catch {
      return `₹${amountInr}`;
    }
  }, [amountInr]);

  async function startPayment() {
    setStatus({ kind: "idle" });
    setLoading(true);

    try {
      await loadRazorpayCheckout();
      if (!window.Razorpay) throw new Error("Razorpay SDK not available");

      const orderRes = await fetch("/api/payments/create-order", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ amountInr }),
      });

      const orderJson = (await orderRes.json()) as
        | CreateOrderResponse
        | { error: string };

      if (!orderRes.ok) {
        throw new Error(
          "error" in orderJson ? orderJson.error : "Failed to create order",
        );
      }

      const order = orderJson as CreateOrderResponse;

      const options = {
        key: order.keyId,
        amount: order.amount, // paise
        currency: order.currency,
        name: order.merchant.name,
        description: order.merchant.description,
        order_id: order.orderId,
        method: {
          upi: true,
          card: true,
          netbanking: true,
          wallet: true,
        },
        handler: async (response: {
          razorpay_payment_id: string;
          razorpay_order_id: string;
          razorpay_signature: string;
        }) => {
          const verifyRes = await fetch("/api/payments/verify", {
            method: "POST",
            headers: { "Content-Type": "application/json" },
            body: JSON.stringify(response),
          });
          const verifyJson = (await verifyRes.json()) as
            | { verified: true }
            | { verified: false }
            | { error: string };

          if (!verifyRes.ok || ("verified" in verifyJson && !verifyJson.verified)) {
            throw new Error(
              "error" in verifyJson ? verifyJson.error : "Payment verification failed",
            );
          }

          setStatus({ kind: "success", paymentId: response.razorpay_payment_id });
        },
        modal: {
          ondismiss: () => {
            setStatus({ kind: "error", message: "Payment cancelled" });
          },
        },
        theme: { color: "#111827" },
      };

      const rzp = new window.Razorpay(options);
      rzp.on("payment.failed", (resp: any) => {
        const msg =
          resp?.error?.description ??
          resp?.error?.reason ??
          "Payment failed. Please try again.";
        setStatus({ kind: "error", message: msg });
      });

      rzp.open();
    } catch (e) {
      const message = e instanceof Error ? e.message : "Payment failed";
      setStatus({ kind: "error", message });
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(75%_50%_at_50%_0%,rgba(59,130,246,0.25)_0%,rgba(0,0,0,0)_60%),radial-gradient(60%_50%_at_0%_20%,rgba(168,85,247,0.18)_0%,rgba(0,0,0,0)_60%),radial-gradient(60%_50%_at_100%_20%,rgba(16,185,129,0.16)_0%,rgba(0,0,0,0)_60%)]" />

      <div className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 sm:py-14">
        <div className="mb-6 flex items-center justify-between">
          <Link
            href="/"
            className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 backdrop-blur transition hover:bg-white/10"
          >
            <span aria-hidden className="text-white/70">
              ←
            </span>
            Back
          </Link>
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1.5 text-xs text-white/80 backdrop-blur">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Test mode
          </div>
        </div>

        <div className="grid gap-6 lg:grid-cols-2 lg:items-start">
          <div className="space-y-4">
            <h1 className="text-3xl font-semibold tracking-tight sm:text-4xl">
              Secure checkout
            </h1>
            <p className="max-w-xl text-sm leading-6 text-white/70 sm:text-base">
              Pay with <span className="font-medium text-white">Cards</span> or{" "}
              <span className="font-medium text-white">UPI</span> via Razorpay.
              Your payment is verified server-side before showing success.
            </p>

            <div className="hidden lg:block">
              <div className="mt-8 rounded-2xl border border-white/10 bg-white/5 p-6 backdrop-blur">
                <div className="text-sm font-medium text-white">What happens next</div>
                <ul className="mt-3 space-y-2 text-sm text-white/70">
                  <li>1) We create an order on the server</li>
                  <li>2) Razorpay collects payment securely</li>
                  <li>3) We verify the signature on the backend</li>
                </ul>
              </div>
            </div>
          </div>

          <div className="rounded-3xl border border-white/10 bg-white/[0.06] p-5 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_25px_80px_-40px_rgba(0,0,0,0.8)] backdrop-blur sm:p-8">
            <div className="flex items-start justify-between gap-4">
              <div>
                <div className="text-xs font-medium uppercase tracking-wider text-white/60">
                  Amount
                </div>
                <div className="mt-1 text-2xl font-semibold tracking-tight">
                  {amountLabel}
                </div>
              </div>
              <div className="rounded-xl border border-white/10 bg-white/5 px-3 py-2 text-xs text-white/70">
                INR
              </div>
            </div>

            <div className="mt-6 grid gap-3 sm:grid-cols-[1fr_auto] sm:items-end">
              <label className="block">
                <span className="text-sm font-medium text-white/80">
                  Enter amount (₹)
                </span>
                <input
                  type="number"
                  min={1}
                  step={1}
                  inputMode="numeric"
                  value={Number.isFinite(amountInr) ? amountInr : 1}
                  onChange={(e) => setAmountInr(Number(e.target.value))}
                  className="mt-2 w-full rounded-2xl border border-white/10 bg-black/30 px-4 py-3 text-sm text-white outline-none ring-0 placeholder:text-white/30 focus:border-white/25 focus:bg-black/40"
                  placeholder="499"
                />
              </label>

              <button
                type="button"
                onClick={startPayment}
                disabled={loading}
                className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-4 py-3 text-sm font-semibold text-zinc-950 shadow-sm transition hover:bg-white/90 disabled:cursor-not-allowed disabled:opacity-60 sm:w-auto sm:px-6"
              >
                {loading ? "Starting..." : "Pay now"}
              </button>
            </div>

            <div className="mt-3 flex flex-wrap gap-2">
              {presets.map((p) => {
                const active = amountInr === p;
                return (
                  <button
                    key={p}
                    type="button"
                    onClick={() => setAmountInr(p)}
                    className={[
                      "rounded-full border px-3 py-1.5 text-xs backdrop-blur transition",
                      active
                        ? "border-white/25 bg-white/15 text-white"
                        : "border-white/10 bg-white/5 text-white/70 hover:bg-white/10 hover:text-white",
                    ].join(" ")}
                  >
                    ₹{p}
                  </button>
                );
              })}
            </div>

            <div className="mt-4 text-xs text-white/60">
              We never expose secret keys in the browser. Payment is verified on
              the backend.
            </div>

            {status.kind === "success" ? (
              <div className="mt-6 rounded-2xl border border-emerald-400/20 bg-emerald-400/10 p-4 text-sm text-emerald-50">
                <div className="font-medium">Payment verified</div>
                <div className="mt-1 text-xs text-emerald-100/80">
                  Payment ID: <span className="font-mono">{status.paymentId}</span>
                </div>
              </div>
            ) : null}

            {status.kind === "error" ? (
              <div className="mt-6 rounded-2xl border border-red-400/20 bg-red-400/10 p-4 text-sm text-red-50">
                <div className="font-medium">Payment not completed</div>
                <div className="mt-1 text-xs text-red-100/80">{status.message}</div>
              </div>
            ) : null}

            <div className="mt-6 grid grid-cols-2 gap-3 text-xs text-white/60 sm:grid-cols-4">
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center">
                UPI
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center">
                Cards
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center">
                Netbanking
              </div>
              <div className="rounded-2xl border border-white/10 bg-white/5 px-3 py-2 text-center">
                Wallets
              </div>
            </div>

            <div className="mt-4 text-[11px] leading-5 text-white/55">
              Tip: On mobile, Razorpay will show UPI apps/intent when available.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

