import { NextResponse } from "next/server";
import { z } from "zod";
import {
  getMerchantInfo,
  getRazorpayClient,
  getRazorpayPublicKeyId,
} from "@/lib/razorpay.server";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const CreateOrderSchema = z.object({
  amountInr: z.number().finite().positive().max(100000), // INR
  receipt: z.string().min(1).max(64).optional(),
});

export async function POST(req: Request) {
  try {
    const json = await req.json();
    const { amountInr, receipt } = CreateOrderSchema.parse(json);

    const amountPaise = Math.round(amountInr * 100);
    if (!Number.isSafeInteger(amountPaise) || amountPaise < 100) {
      return NextResponse.json(
        { error: "Invalid amount. Minimum is ₹1.00" },
        { status: 400 },
      );
    }

    const rzp = getRazorpayClient();
    const order = await rzp.orders.create({
      amount: amountPaise,
      currency: "INR",
      receipt: receipt ?? `rcpt_${Date.now()}`,
    });

    const keyId = getRazorpayPublicKeyId();
    if (!keyId) {
      return NextResponse.json(
        { error: "Missing Razorpay public key id" },
        { status: 500 },
      );
    }

    return NextResponse.json({
      orderId: order.id,
      amount: order.amount,
      currency: order.currency,
      keyId,
      merchant: getMerchantInfo(),
    });
  } catch (err) {
    const message =
      err instanceof Error ? err.message : "Failed to create order";
    return NextResponse.json({ error: message }, { status: 400 });
  }
}

