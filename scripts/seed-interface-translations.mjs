// Run with --file /path/to/gallery.sqlite or --production (requires TURSO_AUTH_TOKEN).
import { deepStrictEqual, ok } from "node:assert/strict";
import { access, readFile } from "node:fs/promises";
import { resolve } from "node:path";
import { parseArgs } from "node:util";
import { createClient } from "@libsql/client";

const languages = ["en", "tw", "es", "ja", "hi", "ar", "fr", "de", "it", "pt"];
const dictionaryDir = new URL("../src/i18n/translations/", import.meta.url);
const migration = new URL("../server/migrations/002-interface-translations.sql", import.meta.url);
const production = "https://belindas-artwork-mountainwater.aws-us-west-2.turso.io";

function flatten(group, prefix = "") {
  ok(group && typeof group === "object" && !Array.isArray(group), "Expected an interface label group");
  const entries = [];
  for (const [key, value] of Object.entries(group)) {
    ok(/^\w+$/.test(key), `Invalid interface key: ${prefix}${key}`);
    const path = prefix + key;
    if (typeof value === "string") {
      ok(value.trim(), `Empty interface text: ${path}`);
      entries.push([path, value]);
    } else {
      entries.push(...flatten(value, path + "."));
    }
  }
  return entries;
}

function placeholders(text) {
  const pattern = /\{(\w+)\}/g;
  const tokens = [...text.matchAll(pattern)].map(match => match[1]).sort();
  ok(!/[{}]/.test(text.replace(pattern, "")), "Malformed interface placeholder");
  return tokens;
}

async function loadDictionaries() {
  const dictionaries = {};
  for (const lang of languages) {
    const file = new URL(lang + ".json", dictionaryDir);
    const nested = JSON.parse(await readFile(file, "utf8"));
    dictionaries[lang] = Object.fromEntries(flatten(nested));
  }
  const keys = Object.keys(dictionaries.en).sort();
  ok(keys.length > 0, "English interface dictionary is empty");
  for (const [lang, labels] of Object.entries(dictionaries)) {
    deepStrictEqual(Object.keys(labels).sort(), keys, `Interface keys differ in ${lang}`);
    for (const key of keys) {
      deepStrictEqual(placeholders(labels[key]), placeholders(dictionaries.en[key]),
        `Interface placeholders differ in ${lang}/${key}`);
    }
  }
  const source = Object.fromEntries(keys.map(key => [key, [dictionaries.en[key], dictionaries.tw[key]]]));
  return { dictionaries, source };
}

async function seed(db) {
  const { dictionaries, source } = await loadDictionaries();
  const ddl = await readFile(migration, "utf8");
  const select = "SELECT lang, content, source, version FROM gallery_interface_translations ORDER BY lang";
  const tx = await db.transaction("write");
  try {
    await tx.execute(ddl);
    const before = new Map((await tx.execute(select)).rows.map(row => [row.lang, row]));
    const missing = languages.filter(lang => !before.has(lang));
    if (missing.length) {
      await tx.batch(missing.map(lang => ({
        sql: "INSERT INTO gallery_interface_translations(lang, content, source) VALUES (?, ?, ?)",
        args: [lang, JSON.stringify(dictionaries[lang]), JSON.stringify(source)],
      })));
    }
    const after = new Map((await tx.execute(select)).rows.map(row => [row.lang, row]));
    for (const [lang, original] of before) {
      deepStrictEqual(after.get(lang), original, `Existing interface translation changed in ${lang}`);
    }
    for (const lang of missing) {
      const row = after.get(lang);
      deepStrictEqual(JSON.parse(row.content), dictionaries[lang]);
      deepStrictEqual(JSON.parse(row.source), source);
      deepStrictEqual(row.version, 1);
    }
    await tx.commit();
    return { added: missing.length, retained: languages.length - missing.length, keysPerLanguage: Object.keys(source).length };
  } finally {
    tx.close();
  }
}

const { values } = parseArgs({ options: { file: { type: "string" }, production: { type: "boolean" } } });
if (Boolean(values.file) === Boolean(values.production)) throw Error("Choose --file PATH or --production");
if (values.file) await access(values.file);
if (values.production && !process.env.TURSO_AUTH_TOKEN) throw Error("Missing Turso migration credential");
const db = createClient(values.production
  ? { url: production, authToken: process.env.TURSO_AUTH_TOKEN }
  : { url: "file:" + resolve(values.file).replaceAll("\\", "/") });
try {
  console.log(JSON.stringify(await seed(db)));
} finally {
  db.close();
}
