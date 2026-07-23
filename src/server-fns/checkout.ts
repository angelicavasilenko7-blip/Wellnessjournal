import { createServerFn } from "@tanstack/react-start";
import Stripe from "stripe";
import type { CreateCheckoutRequest, CreateCheckoutResponse } from "~/types";
import { registerPendingPayment } from "~/data/payment-store";

function getStripe(): Stripe | null {
  const key = process.env.STRIPE_SECRET_KEY;
  if (!key) return null;
  return new Stripe(key);
}

function getBaseUrl(): string {
  // In production, use the request origin or fallback to the env variable
  if (typeof process !== "undefined" && process.env.BASE_URL) {
    return process.env.BASE_URL;
  }
  // Default for local development
  return "http://localhost:3000";
}

export const createCheckout = createServerFn({ method: "POST" })
  .validator((data: unknown) => data as CreateCheckoutRequest)
  .handler(async ({ data }): Promise<CreateCheckoutResponse> => {
    const stripe = getStripe();
    if (!stripe) {
      return {
        success: false,
        url: "",
        error: "Stripe is not configured. Please set STRIPE_SECRET_KEY.",
      };
    }

    const { plan, templateId, journalId } = data;

    // Determine success URL based on context
    let successUrl: string;
    const cancelUrl = `${getBaseUrl()}/checkout/cancel`;

    if (journalId) {
      // Journal page flow — redirect back to the journal with payment params
      successUrl = `${getBaseUrl()}/journal?id=${journalId}&payment=success&session_id={CHECKOUT_SESSION_ID}`;
    } else {
      // Landing page / templates flow
      successUrl = `${getBaseUrl()}/checkout/success`;
    }

    try {
      if (plan === "one-time") {
        const priceId = process.env.STRIPE_PRICE_ONETIME;
        if (!priceId) {
          return {
            success: false,
            url: "",
            error: "STRIPE_PRICE_ONETIME is not configured.",
          };
        }

        const session = await stripe.checkout.sessions.create({
          mode: "payment",
          line_items: [
            {
              price: priceId,
              quantity: 1,
            },
          ],
          success_url: successUrl,
          cancel_url: cancelUrl,
          ...(templateId ? { metadata: { templateId } } : {}),
        });

        // Register pending payment if we have a journalId
        if (journalId) {
          registerPendingPayment(session.id, journalId, plan);
        }

        return { success: true, url: session.url ?? "" };
      } else {
        // subscription
        const priceId = process.env.STRIPE_PRICE_SUBSCRIPTION;
        if (!priceId) {
          return {
            success: false,
            url: "",
            error: "STRIPE_PRICE_SUBSCRIPTION is not configured.",
          };
        }

        const session = await stripe.checkout.sessions.create({
          mode: "subscription",
          line_items: [
            {
              price: priceId,
              quantity: 1,
            },
          ],
          success_url: successUrl,
          cancel_url: cancelUrl,
          ...(templateId ? { metadata: { templateId } } : {}),
        });

        // Register pending payment if we have a journalId
        if (journalId) {
          registerPendingPayment(session.id, journalId, plan);
        }

        return { success: true, url: session.url ?? "" };
      }
    } catch (err) {
      console.error("Stripe checkout error:", err);
      const message =
        err instanceof Error ? err.message : "Failed to create checkout session";
      return { success: false, url: "", error: message };
    }
  });
