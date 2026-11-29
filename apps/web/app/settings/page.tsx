import type { Metadata } from "next";

import { LanguagePicker } from "../../components/LanguagePicker";
import { SignOutButton } from "../../components/SignOutButton";
import { ThemePicker } from "../../components/ThemePicker";
import { getI18n } from "../../lib/i18n/server";
import { getTheme } from "../../lib/preferences";
import { requireViewer } from "../../lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("settings.title") };
}

export default async function SettingsPage() {
  const [viewer, { t, locale }, theme] = await Promise.all([
    requireViewer(),
    getI18n(),
    getTheme(),
  ]);
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">{t("settings.title")}</h1>
      <div className="flex flex-col gap-6">
        <ThemePicker initial={theme} />
        <LanguagePicker initial={locale} />
        <section aria-labelledby="account">
          <h2 id="account" className="mb-2 font-semibold">
            {t("settings.account")}
          </h2>
          <p className="mb-3">{t("settings.signedInAs", { email: viewer.email })}</p>
          <SignOutButton />
        </section>
      </div>
    </>
  );
}
