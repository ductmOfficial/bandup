import { afterEach, describe, expect, it, vi } from "vitest";

import { allowedEmails, isAllowed, parseAllowlist } from "./allowlist";

describe("allowlist", () => {
  it("reads emails separated by commas, semicolons or spaces, ignoring case", () => {
    const list = parseAllowlist(" Learner@Example.com, other@example.com;third@example.com\n");
    expect([...list]).toEqual(["learner@example.com", "other@example.com", "third@example.com"]);
    expect(isAllowed("LEARNER@example.com ", list)).toBe(true);
  });

  it("lets nobody in when empty or missing", () => {
    expect(parseAllowlist(undefined).size).toBe(0);
    expect(parseAllowlist(" , ").size).toBe(0);
    expect(isAllowed("learner@example.com", parseAllowlist(""))).toBe(false);
  });

  it("does not match part of an address", () => {
    const list = parseAllowlist("learner@example.com");
    expect(isAllowed("earner@example.com", list)).toBe(false);
    expect(isAllowed("learner@example.co", list)).toBe(false);
  });
});

describe("allowedEmails", () => {
  afterEach(() => {
    vi.unstubAllEnvs();
  });

  it("reads BANDUP_ALLOWED_EMAILS on every call", () => {
    vi.stubEnv("BANDUP_ALLOWED_EMAILS", "a@example.com");
    expect([...allowedEmails()]).toEqual(["a@example.com"]);
    vi.stubEnv("BANDUP_ALLOWED_EMAILS", "b@example.com b2@example.com");
    expect([...allowedEmails()]).toEqual(["b@example.com", "b2@example.com"]);
  });
});
