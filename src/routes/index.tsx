import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { templates } from "~/data/templates";
import { createCheckout } from "~/server-fns/checkout";

export const Route = createFileRoute("/")({
  component: Home,
});

function Home() {
  const [checkoutLoading, setCheckoutLoading] = useState<
    "one-time" | "subscription" | null
  >(null);

  const handleCheckout = async (plan: "one-time" | "subscription") => {
    setCheckoutLoading(plan);
    try {
      const res = await createCheckout({ data: { plan } });
      if (res.success && res.url) {
        window.location.href = res.url;
      } else {
        console.error("Checkout failed:", res.error);
        setCheckoutLoading(null);
      }
    } catch (err) {
      console.error("Checkout error:", err);
      setCheckoutLoading(null);
    }
  };

  return (
    <main>
      {/* Hero */}
      <section className="relative overflow-hidden px-6 py-24 sm:py-32">
        <div className="mx-auto max-w-4xl text-center">
          <span className="inline-block rounded-full bg-indigo-100 px-4 py-1.5 text-sm font-medium text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
            AI-powered personalized journals
          </span>
          <h1 className="mt-6 text-4xl font-bold tracking-tight sm:text-6xl lg:text-7xl">
            Your wellness journey,
            <br />
            <span className="text-indigo-600 dark:text-indigo-400">
              perfectly journaled
            </span>
          </h1>
          <p className="mx-auto mt-6 max-w-2xl text-lg text-gray-600 dark:text-gray-400">
            Answer a few questions and receive a beautiful, personalized wellness
            journal PDF in minutes. Five specialized templates — no design skills
            or blank-page anxiety required.
          </p>
          <div className="mt-10 flex flex-wrap items-center justify-center gap-4">
            <button
              onClick={() => handleCheckout("one-time")}
              disabled={checkoutLoading !== null}
              className="rounded-full bg-indigo-600 px-8 py-3 text-lg font-semibold text-white shadow-lg transition-all hover:bg-indigo-700 hover:shadow-xl disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkoutLoading === "one-time"
                ? "Redirecting…"
                : "Get Started — $7"}
            </button>
            <button
              onClick={() => handleCheckout("subscription")}
              disabled={checkoutLoading !== null}
              className="rounded-full border-2 border-indigo-600 px-8 py-3 text-lg font-semibold text-indigo-600 transition-all hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-400 dark:hover:bg-indigo-950 disabled:cursor-not-allowed disabled:opacity-60"
            >
              {checkoutLoading === "subscription"
                ? "Redirecting…"
                : "Unlimited — $12/mo"}
            </button>
          </div>
        </div>
      </section>

      {/* Template Previews */}
      <section className="bg-gray-50 px-6 py-24 dark:bg-gray-900">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Five templates, tailored to you
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-gray-600 dark:text-gray-400">
            Choose the journal that fits your needs. Each template is crafted
            with specialized prompts and frameworks.
          </p>
          <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {templates.map((t) => (
              <Link
                key={t.id}
                to="/questionnaire"
                search={{ template: t.id }}
                className="group rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
              >
                <span className="text-3xl">{t.emoji}</span>
                <h3 className="mt-4 text-lg font-semibold text-gray-900 dark:text-white">
                  {t.name}
                </h3>
                <p className="mt-2 text-sm text-gray-600 dark:text-gray-400">
                  {t.description}
                </p>
                <span className="mt-4 inline-block text-sm font-medium text-indigo-600 group-hover:underline dark:text-indigo-400">
                  Choose template →
                </span>
              </Link>
            ))}
          </div>
        </div>
      </section>

      {/* Pricing */}
      <section className="px-6 py-24">
        <div className="mx-auto max-w-4xl text-center">
          <h2 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Simple, transparent pricing
          </h2>
          <p className="mt-4 text-gray-600 dark:text-gray-400">
            Start with a single journal or go unlimited. No hidden fees.
          </p>
          <div className="mt-12 grid gap-8 sm:grid-cols-2">
            {/* One-time */}
            <div className="rounded-2xl border-2 border-gray-200 p-8 text-left dark:border-gray-700">
              <h3 className="text-xl font-semibold">One-Time</h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                Perfect for trying it out
              </p>
              <p className="mt-4">
                <span className="text-5xl font-bold">$7</span>
                <span className="text-gray-500"> / journal</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li>✓ One personalized journal PDF</li>
                <li>✓ Choose any template</li>
                <li>✓ AI-powered custom content</li>
                <li>✓ Instant download</li>
              </ul>
              <button
                onClick={() => handleCheckout("one-time")}
                disabled={checkoutLoading !== null}
                className="mt-8 block w-full rounded-full bg-indigo-600 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkoutLoading === "one-time"
                  ? "Redirecting…"
                  : "Get Started"}
              </button>
            </div>

            {/* Subscription */}
            <div className="rounded-2xl border-2 border-indigo-600 p-8 text-left">
              <span className="inline-block rounded-full bg-indigo-100 px-3 py-1 text-xs font-semibold text-indigo-700 dark:bg-indigo-950 dark:text-indigo-300">
                Best Value
              </span>
              <h3 className="mt-3 text-xl font-semibold">Unlimited</h3>
              <p className="mt-2 text-gray-600 dark:text-gray-400">
                For ongoing wellness practice
              </p>
              <p className="mt-4">
                <span className="text-5xl font-bold">$12</span>
                <span className="text-gray-500"> / month</span>
              </p>
              <ul className="mt-6 space-y-3 text-sm text-gray-600 dark:text-gray-400">
                <li>✓ Unlimited journal PDFs</li>
                <li>✓ All five templates</li>
                <li>✓ New journals anytime</li>
                <li>✓ Cancel anytime</li>
              </ul>
              <button
                onClick={() => handleCheckout("subscription")}
                disabled={checkoutLoading !== null}
                className="mt-8 block w-full rounded-full bg-indigo-600 px-6 py-3 text-center font-semibold text-white transition-colors hover:bg-indigo-700 disabled:cursor-not-allowed disabled:opacity-60"
              >
                {checkoutLoading === "subscription"
                  ? "Redirecting…"
                  : "Subscribe Now"}
              </button>
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
