import { createFileRoute, Link } from "@tanstack/react-router";
import { templates } from "~/data/templates";
import { trackEvent } from "~/lib/analytics";

export const Route = createFileRoute("/templates")({
  component: TemplatesPage,
});

function TemplatesPage() {
  return (
    <main className="px-6 py-16 sm:py-24">
      <div className="mx-auto max-w-6xl">
        <div className="text-center">
          <h1 className="text-3xl font-bold tracking-tight sm:text-4xl">
            Choose your template
          </h1>
          <p className="mx-auto mt-4 max-w-2xl text-gray-600 dark:text-gray-400">
            Each template is designed for a specific wellness journey. Pick the one
            that resonates most — you can always try another later.
          </p>
        </div>

        <div className="mt-12 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
          {templates.map((t) => (
            <div
              key={t.id}
              className="flex flex-col rounded-2xl border border-gray-200 bg-white p-6 shadow-sm transition-all hover:shadow-md dark:border-gray-700 dark:bg-gray-800"
            >
              <span className="text-4xl">{t.emoji}</span>
              <h2 className="mt-4 text-xl font-semibold text-gray-900 dark:text-white">
                {t.name}
              </h2>
              <p className="mt-2 flex-1 text-sm text-gray-600 dark:text-gray-400">
                {t.description}
              </p>
              <Link
                to="/questionnaire"
                search={{ template: t.id }}
                onClick={() =>
                  trackEvent("select_template", {
                    template_id: t.id,
                    template_name: t.name,
                  })
                }
                className="mt-6 block rounded-full bg-indigo-600 px-6 py-2.5 text-center text-sm font-semibold text-white transition-colors hover:bg-indigo-700"
              >
                Choose
              </Link>
            </div>
          ))}
        </div>

        <div className="mt-12 text-center">
          <Link
            to="/"
            className="text-sm font-medium text-gray-500 hover:text-gray-700 dark:text-gray-400 dark:hover:text-gray-200"
          >
            ← Back to home
          </Link>
        </div>
      </div>
    </main>
  );
}
