"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";

import { useI18n } from "../lib/i18n/client";
import type { MessageKey } from "../lib/i18n/messages";

const LINKS: readonly { href: string; label: MessageKey }[] = [
  { href: "/", label: "nav.today" },
  { href: "/settings", label: "nav.settings" },
];

/** Main navigation; the current page is marked for screen readers and by an underline. */
export function NavLinks() {
  const { t } = useI18n();
  const pathname = usePathname();
  return (
    <ul className="flex gap-1">
      {LINKS.map(({ href, label }) => {
        const current = href === "/" ? pathname === "/" : pathname.startsWith(href);
        return (
          <li key={href}>
            <Link
              href={href}
              aria-current={current ? "page" : undefined}
              className="flex min-h-11 items-center rounded-sen-md px-3 hover:bg-sen-surface-hover aria-[current=page]:font-semibold aria-[current=page]:underline aria-[current=page]:underline-offset-4"
            >
              {t(label)}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}
