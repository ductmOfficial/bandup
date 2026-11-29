import { describe, expect, it } from "vitest";

import { en, fill, isLocale, negotiateLocale, translator, vi } from "./messages";

const placeholders = (text: string) => [...text.matchAll(/\{(\w+)\}/g)].map((m) => m[1]).sort();

describe("messages", () => {
  it("English has exactly the Vietnamese keys", () => {
    expect(Object.keys(en).sort()).toEqual(Object.keys(vi).sort());
  });

  it.each(Object.keys(vi) as (keyof typeof vi)[])("%s uses the same placeholders", (key) => {
    expect(placeholders(en[key])).toEqual(placeholders(vi[key]));
  });

  it("fills placeholders and leaves unknown ones", () => {
    expect(fill("Hello {name}, {missing}", { name: "Mây" })).toBe("Hello Mây, {missing}");
    expect(fill("{n} cards", { n: 3 })).toBe("3 cards");
  });

  it("translates with and without params", () => {
    expect(translator("vi")("nav.today")).toBe("Hôm nay");
    expect(translator("en")("nav.today", { unused: 1 })).toBe("Today");
  });
});

describe("isLocale", () => {
  it.each(["vi", "en"])("accepts %s", (value) => {
    expect(isLocale(value)).toBe(true);
  });

  it.each(["fr", "", null])("rejects %s", (value) => {
    expect(isLocale(value)).toBe(false);
  });
});

describe("negotiateLocale", () => {
  it.each([
    ["en-US,en;q=0.9", "en"],
    ["fr-FR, en;q=0.5", "en"],
    ["vi-VN,vi;q=0.9,en;q=0.8", "vi"],
    ["de-DE", "vi"],
    [null, "vi"],
  ] as const)("%s → %s", (header, locale) => {
    expect(negotiateLocale(header)).toBe(locale);
  });
});
