/**
 * Server-side payment verification store.
 * Maps Stripe session IDs to payment records for gating journal downloads.
 * No webhooks needed for MVP — we verify on the return redirect.
 */

interface PaymentRecord {
  sessionId: string;
  journalId: string;
  plan: "one-time" | "subscription";
  paid: boolean;
  createdAt: number;
}

const TTL_MS = 30 * 60 * 1000; // 30 minutes — matches journal TTL

const payments = new Map<string, PaymentRecord>();

function expireOldEntries(): void {
  const now = Date.now();
  for (const [sessionId, record] of payments) {
    if (now - record.createdAt > TTL_MS) {
      payments.delete(sessionId);
    }
  }
}

/**
 * Record a pending payment before redirecting to Stripe Checkout.
 */
export function registerPendingPayment(
  sessionId: string,
  journalId: string,
  plan: "one-time" | "subscription",
): void {
  expireOldEntries();
  payments.set(sessionId, {
    sessionId,
    journalId,
    plan,
    paid: false,
    createdAt: Date.now(),
  });
}

/**
 * Mark a payment as completed when the user returns from Stripe.
 */
export function markPaymentPaid(sessionId: string): boolean {
  expireOldEntries();
  const record = payments.get(sessionId);
  if (!record) return false;
  record.paid = true;
  return true;
}

/**
 * Check whether a given session has been paid.
 * Returns the journal ID if paid, or null if not found / not paid / expired.
 */
export function isPaymentPaid(sessionId: string): string | null {
  expireOldEntries();
  const record = payments.get(sessionId);
  if (!record) return null;
  if (Date.now() - record.createdAt > TTL_MS) {
    payments.delete(sessionId);
    return null;
  }
  return record.paid ? record.journalId : null;
}

/**
 * Check whether ANY payment exists for a given journal ID.
 */
export function hasPaymentForJournal(journalId: string): boolean {
  expireOldEntries();
  for (const [, record] of payments) {
    if (record.journalId === journalId && record.paid) return true;
  }
  return false;
}
