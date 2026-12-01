import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { galleryHandler } from "./gallery.js";

test("gallery returns one language and edits translations independently of the original", async t => {
  const db = createClient({ url: "file::memory:" });
  t.after(() => db.close());
  await db.executeMultiple(`
    PRAGMA foreign_keys = ON;
    CREATE TABLE paintings (id INTEGER PRIMARY KEY, title TEXT, title_tw TEXT, description TEXT, description_tw TEXT,
      medium TEXT, medium_tw TEXT, image_url TEXT, is_featured INTEGER, created_at TEXT);
    CREATE TABLE exhibitions (id TEXT PRIMARY KEY, title TEXT, title_tw TEXT, country TEXT, poster_url TEXT, start_date TEXT);
    CREATE TABLE exhibition_photos (exhibition_id TEXT, sort_order INTEGER, id INTEGER);
    CREATE TABLE about (id TEXT PRIMARY KEY, bio TEXT, bio_tw TEXT, created_at TEXT);
    INSERT INTO paintings VALUES (1,'Sky','天空','A cloud','一朵雲','Oil','油畫','photo',1,'2026-01-02');
    INSERT INTO exhibitions VALUES ('seaside','Sea','海洋','Taiwan','poster','2026-01-01');
    INSERT INTO exhibition_photos VALUES ('seaside',0,7);
    INSERT INTO about VALUES ('artist','Biography','簡介','2026-01-01');
  `);
  await db.executeMultiple(await readFile(new URL("./migrations/001-gallery-translations.sql", import.meta.url), "utf8"));

  const handle = galleryHandler(() => db, async token => token === "test");
  async function request(query, method = "GET", body, signedIn = false) {
    const response = { setHeader() {}, status(code) { this.code = code; return this; }, json(value) { this.value = value; } };
    await handle({ method, query, body, headers: signedIn ? { authorization: "Bearer test" } : {} }, response);
    return response;
  }
  const edit = { resource: "paintings", lang: "es", id: "1", edit: "translation" };
  const publicEs = { resource: "paintings", lang: "es", id: "1" };
  const editor = async (query = edit) => {
    const response = await request(query, "GET", undefined, true);
    assert.equal(response.code, 200);
    return response.value;
  };
  const save = (query, draft, changes) => request(query, "PUT", { version: draft.version, source: draft.source, changes }, true);

  assert.equal((await request(edit)).code, 401);
  assert.equal((await request(edit, "PUT", {})).code, 401);
  assert.equal((await request({ ...edit, id: "2" }, "GET", undefined, true)).code, 404);
  assert.equal((await request({ ...edit, edit: "other" })).code, 400);
  assert.equal((await request({ ...publicEs, lang: ["es","en"] })).code, 400);
  assert.equal((await request({ ...edit, lang: "tw" }, "GET", undefined, true)).code, 400);
  const original = (await request({ resource: "paintings", id: "1" })).value;
  assert.equal(original.title_tw, "天空");
  assert.equal((await request({ ...publicEs, lang: "tw" })).value.title, "天空");
  const base = await editor();
  assert.deepEqual(base, { values: { title: "", description: "", medium: "" },
    source: { title: ["Sky","天空"], description: ["A cloud","一朵雲"], medium: ["Oil","油畫"] }, version: 0, stale: [] });
  const written = await save(edit, base, { title: "Cielo", description: "Una nube" });
  assert.equal(written.code, 200);
  assert.equal(written.value.version, 1);
  assert.equal((await save(edit, base, { title: "Outdated" })).code, 409);
  assert.equal((await save(edit, written.value, { unexpected: "Bad" })).code, 400);
  const listing = (await request({ resource: "paintings", lang: "es" })).value;
  assert.deepEqual(listing, [(await request(publicEs)).value]);
  assert.equal(listing[0].title, "Cielo");
  assert.equal(listing[0].description, "Una nube");
  assert.equal(listing[0].medium, "Oil");
  assert.equal(listing[0].is_featured, true);
  assert.doesNotMatch(JSON.stringify(listing), /_content|_source|_version|_tw|天空|Sky/);
  assert.deepEqual((await request({ resource: "paintings", id: "1" })).value, original);
  for (const lang of ["ja", "hi", "ar", "fr", "de", "it", "pt"]) {
    assert.equal((await request({ ...publicEs, lang })).value.title, "Sky");
  }
  const japaneseEditor = { ...edit, lang: "ja" };
  assert.equal((await save(japaneseEditor, await editor(japaneseEditor), { title: "空" })).code, 200);
  assert.equal((await request({ ...publicEs, lang: "ja" })).value.title, "空");
  assert.deepEqual(await editor(), written.value);
  await db.execute("UPDATE paintings SET title='Blue sky' WHERE id=1");
  assert.equal((await request(publicEs)).value.title, "Blue sky");
  assert.equal((await request(publicEs)).value.description, "Una nube");
  assert.equal((await save(edit, written.value, { title: "Stale" })).code, 409);
  const stale = await editor();
  assert.deepEqual(stale.stale, ["title"]);
  assert.equal(stale.values.title, "Cielo");
  const refreshed = await save(edit, stale, { title: "Cielo azul", description: "" });
  assert.equal(refreshed.code, 200);
  assert.deepEqual(refreshed.value.stale, []);
  assert.equal((await request(publicEs)).value.title, "Cielo azul");
  assert.equal((await request(publicEs)).value.description, "A cloud");

  await db.execute("CREATE TRIGGER simulate_failure BEFORE UPDATE ON paintings_translations BEGIN SELECT RAISE(ABORT, 'write failure'); END");
  assert.equal((await save(edit, refreshed.value, { title: "Failed" })).code, 503);
  assert.deepEqual(await editor(), refreshed.value);

  const show = { resource: "exhibitions", id: "seaside", lang: "ja" };
  const showEditor = { ...show, edit: "translation" };
  assert.equal((await save(showEditor, await editor(showEditor), { country: "台湾" })).code, 200);
  assert.equal((await request(show)).value.country, "台湾");
  assert.equal((await request({ ...show, lang: "tw" })).value.country, "台灣");
  assert.equal((await request(show)).value.exhibition_photos[0].id, 7);
  const bio = { resource: "about", id: "artist", lang: "ar", edit: "translation" };
  assert.equal((await save(bio, await editor(bio), { bio: "السيرة" })).code, 200);
  assert.equal((await request({ resource: "about", lang: "ar" })).value.bio, "السيرة");
  assert.equal((await request({ resource: "about", lang: "ar", id: "missing" })).value, null);
  assert.equal((await request({ resource: "paintings", id: "1" }, "DELETE", undefined, true)).code, 200);
  assert.equal((await db.execute("SELECT count(*) AS n FROM paintings_translations")).rows[0].n, 0);
});
