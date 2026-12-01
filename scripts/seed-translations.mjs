// From the project directory:
// node scripts/seed-translations.mjs --file /absolute/path/to/gallery-copy.sqlite
// TURSO_AUTH_TOKEN must be supplied privately for --production.
// To import only a subset of the checked-in catalogs, add --locales fr,de,it,pt.
import { deepStrictEqual, ok } from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@libsql/client";

const resources = ["paintings", "exhibitions", "about"];
const parentTables = [...resources, "exhibition_photos"];
const base = new URL("../src/i18n/catalogs/", import.meta.url);
const schema = new URL("../server/migrations/001-gallery-translations.sql", import.meta.url);
const defaultLocales = ["es", "ja", "hi", "ar", "fr", "de", "it", "pt"];
const production = "https://belindas-artwork-mountainwater.aws-us-west-2.turso.io";

async function catalog(name) {
  return JSON.parse(await readFile(new URL(name + ".json", base), "utf8"));
}

async function readSeeds(locales) {
  const source = await catalog("source");
  const seeds = Object.fromEntries(resources.map(resource => [resource, []]));
  for (const lang of locales) {
    const translated = await catalog(lang);
    deepStrictEqual(Object.keys(translated).sort(), [...resources].sort());
    for (const resource of resources) {
      deepStrictEqual(Object.keys(translated[resource]).sort(), Object.keys(source[resource]).sort());
      for (const [id, values] of Object.entries(translated[resource])) {
        const originals = source[resource][id];
        deepStrictEqual(Object.keys(values).sort(), Object.keys(originals).sort());
        for (const [field, text] of Object.entries(values)) {
          ok(typeof text === "string" && text.trim(), `Missing ${lang} ${resource}/${id} ${field}`);
          ok(Array.isArray(originals[field]) && originals[field].length === 2
            && originals[field].every(value => typeof value === "string"), "Invalid original text pair");
        }
        seeds[resource].push({ id, lang, content: values, source: originals });
      }
    }
  }
  return seeds;
}

function originalsMatch(record, source) {
  return Object.entries(source).every(([field, [english, chinese]]) =>
    String(record[field] ?? "").trim() === english &&
    String(record[field + "_tw"] ?? "").trim() === chinese);
}

async function readParents(tx) {
  const results = await tx.batch(parentTables.map(table => `SELECT * FROM ${table} ORDER BY id`));
  return Object.fromEntries(parentTables.map((table, index) => [table, results[index].rows]));
}

async function readTranslations(tx, locales) {
  const parameters = locales.map(() => "?").join(", ");
  const results = await tx.batch(resources.map(resource => ({
    sql: `SELECT record_id, lang, content, source, version FROM ${resource}_translations
          WHERE lang IN (${parameters}) ORDER BY record_id, lang`,
    args: locales,
  })));
  return Object.fromEntries(resources.map((resource, index) => [
    resource, new Map(results[index].rows.map(row => [row.record_id + "/" + row.lang, row])),
  ]));
}

async function seed(db, locales) {
  const seeds = await readSeeds(locales);
  const ddl = (await readFile(schema, "utf8")).split(";").map(stmt => stmt.trim()).filter(Boolean);
  const tx = await db.transaction("write");
  try {
    await tx.batch(ddl);
    const parents = await readParents(tx);
    const before = await readTranslations(tx, locales);
    const writes = [];
    const stats = {};
    for (const resource of resources) {
      const records = new Map(parents[resource].map(row => [String(row.id), row]));
      const missing = seeds[resource].filter(row => !before[resource].has(row.id + "/" + row.lang));
      for (const row of missing) {
        const original = records.get(row.id);
        ok(original && originalsMatch(original, row.source),
          `Source changed for ${resource}/${row.id}; refresh the seed before importing ${row.lang}`);
      }
      if (missing.length) {
        writes.push({
          sql: `INSERT INTO ${resource}_translations(record_id, lang, content, source)
                SELECT json_extract(value, '$.id'), json_extract(value, '$.lang'),
                       json_extract(value, '$.content'), json_extract(value, '$.source')
                FROM json_each(?)`,
          args: [JSON.stringify(missing)],
        });
      }
      stats[resource] = { added: missing.length, retained: seeds[resource].length - missing.length, fields: 0 };
    }
    if (writes.length) await tx.batch(writes);
    const after = await readTranslations(tx, locales);
    for (const resource of resources) {
      for (const [key, row] of before[resource]) {
        deepStrictEqual(after[resource].get(key), row, `Existing translation changed: ${resource}/${key}`);
      }
      for (const item of seeds[resource]) {
        const key = item.id + "/" + item.lang;
        const stored = after[resource].get(key);
        ok(stored, `Missing translation: ${resource}/${key}`);
        if (!before[resource].has(key)) {
          deepStrictEqual(JSON.parse(stored.content), item.content);
          deepStrictEqual(JSON.parse(stored.source), item.source);
          deepStrictEqual(stored.version, 1);
        }
        stats[resource].fields += Object.keys(JSON.parse(stored.content)).length;
      }
    }
    deepStrictEqual(await readParents(tx), parents, "Original gallery rows changed during import");
    deepStrictEqual((await tx.execute("PRAGMA foreign_key_check")).rows, []);
    await tx.commit();
    return stats;
  } finally {
    tx.close(); // Rolls back an uncommitted transaction if validation or a write failed.
  }
}

const { values } = parseArgs({ options: {
  file: { type: "string" }, production: { type: "boolean" }, locales: { type: "string" },
} });
if (Boolean(values.file) === Boolean(values.production)) throw Error("Choose --file PATH or --production");
const locales = values.locales?.split(",") ?? defaultLocales;
if (!locales.every(lang => /^[a-z]{2}$/.test(lang) && !["en", "tw"].includes(lang)) ||
    new Set(locales).size !== locales.length) throw Error("Invalid or duplicate seed locale");
if (values.file) await access(values.file);
if (values.production && !process.env.TURSO_AUTH_TOKEN) throw Error("Missing Turso migration credential");
const db = createClient(values.production
  ? { url: production, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: "file:" + resolve(values.file).replaceAll("\\", "/") });
try {
  const stats = await seed(db, locales);
  console.log(JSON.stringify({ locales, resources: stats }));
} finally {
  db.close();
}
