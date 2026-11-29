import "server-only";

import { cookies } from "next/headers";

import { isTheme, type Theme, THEME_COOKIE } from "./theme";

/** The theme chosen in Settings; "system" follows the operating system. */
export async function getTheme(): Promise<Theme> {
  const value = (await cookies()).get(THEME_COOKIE)?.value;
  return isTheme(value) ? value : "system";
}
