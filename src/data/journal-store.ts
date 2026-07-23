import type { JournalContent } from "~/types";

interface StoreEntry {
  journal: JournalContent;
  createdAt: number;
}

const TTL_MS = 30 * 60 * 1000; // 30 minutes

const store = new Map<string, StoreEntry>();

/** Generate a short random ID (nanoid-style). */
function generateId(): string {
  const chars = "abcdefghijklmnopqrstuvwxyz0123456789";
  let id = "";
  for (let i = 0; i < 8; i++) {
    id += chars[Math.floor(Math.random() * chars.length)];
  }
  return id;
}

/** Expire entries older than TTL. */
function expireOldEntries(): void {
  const now = Date.now();
  for (const [id, entry] of store) {
    if (now - entry.createdAt > TTL_MS) {
      store.delete(id);
    }
  }
}

/**
 * Store a journal and return its lookup ID.
 * Runs expiry cleanup on each call.
 */
export function storeJournal(journal: JournalContent): string {
  expireOldEntries();
  const id = generateId();
  store.set(id, { journal, createdAt: Date.now() });
  return id;
}

/**
 * Retrieve a stored journal by ID, or undefined if not found / expired.
 */
export function getJournal(id: string): JournalContent | undefined {
  expireOldEntries();
  const entry = store.get(id);
  if (!entry) return undefined;
  if (Date.now() - entry.createdAt > TTL_MS) {
    store.delete(id);
    return undefined;
  }
  return entry.journal;
}
