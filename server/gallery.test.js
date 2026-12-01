import assert from "node:assert/strict";
import { test } from "node:test";
import { createClient } from "@libsql/client";
import { galleryHandler } from "./gallery.js";

test("gallery read/write, authority and transaction semantics", async t => {
  const db = createClient({ url: "file::memory:" });
  t.after(() => db.close());
  await db.executeMultiple(`
    CREATE TABLE paintings (id INTEGER PRIMARY KEY AUTOINCREMENT, title TEXT, image_url TEXT NOT NULL, is_featured INTEGER, created_at TEXT, updated_at TEXT);
    CREATE TABLE exhibitions (id TEXT PRIMARY KEY, title TEXT NOT NULL, poster_url TEXT NOT NULL, start_date TEXT, created_at TEXT, updated_at TEXT);
    CREATE TABLE exhibition_photos (id INTEGER PRIMARY KEY, exhibition_id TEXT REFERENCES exhibitions(id), image_url TEXT NOT NULL, dimensions TEXT, sort_order INTEGER);
    CREATE TABLE about (id TEXT PRIMARY KEY, bio TEXT NOT NULL, created_at TEXT, updated_at TEXT);
    INSERT INTO paintings(id,title,image_url) VALUES(101,'Existing','');
  `);
  const handler = galleryHandler(() => db, async token => token === "local-test-session");
  async function request(method, resource, id, body, token) {
    const res = { setHeader() {}, status(n) { this.code = n; return this; }, json(data) { this.data = data; } };
    await handler({ method, query: { resource, id }, body, headers: token ? { authorization: "Bearer " + token } : {} }, res);
    return [res.code, res.data];
  }
  const admin = "local-test-session";
  const painting = { title: "New", image_url: "https://example.org/image", is_featured: true };
  assert.equal((await request("POST", "paintings", undefined, painting))[0], 401);
  assert.equal((await request("POST", "paintings", undefined, painting, "invalid"))[0], 401);
  assert.equal((await request("GET", "toString"))[0], 400);
  assert.equal((await request("POST", "paintings", undefined, { ...painting, id: 44 }, admin))[0], 400);
  assert.deepEqual(await request("POST", "paintings", undefined, painting, admin), [201, { id: 102 }]);
  assert.equal((await request("GET", "paintings"))[1].length, 1);
  assert.equal((await request("GET", "paintings", "102"))[1].is_featured, true);
  assert.equal((await request("PUT", "paintings", "102", { ...painting, title: "Revised" }, admin))[0], 200);
  assert.equal((await request("GET", "paintings", "102"))[1].title, "Revised");
  assert.deepEqual(await request("DELETE", "paintings", "102", undefined, admin), [200, { id: 102 }]);
  assert.deepEqual(await request("GET", "paintings", "102"), [200, null]);
  const exhibition = { title: "Show", poster_url: "poster", photos: [{image_url: "z"}, {image_url: "a", dimensions: "5x7"}] };
  const [status, created] = await request("POST", "exhibitions", undefined, exhibition, admin);
  assert.equal(status, 201);
  assert.match(created.id, /^[0-9a-f-]{36}$/);
  assert.deepEqual((await request("GET", "exhibitions"))[1][0].exhibition_photos.map(p => p.image_url), ["z", "a"]);
  await db.execute("CREATE TRIGGER fail_photo BEFORE INSERT ON exhibition_photos WHEN NEW.image_url = 'fail' BEGIN SELECT RAISE(ABORT, 'test rollback'); END;");
  assert.equal((await request("PUT", "exhibitions", created.id, { ...exhibition, title: "Bad", photos: [{image_url: "fail"}] }, admin))[0], 503);
  const preserved = (await request("GET", "exhibitions", created.id))[1];
  assert.equal(preserved.title, "Show");
  assert.equal(preserved.exhibition_photos.length, 2);
  assert.equal((await request("PUT", "exhibitions", created.id, { ...exhibition, photos: [{image_url: "only"}] }, admin))[0], 200);
  assert.deepEqual((await request("GET", "exhibitions", created.id))[1].exhibition_photos.map(p => p.image_url), ["only"]);
  assert.equal((await request("DELETE", "exhibitions", created.id, undefined, admin))[0], 200);
  assert.equal((await db.execute("SELECT count(*) AS n FROM exhibition_photos")).rows[0].n, 0);
  assert.equal((await request("PUT", "exhibitions", created.id, exhibition, admin))[0], 404);
  const [aboutStatus, about] = await request("POST", "about", undefined, { bio: "Artist" }, admin);
  assert.equal(aboutStatus, 201);
  assert.equal((await request("POST", "about", undefined, { bio: "Again" }, admin))[0], 409);
  assert.equal((await request("PUT", "about", about.id, { bio: "New bio" }, admin))[0], 200);
  assert.equal((await request("GET", "about"))[1].bio, "New bio");
});
