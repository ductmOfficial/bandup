import "./globals.css";

import type { Metadata, Viewport } from "next";
import Link from "next/link";
import type { ReactNode } from "react";

import { NavLinks } from "../components/NavLinks";
import { I18nProvider } from "../lib/i18n/client";
import { getI18n } from "../lib/i18n/server";
import { getTheme } from "../lib/preferences";
import { getViewer } from "../lib/session";
import { themeAttribute } from "../lib/theme";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return {
    title: { default: "BandUp", template: "%s · BandUp" },
    description: t("app.description"),
  };
}

export const viewport: Viewport = {
  themeColor: [
    { media: "(prefers-color-scheme: light)", color: "#ffffff" },
    { media: "(prefers-color-scheme: dark)", color: "#18181b" },
  ],
};

export default async function RootLayout({ children }: { children: ReactNode }) {
  // The theme chosen in Settings is rendered on the server, so the page never flashes.
  const [theme, { t, locale }, viewer] = await Promise.all([getTheme(), getI18n(), getViewer()]);
  return (
    <html lang={locale} data-theme={themeAttribute(theme)}>
      <body className="min-h-dvh bg-sen-bg text-sen-fg antialiased">
        <I18nProvider locale={locale}>
          <a
            href="#main"
            className="sr-only focus:not-sr-only focus:fixed focus:top-2 focus:left-2 focus:z-50 focus:rounded-sen-md focus:bg-sen-fg focus:px-4 focus:py-2 focus:text-sen-bg"
          >
            {t("app.skipToContent")}
          </a>
          <header className="border-b border-sen-border-subtle">
            <div className="mx-auto flex max-w-5xl flex-wrap items-center justify-between gap-2 px-4 py-2">
              <Link href="/" className="text-lg font-bold">
                BandUp
              </Link>
              {/* Signed out (the sign-in page), there is nowhere to go: no navigation. */}
              {viewer && (
                <nav aria-label={t("app.mainNav")}>
                  <NavLinks />
                </nav>
              )}
            </div>
          </header>
          <main id="main" className="mx-auto max-w-5xl px-4 py-8">
            {children}
          </main>
        </I18nProvider>
      </body>
    </html>
  );
}
