import assert from "node:assert/strict";
import { readFile } from "node:fs/promises";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { galleryHandler } from "./gallery.js";

test("published gallery translations are read-only and fall back when source texts change", async t => {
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
  const painting = { resource: "paintings", lang: "es", id: "1" };
  const show = { resource: "exhibitions", lang: "ja", id: "seaside" };
  const bio = { resource: "about", lang: "ar", id: "artist" };
  const fixtures = [
    [painting, { title: "Cielo", description: "Una nube" }, { title: ["Sky","天空"], description: ["A cloud","一朵雲"] }],
    [show, { country: "台湾" }, { country: ["Taiwan",""] }],
    [bio, { bio: "السيرة" }, { bio: ["Biography","簡介"] }],
  ];
  for (const [record, content, source] of fixtures) {
    await db.execute({ sql: `INSERT INTO ${record.resource}_translations(record_id, lang, content, source) VALUES (?, ?, ?, ?)`,
      args: [record.id, record.lang, JSON.stringify(content), JSON.stringify(source)] });
    const oldRoute = { ...record, edit: "translation" };
    const field = Object.keys(content)[0];
    const draft = { changes: { [field]: "Changed" }, source: { [field]: source[field] }, version: 1 };
    for (const signedIn of [false, true]) {
      assert.equal((await request(oldRoute, "GET", undefined, signedIn)).code, 404);
      assert.equal((await request(oldRoute, "PUT", draft, signedIn)).code, 404);
    }
    for (const method of ["POST","PUT","DELETE"]) {
      assert.equal((await request(record, method, draft, true)).code, 405);
    }
    const stored = await db.execute({ sql: `SELECT content, source, version FROM ${record.resource}_translations WHERE record_id = ? AND lang = ?`,
      args: [record.id, record.lang] });
    assert.deepEqual(JSON.parse(stored.rows[0].content), content);
    assert.deepEqual(JSON.parse(stored.rows[0].source), source);
    assert.equal(stored.rows[0].version, 1);
  }

  assert.equal((await request({ ...painting, lang: ["es","en"] })).code, 400);
  const original = (await request({ resource: "paintings", id: "1" })).value;
  assert.equal(original.title_tw, "天空");
  assert.equal((await request({ ...painting, lang: "tw" })).value.title, "天空");
  const listing = (await request({ resource: "paintings", lang: "es" })).value;
  assert.deepEqual(listing, [(await request(painting)).value]);
  assert.equal(listing[0].title, "Cielo");
  assert.equal(listing[0].description, "Una nube");
  assert.equal(listing[0].medium, "Oil");
  assert.equal(listing[0].is_featured, true);
  assert.doesNotMatch(JSON.stringify(listing), /_content|_source|_version|_tw|天空|Sky/);
  assert.deepEqual((await request({ resource: "paintings", id: "1" })).value, original);
  for (const lang of ["ja", "hi", "ar", "fr", "de", "it", "pt"]) {
    assert.equal((await request({ ...painting, lang })).value.title, "Sky");
  }

  await db.execute("UPDATE paintings SET title='Blue sky' WHERE id=1");
  assert.equal((await request(painting)).value.title, "Blue sky");
  assert.equal((await request(painting)).value.description, "Una nube");
  assert.equal((await request(show)).value.country, "台湾");
  assert.equal((await request({ ...show, lang: "tw" })).value.country, "台灣");
  assert.equal((await request(show)).value.exhibition_photos[0].id, 7);
  assert.equal((await request(bio)).value.bio, "السيرة");
  assert.equal((await request({ ...bio, id: "missing" })).value, null);
  assert.equal((await request({ resource: "paintings", id: "1" }, "DELETE", undefined, true)).code, 200);
  assert.equal((await db.execute("SELECT count(*) AS n FROM paintings_translations")).rows[0].n, 0);
});
