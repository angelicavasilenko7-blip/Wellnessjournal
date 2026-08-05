import { createFileRoute, Link } from "@tanstack/react-router";
import { useState } from "react";
import { templates } from "~/data/templates";
import { createCheckout } from "~/server-fns/checkout";
import { trackEvent } from "~/lib/analytics";

export const Route = createFileRoute("/")({
  component: Home,
});

const STATS = [
  { value: "500+", label: "Journals Created" },
  { value: "5", label: "Expert-Designed Templates" },
  { value: "AI-Powered", label: "Personalization" },
  { value: "Instant", label: "PDF Delivery" },
];

const TESTIMONIALS = [
  {
    quote:
      "This journal helped me process my burnout in a way I never expected. The prompts finally gave words to what I'd been feeling for months.",
    name: "Sarah Mitchell",
    title: "Registered Nurse",
    initials: "SM",
  },
  {
    quote:
      "After twelve-hour shifts, I struggled to switch off. The healthcare journal gives me a structured way to decompress before I go home.",
    name: "James Rodriguez",
    title: "EMT, 6 years on the job",
    initials: "JR",
  },
  {
    quote:
      "I've tried a dozen journaling apps and never stuck with any. This felt personal from the first page — like it was written just for me.",
    name: "David Kim",
    title: "Software Engineer",
    initials: "DK",
  },
];

function Home() {
  const [checkoutLoading, setCheckoutLoading] = useState<
    "one-time" | "subscription" | null
  >(null);

  const handleCheckout = async (plan: "one-time" | "subscription") => {
    trackEvent("begin_checkout", { plan, source: "landing" });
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

  const handleTemplateSelect = (templateId: string, templateName: string) => {
    trackEvent("select_template", { template_id: templateId, template_name: templateName });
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
                onClick={() => handleTemplateSelect(t.id, t.name)}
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

      {/* Social Proof */}
      <section className="bg-gray-100 px-6 py-24 dark:bg-gray-800">
        <div className="mx-auto max-w-6xl">
          <h2 className="text-center text-3xl font-bold tracking-tight sm:text-4xl">
            Trusted by wellness seekers
          </h2>
          <p className="mx-auto mt-4 max-w-2xl text-center text-gray-600 dark:text-gray-400">
            A structured practice that fits into real life — from hospital
            shifts to busy mornings.
          </p>

          {/* Stats bar */}
          <div className="mt-12 grid gap-6 text-center sm:grid-cols-2 lg:grid-cols-4">
            {STATS.map((stat) => (
              <div
                key={stat.label}
                className="rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900"
              >
                <p className="text-3xl font-bold text-indigo-600 dark:text-indigo-400">
                  {stat.value}
                </p>
                <p className="mt-2 text-sm font-medium text-gray-600 dark:text-gray-400">
                  {stat.label}
                </p>
              </div>
            ))}
          </div>

          {/* Testimonials */}
          <div className="mt-16">
            <div className="grid gap-6 md:grid-cols-3">
              {TESTIMONIALS.map((t) => (
                <figure
                  key={t.name}
                  className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm dark:border-gray-700 dark:bg-gray-900"
                >
                  <span className="inline-flex w-fit items-center rounded-full bg-amber-100 px-3 py-1 text-xs font-semibold text-amber-800 dark:bg-amber-900/50 dark:text-amber-300">
                    Coming soon — real testimonials
                  </span>
                  <blockquote className="mt-4 flex-1 text-gray-700 dark:text-gray-300">
                    &ldquo;{t.quote}&rdquo;
                  </blockquote>
                  <figcaption className="mt-6 flex items-center gap-3">
                    <span
                      aria-hidden
                      className="flex h-11 w-11 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-600 dark:bg-indigo-900 dark:text-indigo-300"
                    >
                      {t.initials}
                    </span>
                    <span>
                      <span className="block text-sm font-semibold text-gray-900 dark:text-white">
                        {t.name}
                      </span>
                      <span className="block text-xs text-gray-500 dark:text-gray-400">
                        {t.title}
                      </span>
                    </span>
                  </figcaption>
                </figure>
              ))}
            </div>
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
