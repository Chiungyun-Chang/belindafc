import { assertInput, dataObject, jsonObject, RequestError } from "./request.js";

export const translationLanguages = ["es", "ja", "hi", "ar", "fr", "de", "it", "pt"];
const fields = {
  paintings: ["title", "description", "medium"],
  exhibitions: ["title", "description", "venue", "location", "country"],
  about: ["bio", "artist_statement"],
};

// The resource and language have already passed the gallery handler's allowlists.
export function selectRecords(resource, lang, clause, args = []) {
  if (!translationLanguages.includes(lang)) {
    return { sql: `SELECT p.* FROM ${resource} p ${clause}`, args };
  }
  return {
    sql: `SELECT p.*, t.content AS _content, t.source AS _source, t.version AS _version
          FROM ${resource} p LEFT JOIN ${resource}_translations t ON t.record_id = p.id AND t.lang = ?
          ${clause}`,
    args: [lang, ...args],
  };
}

function sourceTexts(record, field) {
  return [record[field]?.trim() ?? "", record[field + "_tw"]?.trim() ?? ""];
}

function sameSource(saved, current) {
  return Array.isArray(saved) && saved[0] === current[0] && saved[1] === current[1];
}

export function publicRecord(resource, lang, row) {
  if (!lang) return row;
  const { _content, _source, _version, ...result } = row;
  const content = JSON.parse(_content || "{}");
  const saved = JSON.parse(_source || "{}");
  for (const field of fields[resource]) {
    const pair = sourceTexts(row, field);
    const [english, chinese] = pair;
    let text = lang === "tw" ? chinese || english : english || chinese;
    if (lang === "tw" && field === "country") {
      if (text === "Taiwan") text = "台灣";
      if (text === "USA") text = "美國";
    } else if (content[field] && sameSource(saved[field], pair)) {
      text = content[field];
    }
    result[field] = text;
    delete result[field + "_tw"];
  }
  return result;
}

function editorState(resource, row) {
  const content = JSON.parse(row._content || "{}");
  const snapshots = JSON.parse(row._source || "{}");
  let source;
  if (resource === "interface") {
    const english = JSON.parse(row._english);
    const chinese = JSON.parse(row._chinese);
    source = Object.fromEntries(Object.entries(english).map(([key, value]) => [key, [value, chinese[key] || ""]]));
  } else {
    source = Object.fromEntries(fields[resource].map(field => [field, sourceTexts(row, field)]));
  }
  const state = { values: {}, source, stale: [], version: row._version ?? 0 };
  for (const field of Object.keys(source)) {
    state.values[field] = content[field] || "";
    if (state.values[field] && !sameSource(snapshots[field], state.source[field])) state.stale.push(field);
  }
  return state;
}

async function translationRecord(db, resource, lang, id) {
  if (resource === "interface") {
    const result = await db.execute({
      sql: `SELECT en.content AS _english, tw.content AS _chinese,
                   t.content AS _content, t.source AS _source, t.version AS _version
              FROM gallery_interface_translations en
              JOIN gallery_interface_translations tw ON tw.lang = 'tw'
              JOIN gallery_interface_translations t ON t.lang = ?
             WHERE en.lang = 'en'`,
      args: [lang],
    });
    if (!result.rows.length) throw new Error("Missing interface dictionary");
    return result.rows[0];
  }
  const result = await db.execute(selectRecords(resource, lang, "WHERE p.id = ?", [id]));
  if (!result.rows.length) throw new RequestError(404, "Record not found");
  return result.rows[0];
}

export async function readTranslation(db, resource, lang, id) {
  return editorState(resource, await translationRecord(db, resource, lang, id));
}

export async function readInterface(db, lang) {
  const { rows } = await db.execute({ sql: "SELECT content FROM gallery_interface_translations WHERE lang = ?", args: [lang] });
  if (!rows.length) throw new Error("Missing interface dictionary");
  return { data: JSON.parse(rows[0].content) };
}

function placeholders(text) {
  return (text.match(/\{\w+\}/g) || []).sort().join(",");
}

export async function saveTranslation(db, resource, lang, id, input) {
  const { changes, source, version } = jsonObject(input);
  assertInput(Number.isSafeInteger(version) && version >= 0, "Invalid translation version");
  assertInput(dataObject(changes) && dataObject(source), "Changes and source texts are required");
  const keys = Object.keys(changes);
  assertInput(keys.length > 0, "Unknown or missing translation fields");
  for (const key of keys) {
    assertInput(typeof changes[key] === "string", "Translation must be text");
    const pair = source[key];
    assertInput(Array.isArray(pair) && pair.length === 2 && pair.every(value => typeof value === "string"), "Missing source texts");
  }

  // Acquire the write transaction before checking revision and source, so a second editor or
  // an original-text edit cannot commit between the checks and our update.
  const tx = await db.transaction("write");
  try {
    const row = await translationRecord(tx, resource, lang, id);
    const current = editorState(resource, row);
    assertInput(keys.every(key => Object.hasOwn(current.source, key)), "Unknown or missing translation fields");
    if (current.version !== version || keys.some(key => !sameSource(source[key], current.source[key]))) {
      throw new RequestError(409, "The original text or translation changed. Reload before saving.");
    }
    const content = JSON.parse(row._content || "{}");
    const snapshots = JSON.parse(row._source || "{}");
    for (const key of keys) {
      const value = changes[key].trim();
      if (resource === "interface") {
        assertInput(value.length > 0, "Interface text cannot be empty");
        assertInput(placeholders(value) === placeholders(current.source[key][0]), "Keep the original placeholders");
      }
      if (value) {
        content[key] = value;
        snapshots[key] = current.source[key];
      } else {
        delete content[key];
        delete snapshots[key];
      }
    }
    const next = { ...row, _content: JSON.stringify(content), _source: JSON.stringify(snapshots), _version: version + 1 };
    const isInterface = resource === "interface";
    const table = isInterface ? "gallery_interface_translations" : `${resource}_translations`;
    const columns = isInterface ? "lang" : "record_id, lang";
    const ids = isInterface ? [lang] : [row.id, lang];
    const args = [...ids, next._content, next._source, next._version];
    await tx.execute({
      sql: `INSERT INTO ${table}(${columns}, content, source, version)
            VALUES (${args.map(() => "?").join(", ")})
            ON CONFLICT(${columns}) DO UPDATE SET content = excluded.content, source = excluded.source, version = excluded.version`,
      args,
    });
    await tx.commit();
    return editorState(resource, next);
  } finally {
    tx.close();
  }
}
