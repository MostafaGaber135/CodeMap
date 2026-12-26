import { expect, test } from "@playwright/test";
import { admin, connect, local, person } from "./local-supabase";

// The rules in the database itself, asked directly, the way someone with bad intentions would.

const TABLE = "learner_data";
const doc = (text: string) => ({ version: 2, notes: { "question:x": { text } } });

for (const kind of ["publishable", "anon"] as const) {
  test(`a learner reaches only their own data (${kind} key)`, async () => {
    const [a, b] = [await person("a", local()[kind]), await person("b", local()[kind])];
    for (const [who, text] of [[a, "from a"], [b, "from b"]] as const) {
      expect((await who.client.from(TABLE).insert({ data: doc(text) })).error).toBeNull();
    }
    const seen = await a.client.from(TABLE).select("user_id, data");
    expect(seen.data).toEqual([{ user_id: a.id, data: doc("from a") }]);

    // Changing, taking over, adding and deleting b's row.
    expect((await a.client.from(TABLE).update({ data: doc("changed") }).eq("user_id", b.id).select("user_id")).data).toEqual([]);
    expect((await a.client.from(TABLE).update({ user_id: b.id }).eq("user_id", a.id)).error?.code).toBe("42501");
    expect((await a.client.from(TABLE).insert({ user_id: b.id, data: doc("x") })).error?.code).toBe("42501");
    expect((await a.client.from(TABLE).upsert({ user_id: b.id, data: doc("x") })).error?.code).toBe("42501");
    expect((await a.client.from(TABLE).delete().eq("user_id", b.id)).error?.code).toBe("42501");
    expect((await b.client.from(TABLE).select("data").single()).data).toEqual({ data: doc("from b") });
  });

  test(`a visitor who is not signed in reaches nothing (${kind} key)`, async () => {
    const visitor = connect(local()[kind]);
    expect((await visitor.from(TABLE).select("*")).error?.code).toBe("42501");
    expect((await visitor.from(TABLE).insert({ data: doc("x") })).error?.code).toBe("42501");
    expect((await visitor.rpc("delete_my_account")).error?.code).toBe("42501");
  });
}

test("the database sets the version and the time, and an old version saves nothing", async () => {
  const { client, id } = await person("versions");
  const first = await client.from(TABLE).insert({ data: doc("1") }).select("version, saved_at").single();
  expect(first.data!.version).toBe(1);
  expect((await client.from(TABLE).update({ version: 99 }).eq("user_id", id)).error?.code).toBe("42501");
  const update = (text: string, version: number) => client.from(TABLE).update({ data: doc(text) }).eq("user_id", id).eq("version", version).select("version").maybeSingle();
  expect((await update("2", 1)).data).toEqual({ version: 2 });
  expect((await update("late", 1)).data).toBeNull();
  expect((await client.from(TABLE).insert({ data: doc("again") })).error?.code).toBe("23505");
});

test("what can be saved is limited in size and shape", async () => {
  const { client } = await person("size");
  expect((await client.from(TABLE).insert({ data: doc("x".repeat(2_200_000)) })).error?.code).toBe("23514");
  expect((await client.from(TABLE).insert({ data: ["a list"] })).error?.code).toBe("23514");
  expect((await client.from(TABLE).insert({ data: doc("ن".repeat(900_000)) })).error).toBeNull();
});

test("deleting an account removes that person and their data, and nobody else", async () => {
  const [a, b] = [await person("leaves"), await person("stays")];
  for (const who of [a, b]) await who.client.from(TABLE).insert({ data: doc("mine") });
  expect((await a.client.rpc("delete_my_account")).error).toBeNull();
  const rows = await admin().auth.admin.listUsers({ perPage: 1000 });
  const ids = rows.data.users.map((user) => user.id);
  expect(ids).not.toContain(a.id);
  expect(ids).toContain(b.id);
  expect((await b.client.from(TABLE).select("user_id")).data).toEqual([{ user_id: b.id }]);
  // The old access token lives a little longer, but can no longer save anything.
  expect((await a.client.from(TABLE).select("user_id")).data).toEqual([]);
  expect((await a.client.from(TABLE).insert({ data: doc("back") })).error?.code).toBe("23503");
});

test("the function with the right to delete cannot be reached from outside", async () => {
  const { client } = await person("private");
  const { error } = await client.schema("codemap_private").rpc("delete_my_account");
  expect(error).not.toBeNull();
});

test("Supabase sends a learner back to this site only", async () => {
  const landing = async (target: string) => {
    const start = await fetch(`${local().url}/auth/v1/authorize?provider=keycloak&redirect_to=${encodeURIComponent(target)}`, { redirect: "manual" });
    const back = new URL(start.headers.get("location")!);
    const state = back.searchParams.get("state")!;
    const end = await fetch(`${local().url}/auth/v1/callback?error=access_denied&state=${state}`, { redirect: "manual" });
    return new URL(end.headers.get("location")!).href;
  };
  expect(await landing("http://localhost:3100/ar/search?q=a")).toMatch(/^http:\/\/localhost:3100\/ar\/search\?/);
  for (const foreign of ["https://evil.example/", "http://localhost:3100.evil.example/", "http://localhost:3100@evil.example/", "//evil.example"]) {
    expect(await landing(foreign)).toMatch(/^http:\/\/localhost:3100\/?[?#]/);
  }
});
