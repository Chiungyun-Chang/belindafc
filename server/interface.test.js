import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { galleryHandler } from "./gallery.js";

test("visitors get the selected interface and editors preserve its placeholders and revision", async t => {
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
  const read = () => request(editor, "GET", undefined, true);
  const change = (key, value, version = 1) => ({ version, changes: { [key]: value }, source: { [key]: pairs[key] } });
  const save = body => request(editor, "PUT", body, true);

  assert.deepEqual(await request(publicView), [200, { data: spanish }]);
  assert.deepEqual(await request({ ...publicView, lang: "en" }), [200, { data: english }]);
  assert.deepEqual(await request({ ...publicView, lang: "tw" }), [200, { data: chinese }]);
  assert.equal((await request({ ...publicView, lang: "ja" }))[0], 503);
  assert.equal((await request({ resource: "interface" }))[0], 400);
  assert.equal((await request({ ...editor, id: "other" }))[0], 400);
  assert.equal((await request({ ...editor, id: undefined }))[0], 400);
  assert.equal((await request({ ...editor, lang: "en" }, "PUT", {}, true))[0], 400);
  assert.equal((await request(publicView, "DELETE", undefined, true))[0], 405);
  assert.equal((await request(editor))[0], 401);
  assert.equal((await request(editor, "PUT", {}))[0], 401);
  const initial = [200, { values: spanish, source: pairs, stale: [], version: 1 }];
  assert.deepEqual(await read(), initial);
  for (const [key, value] of [
    ["nav.unknown", "Unknown"], ["nav.work", "   "], ["nav.work", "{x}"],
    ["exhibitions.photoAlt", "{title}"], ["exhibitions.photoAlt", "{title} {number} {title}"],
    ["footer.copyright", "{YEAR}"],
  ]) {
    assert.equal((await save({ ...change(key, value), source: { [key]: pairs[key] ?? ["", ""] } }))[0], 400);
  }
  assert.deepEqual(await read(), initial);
  const updated = await save(change("exhibitions.photoAlt", "Vista {number} de {title}"));
  assert.equal(updated[0], 200);
  assert.equal(updated[1].version, 2);
  assert.equal(updated[1].values["nav.work"], spanish["nav.work"]);
  assert.equal((await save(change("nav.work", "Galería")))[0], 409);
  const changedEnglish = { ...english, "nav.work": "Artworks" };
  await db.execute({ sql: "UPDATE gallery_interface_translations SET content = ? WHERE lang = 'en'", args: [JSON.stringify(changedEnglish)] });
  assert.equal((await save(change("nav.work", "Galería", 2)))[0], 409);
  assert.equal((await request(publicView))[1].data["nav.work"], "Obras");
  assert.equal((await request(publicView))[1].data["exhibitions.photoAlt"], "Vista {number} de {title}");
  const [, stale] = await read();
  assert.deepEqual(stale.stale, ["nav.work"]);
  const [, reviewed] = await save({ changes: { "nav.work": "Obras" }, source: { "nav.work": stale.source["nav.work"] }, version: 2 });
  assert.deepEqual(reviewed.stale, []);
  assert.equal((await request(publicView))[1].data["nav.work"], "Obras");
  const japaneseEditor = { ...editor, lang: "ja" };
  assert.equal((await request(japaneseEditor, "GET", undefined, true))[0], 503);
  assert.equal((await request(japaneseEditor, "PUT", {
    changes: { "nav.work": "作品一覧" }, source: { "nav.work": stale.source["nav.work"] }, version: 0,
  }, true))[0], 503);
});
