import Link from "next/link";

import { getI18n } from "../lib/i18n/server";

export default async function NotFound() {
  const { t } = await getI18n();
  return (
    <>
      <h1 className="mb-4 text-2xl font-semibold">{t("notFound.title")}</h1>
      <Link href="/" className="text-sen-accent-text underline">
        {t("notFound.back")}
      </Link>
    </>
  );
}
