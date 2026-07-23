import { createFileRoute, Link } from "@tanstack/react-router";

export const Route = createFileRoute("/checkout/cancel")({
  component: CheckoutCancel,
});

function CheckoutCancel() {
  return (
    <main className="flex min-h-[60vh] flex-col items-center justify-center px-6 text-center">
      <span className="text-6xl">💳</span>
      <h1 className="mt-6 text-3xl font-bold text-gray-900 dark:text-white">
        Payment cancelled
      </h1>
      <p className="mt-4 max-w-md text-lg text-gray-600 dark:text-gray-400">
        No worries — you can try again anytime. Your journal preview is still
        waiting for you.
      </p>
      <div className="mt-8 flex flex-wrap items-center justify-center gap-4">
        <Link
          to="/templates"
          className="rounded-full bg-indigo-600 px-6 py-2.5 font-semibold text-white transition-colors hover:bg-indigo-700"
        >
          Browse templates
        </Link>
        <Link
          to="/"
          className="rounded-full border-2 border-indigo-600 px-6 py-2.5 font-semibold text-indigo-600 transition-colors hover:bg-indigo-50 dark:border-indigo-400 dark:text-indigo-400 dark:hover:bg-indigo-950"
        >
          Back to home
        </Link>
      </div>
    </main>
  );
}
