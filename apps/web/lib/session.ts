import "server-only";

import { headers } from "next/headers";
import { redirect } from "next/navigation";
import { cache } from "react";

import { allowedEmails, isAllowed } from "./allowlist";
import { getAuth } from "./auth";

export interface Viewer {
  readonly userId: string;
  readonly email: string;
}

/**
 * The signed-in user, once per request. An address removed from the allowlist counts as
 * signed out even while its session cookie is still valid.
 */
export const getViewer = cache(async (): Promise<Viewer | undefined> => {
  const auth = getAuth();
  if (!auth) return undefined;
  const session = await auth.api.getSession({ headers: await headers() });
  if (!session || !isAllowed(session.user.email, allowedEmails())) return undefined;
  return { userId: session.user.id, email: session.user.email };
});

/** The signed-in user, or a redirect to the sign-in page. */
export async function requireViewer(): Promise<Viewer> {
  const viewer = await getViewer();
  if (!viewer) redirect("/sign-in");
  return viewer;
}
