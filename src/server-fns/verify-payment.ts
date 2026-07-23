import { createServerFn } from "@tanstack/react-start";
import Stripe from "stripe";
import { isPaymentPaid, markPaymentPaid } from "~/data/payment-store";

interface VerifyPaymentRequest {
  sessionId: string;
  journalId: string;
}

interface VerifyPaymentResponse {
  verified: boolean;
}

/**
 * Verify a Stripe payment on return redirect.
 * Checks our local store first, then falls back to Stripe API.
 */
export const verifyPayment = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as VerifyPaymentRequest)
  .handler(async ({ data }): Promise<VerifyPaymentResponse> => {
    const { sessionId, journalId } = data;

    if (!sessionId) {
      return { verified: false };
    }

    // Check local store first
    const paidJournalId = isPaymentPaid(sessionId);
    if (paidJournalId === journalId) {
      return { verified: true };
    }

    // Fall back to Stripe API verification
    const stripeKey = process.env.STRIPE_SECRET_KEY;
    if (!stripeKey) {
      return { verified: false };
    }

    try {
      const stripe = new Stripe(stripeKey);
      const session = await stripe.checkout.sessions.retrieve(sessionId);

      if (
        session.payment_status === "paid" ||
        session.payment_status === "no_payment_required" ||
        session.status === "complete"
      ) {
        // Mark as paid in our store for future lookups
        // First register if not present, then mark paid
        const { registerPendingPayment } = await import(
          "~/data/payment-store"
        );
        registerPendingPayment(sessionId, journalId, "one-time");
        markPaymentPaid(sessionId);
        return { verified: true };
      }

      return { verified: false };
    } catch (err) {
      console.error("Stripe verification error:", err);
      return { verified: false };
    }
  });
