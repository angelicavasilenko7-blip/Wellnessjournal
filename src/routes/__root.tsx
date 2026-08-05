import {
  HeadContent,
  Outlet,
  Scripts,
  createRootRoute,
  Link,
  useRouter,
} from "@tanstack/react-router";
import type { ReactNode } from "react";
import { useEffect } from "react";

import appCss from "~/styles/app.css?url";
import { trackPageview } from "~/lib/analytics";

const GA_MEASUREMENT_ID: string | undefined = import.meta.env.GA_MEASUREMENT_ID;

export const Route = createRootRoute({
  head: () => ({
    meta: [
      { charSet: "utf-8" },
      { name: "viewport", content: "width=device-width, initial-scale=1" },
      { title: "Wellness Journal Generator — Personalized journals, delivered as beautiful PDFs" },
      {
        name: "description",
        content:
          "AI-powered personalized wellness journal PDFs tailored to your needs. Choose from five templates, answer a short questionnaire, and receive your custom journal in minutes.",
      },
    ],
    links: [{ rel: "stylesheet", href: appCss }],
    // Google Analytics (gtag.js) — only injected when GA_MEASUREMENT_ID is set.
    // send_page_view: false because page views are tracked client-side on every
    // route change (including the first) via the RootComponent effect below.
    scripts: GA_MEASUREMENT_ID
      ? [
          {
            src: `https://www.googletagmanager.com/gtag/js?id=${GA_MEASUREMENT_ID}`,
            async: true,
          },
          {
            children: `window.dataLayer = window.dataLayer || [];
function gtag() { dataLayer.push(arguments); }
gtag('js', new Date());
gtag('config', '${GA_MEASUREMENT_ID}', { send_page_view: false });`,
          },
        ]
      : [],
  }),
  notFoundComponent: () => (
    <div className="flex min-h-dvh flex-col items-center justify-center gap-4 px-6 text-center">
      <h1 className="text-4xl font-bold">404</h1>
      <p className="text-gray-600 dark:text-gray-400">Page not found</p>
      <Link to="/" className="text-indigo-600 underline hover:text-indigo-700">
        Go home
      </Link>
    </div>
  ),
  component: RootComponent,
});

function RootComponent() {
  // Track pageviews on every route change. Client-only (effects never run
  // during SSR): fire once on mount for the initial page, then on every
  // navigation the router resolves. The helper dedupes the same-URL case.
  const router = useRouter();

  useEffect(() => {
    trackPageview();
    return router.subscribe("onResolved", () => {
      trackPageview();
    });
  }, [router]);

  return (
    <RootDocument>
      <Header />
      <Outlet />
      <Footer />
    </RootDocument>
  );
}

function Header() {
  return (
    <header className="sticky top-0 z-50 border-b border-gray-100 bg-white/80 backdrop-blur dark:border-gray-800 dark:bg-gray-950/80">
      <nav className="mx-auto flex max-w-6xl items-center justify-between px-6 py-4">
        <Link
          to="/"
          className="text-lg font-bold tracking-tight text-gray-900 dark:text-white"
        >
          🌿 Wellness Journal
        </Link>
        <div className="flex items-center gap-6 text-sm font-medium">
          <Link
            to="/templates"
            className="text-gray-600 transition-colors hover:text-gray-900 dark:text-gray-400 dark:hover:text-white"
          >
            Templates
          </Link>
          <Link
            to="/"
            className="rounded-full bg-indigo-600 px-4 py-2 text-white transition-colors hover:bg-indigo-700"
          >
            Get Started
          </Link>
        </div>
      </nav>
    </header>
  );
}

function Footer() {
  return (
    <footer className="border-t border-gray-100 py-8 text-center text-sm text-gray-400 dark:border-gray-800 dark:text-gray-600">
      <p>&copy; {new Date().getFullYear()} Wellness Journal Generator. All rights reserved.</p>
    </footer>
  );
}

function RootDocument({ children }: { children: ReactNode }) {
  return (
    <html lang="en">
      <head>
        <HeadContent />
      </head>
      <body className="min-h-dvh bg-white text-gray-900 antialiased dark:bg-gray-950 dark:text-gray-100">
        {children}
        <Scripts />
      </body>
    </html>
  );
}
