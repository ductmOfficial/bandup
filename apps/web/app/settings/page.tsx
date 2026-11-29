import type { Metadata } from "next";

import { LanguagePicker } from "../../components/LanguagePicker";
import { ThemePicker } from "../../components/ThemePicker";
import { getI18n } from "../../lib/i18n/server";
import { getTheme } from "../../lib/preferences";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("settings.title") };
}

export default async function SettingsPage() {
  const [{ t, locale }, theme] = await Promise.all([getI18n(), getTheme()]);
  return (
    <>
      <h1 className="mb-6 text-2xl font-semibold">{t("settings.title")}</h1>
      <div className="flex flex-col gap-6">
        <ThemePicker initial={theme} />
        <LanguagePicker initial={locale} />
      </div>
    </>
  );
}
