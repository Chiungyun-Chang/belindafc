import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { galleryHandler } from "./gallery.js";

test("interface dictionaries are read-only and include only the selected language", async t => {
  const db = createClient({ url: "file::memory:" });
  t.after(() => db.close());
  await db.executeMultiple(await readFile(new URL("./migrations/002-interface-translations.sql", import.meta.url), "utf8"));
  const english = { "nav.work": "Work", "exhibitions.photoAlt": "{title}, view {number}", "footer.copyright": "© {year}." };
  const chinese = { "nav.work": "作品", "exhibitions.photoAlt": "{title}，展場 {number}", "footer.copyright": "© {year}。" };
  const spanish = { "nav.work": "Obras", "exhibitions.photoAlt": "{title}, vista {number}", "footer.copyright": "© {year}." };
  const pairs = Object.fromEntries(Object.keys(english).map(key => [key, [english[key], chinese[key]]]));
  for (const [lang, content] of Object.entries({ en: english, tw: chinese, es: spanish })) {
    await db.execute({ sql: "INSERT INTO gallery_interface_translations(lang, content, source) VALUES (?, ?, ?)",
      args: [lang, JSON.stringify(content), JSON.stringify(pairs)] });
  }
  const handler = galleryHandler(() => db, async token => token === "editor");
  const publicView = { resource: "interface", lang: "es" };
  const editor = { ...publicView, edit: "translation", id: "1" };
  async function request(query, method = "GET", body, auth = false) {
    const res = { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.data = value; } };
    await handler({ method, query, body, headers: auth ? { authorization: "Bearer editor" } : {} }, res);
    return [res.code, res.data];
  }
  assert.deepEqual(await request(publicView), [200, { data: spanish }]);
  assert.deepEqual(await request({ ...publicView, lang: "en" }), [200, { data: english }]);
  assert.deepEqual(await request({ ...publicView, lang: "tw" }), [200, { data: chinese }]);
  assert.equal((await request({ ...publicView, lang: "ja" }))[0], 503);
  assert.equal((await request({ resource: "interface" }))[0], 400);
  assert.equal((await request({ ...publicView, id: "other" }))[0], 400);
  const draft = { version: 1, changes: { "nav.work": "Galería" }, source: { "nav.work": pairs["nav.work"] } };
  for (const auth of [false, true]) {
    assert.equal((await request(editor, "GET", undefined, auth))[0], 404);
    assert.equal((await request(editor, "PUT", draft, auth))[0], 404);
  }
  for (const method of ["POST", "PUT", "DELETE"]) {
    assert.equal((await request(publicView, method, draft, true))[0], 405);
  }
  assert.deepEqual(await request(publicView), [200, { data: spanish }]);
  const stored = (await db.execute("SELECT source, version FROM gallery_interface_translations WHERE lang='es'")).rows[0];
  assert.deepEqual(JSON.parse(stored.source), pairs);
  assert.equal(stored.version, 1);
});
