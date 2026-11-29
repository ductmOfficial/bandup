import type { Metadata } from "next";
import { redirect } from "next/navigation";

import { SignInForm } from "../../components/SignInForm";
import { LINK_MINUTES } from "../../lib/auth";
import { getI18n } from "../../lib/i18n/server";
import { getViewer } from "../../lib/session";

export async function generateMetadata(): Promise<Metadata> {
  const { t } = await getI18n();
  return { title: t("signIn.title") };
}

export default async function SignInPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  if (await getViewer()) redirect("/");
  const [{ t }, { error }] = await Promise.all([getI18n(), searchParams]);
  return (
    <div className="mx-auto max-w-md rounded-sen-lg border border-sen-border-subtle p-6">
      <h1 className="mb-2 text-2xl font-semibold">{t("signIn.title")}</h1>
      <p className="mb-6 text-sen-fg-muted">{t("signIn.intro")}</p>
      <SignInForm minutes={LINK_MINUTES} linkExpired={error !== undefined} />
    </div>
  );
}
