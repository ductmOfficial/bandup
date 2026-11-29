import { describe, expect, it } from "vitest";

import { isTheme, themeAttribute } from "./theme";

describe("isTheme", () => {
  it.each(["system", "light", "dark"])("accepts %s", (value) => {
    expect(isTheme(value)).toBe(true);
  });

  it.each(["", "Dark", "blue", undefined, 1])("rejects %s", (value) => {
    expect(isTheme(value)).toBe(false);
  });
});

describe("themeAttribute", () => {
  it("leaves the attribute unset for the system theme", () => {
    expect(themeAttribute("system")).toBeUndefined();
  });

  it.each(["light", "dark"] as const)("sets %s", (theme) => {
    expect(themeAttribute(theme)).toBe(theme);
  });
});
