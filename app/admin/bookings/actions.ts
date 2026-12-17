"use server";

import { auth } from "@/auth";
import { bookingEnabled } from "@/lib/features";
import { prisma } from "@/lib/prisma";
import { revalidatePath } from "next/cache";
import Stripe from "stripe";

export async function cancelBooking(
  id: string,
  refundPct: number // 0–100; ignored for channel bookings
): Promise<{ error?: string } | void> {
  const session = await auth();
  if (!session) return { error: "Unauthorized" };
  if (!bookingEnabled) return { error: "Online booking is switched off" };

  const booking = await prisma.booking.findUnique({ where: { id } });
  if (!booking) return { error: "Booking not found" };

  const isChannel = booking.stripePaymentIntentId.startsWith("beds24_");

  // Issue Stripe refund for direct bookings when refundPct > 0
  if (!isChannel && refundPct > 0 && process.env.STRIPE_SECRET_KEY) {
    try {
      const stripe = new Stripe(process.env.STRIPE_SECRET_KEY);
      const pi = await stripe.paymentIntents.retrieve(booking.stripePaymentIntentId);
      const chargeId = typeof pi.latest_charge === "string" ? pi.latest_charge : pi.latest_charge?.id;
      if (chargeId) {
        const refundAmount = Math.round((booking.totalAmount * refundPct) / 100);
        await stripe.refunds.create({ charge: chargeId, amount: refundAmount });
      }
    } catch (err) {
      const message = err instanceof Error ? err.message : String(err);
      return { error: `Refund failed: ${message}` };
    }
  }

  await prisma.booking.update({
    where: { id },
    data: { status: "cancelled" },
  });
  revalidatePath("/admin/bookings");
}
