import "server-only";

import { schema } from "@bandup/db";
import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { nextCookies } from "better-auth/next-js";
import { magicLink } from "better-auth/plugins/magic-link";

import { allowedEmails, isAllowed } from "./allowlist";
import { getAppDb } from "./db";
import { getI18n } from "./i18n/server";
import { sendMail } from "./mail";
import { signInMail } from "./sign-in-mail";
import { siteUrls } from "./site-url";

/** Sign-in links last ten minutes and work once. */
export const LINK_MINUTES = 10;

/** How long the signed session cookie stands in for the session query. */
export const SESSION_CACHE_SECONDS = 5 * 60;

function createAuth(db: NonNullable<ReturnType<typeof getAppDb>>) {
  return betterAuth({
    appName: "BandUp",
    // BETTER_AUTH_SECRET comes from the environment; the URL from BETTER_AUTH_URL or Vercel.
    ...siteUrls(),
    database: drizzleAdapter(db, {
      provider: "pg",
      schema: {
        user: schema.user,
        session: schema.session,
        account: schema.account,
        verification: schema.verification,
        rateLimit: schema.rateLimit,
      },
    }),
    // On in production (Better Auth's default); kept in the database so the limit holds
    // across serverless instances. The magic-link plugin allows 5 requests a minute.
    rateLimit: { storage: "database" },
    session: {
      expiresIn: 60 * 60 * 24 * 30,
      updateAge: 60 * 60 * 24,
      // A signed cookie holds the session for five minutes, so most requests skip the
      // session query. The allowlist is still checked on every request (lib/session.ts).
      cookieCache: { enabled: true, maxAge: SESSION_CACHE_SECONDS },
    },
    telemetry: { enabled: false },
    databaseHooks: {
      user: {
        create: {
          // A second guard behind the one in sendMagicLink: no account for an address
          // outside the allowlist. Returning false stops the creation.
          before: (user) => Promise.resolve(isAllowed(user.email, allowedEmails())),
        },
      },
    },
    plugins: [
      magicLink({
        expiresIn: LINK_MINUTES * 60,
        storeToken: "hashed",
        sendMagicLink: async ({ email, url }) => {
          // The answer is the same either way, so the form does not reveal who may sign in.
          if (!isAllowed(email, allowedEmails())) {
            // For the server log only, and without the address: the visitor sees "sent".
            console.info("[auth] No sign-in link sent: the address is not on the allowlist.");
            return;
          }
          const { locale } = await getI18n();
          await sendMail({ to: email, ...signInMail(url, locale, LINK_MINUTES) });
        },
      }),
      // Lets server actions set the session cookie.
      nextCookies(),
    ],
  });
}

const cache = globalThis as unknown as { bandupAuth?: ReturnType<typeof createAuth> };

/** Better Auth on the app database, or undefined when DATABASE_URL is not configured. */
export function getAuth(): ReturnType<typeof createAuth> | undefined {
  const db = getAppDb();
  if (!db) return undefined;
  cache.bandupAuth ??= createAuth(db);
  return cache.bandupAuth;
}
