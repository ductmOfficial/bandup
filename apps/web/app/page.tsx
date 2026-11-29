import { getI18n } from "../lib/i18n/server";
import { requireViewer } from "../lib/session";

export default async function TodayPage() {
  await requireViewer();
  const { t } = await getI18n();
  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">{t("today.title")}</h1>
      <p className="mb-6 max-w-prose">{t("today.intro")}</p>
      <p className="max-w-prose text-sm text-sen-fg-muted">{t("today.disclaimer")}</p>
    </>
  );
}
