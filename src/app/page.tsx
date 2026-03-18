import Link from "next/link";

export default function Home() {
  return (
    <div className="min-h-screen bg-zinc-950 text-white">
      <div className="absolute inset-0 -z-10 bg-[radial-gradient(85%_55%_at_50%_0%,rgba(59,130,246,0.22)_0%,rgba(0,0,0,0)_60%),radial-gradient(55%_45%_at_0%_15%,rgba(168,85,247,0.16)_0%,rgba(0,0,0,0)_55%)]" />
      <div className="mx-auto flex min-h-screen w-full max-w-5xl items-center px-4 py-14 sm:px-6">
        <div className="w-full rounded-3xl border border-white/10 bg-white/[0.06] p-7 shadow-[0_0_0_1px_rgba(255,255,255,0.06),0_25px_80px_-40px_rgba(0,0,0,0.8)] backdrop-blur sm:p-12">
          <div className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-3 py-1 text-xs text-white/80">
            <span className="h-1.5 w-1.5 rounded-full bg-emerald-400" />
            Razorpay payments (Cards + UPI)
          </div>

          <h1 className="mt-5 text-3xl font-semibold tracking-tight sm:text-5xl">
            Production-ready payments in Next.js
          </h1>
          <p className="mt-4 max-w-2xl text-sm leading-6 text-white/70 sm:text-base">
            Server-side order creation and signature verification, with a clean
            checkout UI optimized for mobile.
          </p>

          <div className="mt-8 flex flex-col gap-3 sm:flex-row sm:items-center">
            <Link
              href="/checkout"
              className="inline-flex w-full items-center justify-center rounded-2xl bg-white px-6 py-3 text-sm font-semibold text-zinc-950 transition hover:bg-white/90 sm:w-auto"
            >
              Open Checkout
            </Link>
            <div className="text-xs text-white/60 sm:text-sm">
              Uses backend verification. No secrets on frontend.
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}
