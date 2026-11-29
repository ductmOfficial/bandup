"use client";

import { useState, useTransition } from "react";

import { setThemeAction } from "../app/settings/actions";
import { useI18n } from "../lib/i18n/client";
import { type Theme, themeAttribute } from "../lib/theme";
import { Segmented } from "./Segmented";

/**
 * Light, dark or system theme. The page switches at once; the choice is saved in a cookie so
 * the server renders it on the next visit without a flash.
 */
export function ThemePicker({ initial }: { initial: Theme }) {
  const { t } = useI18n();
  const [theme, setTheme] = useState(initial);
  const [, startTransition] = useTransition();

  const choose = (value: Theme) => {
    setTheme(value);
    const attribute = themeAttribute(value);
    const root = document.documentElement;
    if (attribute) root.dataset.theme = attribute;
    else delete root.dataset.theme;
    startTransition(() => setThemeAction(value));
  };

  return (
    <Segmented
      legend={t("settings.theme")}
      name="theme"
      value={theme}
      onChange={choose}
      options={[
        { value: "system", label: t("settings.themeSystem") },
        { value: "light", label: t("settings.themeLight") },
        { value: "dark", label: t("settings.themeDark") },
      ]}
    />
  );
}
