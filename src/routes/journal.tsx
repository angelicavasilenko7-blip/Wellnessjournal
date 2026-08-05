import { createFileRoute, Link } from "@tanstack/react-router";
import { useEffect, useState } from "react";
import { getJournalById } from "~/server-fns/get-journal";
import { downloadPdf } from "~/server-fns/download-pdf";
import { createCheckout } from "~/server-fns/checkout";
import { verifyPayment } from "~/server-fns/verify-payment";
import { trackEvent } from "~/lib/analytics";
import type { JournalContent } from "~/types";

interface JournalSearch {
  id: string;
  payment?: string;
  session_id?: string;
}

export const Route = createFileRoute("/journal")({
  validateSearch: (search: Record<string, unknown>): JournalSearch => {
    return {
      id: typeof search.id === "string" ? search.id : "",
      payment: typeof search.payment === "string" ? search.payment : undefined,
      session_id:
        typeof search.session_id === "string" ? search.session_id : undefined,
    };
  },
  loaderDeps: ({ search }) => ({ id: search.id }),
  loader: async ({ deps }) => {
    if (!deps.id) return null;
    const { getJournal } = await import("~/data/journal-store");
    return getJournal(deps.id) ?? null;
  },
  component: JournalPage,
});

function JournalPage() {
  const { id, payment, session_id } = Route.useSearch();
  const serverJournal = Route.useLoaderData();
  const [journal, setJournal] = useState<JournalContent | null>(serverJournal);
  const [loading, setLoading] = useState(!serverJournal && !!id);
  const [downloading, setDownloading] = useState(false);
  const [paid, setPaid] = useState(false);
  const [checkingPayment, setCheckingPayment] = useState(false);
  const [paymentError, setPaymentError] = useState<string | null>(null);

  // If the loader didn't have the journal (e.g. dev mode process boundary),
  // fall back to fetching via server function.
  useEffect(() => {
    if (serverJournal || !id) return;
    let cancelled = false;
    setLoading(true);
    getJournalById({ data: { journalId: id } })
      .then((res) => {
        if (!cancelled) {
          setJournal(res.journal);
          setLoading(false);
        }
      })
      .catch(() => {
        if (!cancelled) setLoading(false);
      });
    return () => {
      cancelled = true;
    };
  }, [id, serverJournal]);

  // On mount, check if returning from Stripe with payment=success
  useEffect(() => {
    if (payment === "success" && session_id && id) {
      setCheckingPayment(true);
      verifyPayment({ data: { sessionId: session_id, journalId: id } })
        .then((res) => {
          setPaid(res.verified);
          if (!res.verified) {
            setPaymentError("Payment verification failed. Please try again.");
          }
          setCheckingPayment(false);
        })
        .catch(() => {
          setPaymentError("Could not verify payment. Please try again.");
          setCheckingPayment(false);
        });

      // Clean up URL params without reloading
      const url = new URL(window.location.href);
      url.searchParams.delete("payment");
      url.searchParams.delete("session_id");
      window.history.replaceState({}, "", url.toString());
    }
  }, [payment, session_id, id]);

  const handleDownload = async () => {
    trackEvent("download_click", { journal_id: id, paid });
    if (!paid) {
      // Trigger checkout flow — redirect to Stripe
      trackEvent("begin_checkout", { plan: "one-time", source: "journal_download" });
      setCheckingPayment(true);
      try {
        const res = await createCheckout({
          data: { plan: "one-time", journalId: id },
        });
        if (res.success && res.url) {
          window.location.href = res.url;
        } else {
          setPaymentError(res.error ?? "Failed to start checkout. Please try again.");
          setCheckingPayment(false);
        }
      } catch {
        setPaymentError("Failed to start checkout. Please try again.");
        setCheckingPayment(false);
      }
      return;
    }

    // Paid — proceed with download
    setDownloading(true);
    try {
      const res = await downloadPdf({ data: { journalId: id } });
      if (!res.success || !res.pdfBase64) {
        throw new Error(res.error ?? "Download failed");
      }

      // Convert base64 to blob and trigger download
      const byteChars = atob(res.pdfBase64);
      const byteNums = new Array(byteChars.length);
      for (let i = 0; i < byteChars.length; i++) {
        byteNums[i] = byteChars.charCodeAt(i);
      }
      const byteArr = new Uint8Array(byteNums);
      const blob = new Blob([byteArr], { type: "application/pdf" });
      const url = URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download =
        res.filename ??
        `${journal!.title.replace(/\s+/g, "-").toLowerCase()}.pdf`;
      document.body.appendChild(a);
      a.click();
      document.body.removeChild(a);
      URL.revokeObjectURL(url);
    } catch (err) {
      console.error("PDF download failed:", err);
    } finally {
      setDownloading(false);
    }
  };

  // Loading state
  if (loading) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <div className="h-10 w-10 animate-spin rounded-full border-4 border-indigo-200 border-t-indigo-600" />
        <p className="mt-6 text-gray-600 dark:text-gray-400">
          Loading your journal…
        </p>
      </main>
    );
  }

  // If no valid journal, show an error state
  if (!journal || !id) {
    return (
      <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
        <span className="text-5xl">📭</span>
        <h1 className="mt-6 text-3xl font-bold">Journal not found</h1>
        <p className="mt-4 max-w-md text-gray-600 dark:text-gray-400">
          This journal link has expired or is invalid. Journals are kept for 30
          minutes after creation.
        </p>
        <Link
          to="/templates"
          className="mt-8 rounded-full bg-indigo-600 px-6 py-2.5 font-medium text-white transition-colors hover:bg-indigo-700"
        >
          Create a new journal
        </Link>
      </main>
    );
  }

  const isPaymentAction = checkingPayment || downloading;

  return (
    <>
      {/* Print-only styles */}
      <style>{`
        @media print {
          @page {
            margin: 0;
            size: letter;
          }
          body * {
            visibility: hidden;
          }
          .journal-preview,
          .journal-preview * {
            visibility: visible;
          }
          .journal-preview {
            position: absolute;
            left: 0;
            top: 0;
            width: 100%;
          }
          .no-print {
            display: none !important;
          }
          .cover-page {
            page-break-after: always;
          }
          .section-block {
            page-break-inside: avoid;
          }
        }
      `}</style>

      <main className="mx-auto max-w-3xl px-6 py-12 sm:py-20">
        {/* Toolbar — hidden when printing */}
        <div className="no-print mb-10 flex flex-wrap items-center justify-between gap-4">
          <Link
            to="/templates"
            className="text-sm font-medium text-gray-500 transition-colors hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-300"
          >
            ← Create Another
          </Link>

          <div className="flex items-center gap-3">
            {paymentError && !checkingPayment && (
              <p className="text-sm text-red-600 dark:text-red-400">
                {paymentError}
              </p>
            )}
            <button
              onClick={handleDownload}
              disabled={isPaymentAction}
              className="rounded-full bg-indigo-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkingPayment
                ? "Redirecting to checkout…"
                : downloading
                  ? "Generating PDF…"
                  : paid
                    ? "Download PDF"
                    : "Pay $7 — Download PDF"}
            </button>
          </div>
        </div>

        {/* Journal preview */}
        <article className="journal-preview animate-fade-in font-serif">
          {/* Cover */}
          <div className="cover-page mb-16 border-b border-gray-200 pb-16 text-center dark:border-gray-800">
            <p className="mb-3 text-sm font-medium uppercase tracking-widest text-indigo-600">
              Wellness Journal
            </p>
            <h1 className="text-4xl font-bold leading-tight text-gray-900 dark:text-white sm:text-5xl">
              {journal.title}
            </h1>
            <p className="mt-4 text-xl text-gray-500 dark:text-gray-400">
              {journal.subtitle}
            </p>
            <p className="mt-8 text-sm text-gray-400 dark:text-gray-500">
              {new Date().toLocaleDateString("en-US", {
                year: "numeric",
                month: "long",
                day: "numeric",
              })}
            </p>
          </div>

          {/* Sections */}
          <div className="space-y-14">
            {journal.sections.map((section, i) => (
              <section key={i} className="section-block">
                <h2 className="mb-4 text-2xl font-bold text-indigo-700 dark:text-indigo-400">
                  {section.heading}
                </h2>
                <p className="mb-6 leading-relaxed text-gray-700 dark:text-gray-300">
                  {section.content}
                </p>

                {section.prompts.length > 0 && (
                  <ul className="space-y-4 rounded-xl border border-indigo-100 bg-indigo-50/50 p-6 dark:border-indigo-900 dark:bg-indigo-950/30">
                    {section.prompts.map((prompt, j) => (
                      <li
                        key={j}
                        className="flex items-start gap-3 text-gray-700 dark:text-gray-300"
                      >
                        <span className="mt-0.5 flex h-6 w-6 flex-shrink-0 items-center justify-center rounded-full bg-indigo-100 text-xs font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-400">
                          {j + 1}
                        </span>
                        <span className="leading-relaxed">{prompt}</span>
                      </li>
                    ))}
                  </ul>
                )}
              </section>
            ))}
          </div>
        </article>
      </main>
    </>
  );
}
