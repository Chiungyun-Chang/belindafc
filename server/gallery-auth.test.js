import assert from "node:assert/strict";
import { test } from "node:test";
import gallery from "../api/gallery.js";

test("gallery edits require an editor grant in the verified Supabase user record", async t => {
  const previous = { database: process.env.VITE_GALLERY_DATABASE, key: process.env.SUPABASE_PUBLISHABLE_KEY };
  process.env.VITE_GALLERY_DATABASE = "turso";
  process.env.SUPABASE_PUBLISHABLE_KEY = "test-publishable-key";
  t.after(() => {
    if (previous.database === undefined) delete process.env.VITE_GALLERY_DATABASE;
    else process.env.VITE_GALLERY_DATABASE = previous.database;
    if (previous.key === undefined) delete process.env.SUPABASE_PUBLISHABLE_KEY;
    else process.env.SUPABASE_PUBLISHABLE_KEY = previous.key;
  });

  let user;
  t.mock.method(globalThis, "fetch", async (url, options) => {
    assert.equal(url, "https://yyzamtgohndvxfikawwv.supabase.co/auth/v1/user");
    assert.equal(options.headers.Authorization, "Bearer test-session");
    return Response.json(user);
  });

  async function request(method, query) {
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.value = value; } };
    await gallery({ method, query, headers: { authorization: "Bearer test-session" } }, res);
    return [res.code, res.value];
  }

  const account = { id: "gallery-user", role: "authenticated" };
  const editor = { gallery_editor: true };
  const denied = [401, { error: "Sign in to make changes" }];
  for (user of [
    account,
    { ...account, user_metadata: editor },
    { ...account, app_metadata: { gallery_editor: "true" } },
    { ...account, app_metadata: { gallery_editor: false } },
    { ...account, id: "", app_metadata: editor },
    { ...account, role: "anon", app_metadata: editor },
  ]) {
    assert.deepEqual(await request("PUT", { resource: "paintings" }), denied);
    assert.deepEqual(await request("GET", { resource: "paintings", id: "1", lang: "es", edit: "translation" }), denied);
  }

  user = { ...account, app_metadata: editor };
  // Omitting the record ID reaches post-authentication validation without touching a database.
  assert.deepEqual(await request("PUT", { resource: "paintings" }), [400, { error: "Invalid id for operation" }]);
});
