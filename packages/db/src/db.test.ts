import { mkdtemp, rm } from "node:fs/promises";
import { tmpdir } from "node:os";
import { join } from "node:path";

import { eq } from "drizzle-orm";
import { afterAll, beforeAll, describe, expect, it } from "vitest";

import { createDb, resolveDatabaseUrl } from "./client.js";
import { session, user } from "./schema.js";

describe("resolveDatabaseUrl", () => {
  it("resolves relative PGlite folders against the base directory", () => {
    expect(resolveDatabaseUrl("pglite:.data/pglite", "/repo")).toBe("pglite:/repo/.data/pglite");
    expect(resolveDatabaseUrl("pglite:./.data/pglite", "/repo")).toBe("pglite:/repo/.data/pglite");
  });

  it("leaves memory, absolute and server URLs alone", () => {
    expect(resolveDatabaseUrl("pglite:memory", "/repo")).toBe("pglite:memory");
    expect(resolveDatabaseUrl("pglite:/data/db", "/repo")).toBe("pglite:/data/db");
    expect(resolveDatabaseUrl("postgres://u:p@h/db", "/repo")).toBe("postgres://u:p@h/db");
  });
});

describe("createDb", () => {
  it("rejects unknown URL schemes", () => {
    expect(() => createDb("mysql://localhost/app")).toThrow("DATABASE_URL");
  });

  it("opens a PostgreSQL pool lazily: it connects only to migrate", async () => {
    const handle = createDb("postgresql://user:secret@127.0.0.1:1/app");
    expect(handle.db).toBeDefined();
    await expect(handle.migrate()).rejects.toThrow();
    await handle.close();
  });

  it("creates the parent folders of a PGlite path and keeps data on disk", async () => {
    const dir = await mkdtemp(join(tmpdir(), "bandup-db-"));
    const url = `pglite:${join(dir, "nested", "pglite")}`;
    try {
      const first = createDb(url);
      await first.migrate();
      await first.db.insert(user).values({ id: "u1", name: "Mây", email: "may@example.com" });
      await first.close();

      const second = createDb(url);
      const rows = await second.db.select().from(user);
      expect(rows.map((r) => r.email)).toEqual(["may@example.com"]);
      await second.close();
    } finally {
      await rm(dir, { recursive: true, force: true });
    }
  });

  it("reads migrations from another folder when asked", async () => {
    const handle = createDb("pglite:memory", { migrationsFolder: "/nowhere" });
    await expect(handle.migrate()).rejects.toThrow();
    await handle.close();
  });
});

describe("schema", () => {
  const handle = createDb("pglite:memory");
  const { db } = handle;

  beforeAll(async () => {
    await handle.migrate();
  });

  afterAll(async () => {
    await handle.close();
  });

  it("migrates twice without error", async () => {
    await expect(handle.migrate()).resolves.toBeUndefined();
  });

  it("deletes a user's sessions with the user", async () => {
    await db.insert(user).values({ id: "u2", name: "Test", email: "test@example.com" });
    await db.insert(session).values({
      id: "s1",
      userId: "u2",
      token: "token",
      expiresAt: new Date("2030-01-01T00:00:00Z"),
    });
    await db.delete(user).where(eq(user.id, "u2"));
    expect(await db.select().from(session)).toEqual([]);
  });

  it("refuses a second user with the same address", async () => {
    await db.insert(user).values({ id: "u3", name: "A", email: "same@example.com" });
    await expect(
      db.insert(user).values({ id: "u4", name: "B", email: "same@example.com" }),
    ).rejects.toThrow();
  });
});
