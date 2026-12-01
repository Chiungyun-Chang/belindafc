import { randomUUID } from "node:crypto";
import { assertInput, dataObject, jsonObject, RequestError } from "./request.js";
import { publicRecord, readInterface, readTranslation, saveTranslation, selectRecords, translationLanguages } from "./translations.js";

const writable = {
  paintings: ["title", "title_tw", "description", "description_tw", "medium", "medium_tw", "dimensions", "year", "image_url", "category", "is_featured"],
  exhibitions: ["title", "title_tw", "description", "description_tw", "venue", "venue_tw", "location", "location_tw", "start_date", "end_date", "poster_url", "external_link", "country", "artworks_count"],
  about: ["bio", "bio_tw", "artist_statement", "artist_statement_tw", "profile_image_url"],
};
const required = { paintings: ["title", "image_url"], exhibitions: ["title", "poster_url"], about: ["bio"] };

function validateBody(resource, body) {
  body = jsonObject(body);
  const fields = writable[resource];
  assertInput(Object.keys(body).every(key => fields.includes(key) || (resource === "exhibitions" && key === "photos")), "Unknown data field");
  for (const key of required[resource]) {
    assertInput(typeof body[key] === "string" && body[key].trim().length > 0, `Missing ${key}`);
  }
  const values = {};
  for (const key of fields) {
    if (!Object.hasOwn(body, key)) continue;
    const value = body[key];
    if (key === "is_featured") {
      assertInput(typeof value === "boolean" || value === null, "Invalid featured flag");
      values[key] = value === null ? null : Number(value);
    } else if (key === "year") {
      assertInput(value === null || Number.isSafeInteger(value), "Invalid year");
      values[key] = value;
    } else {
      assertInput(value === null || typeof value === "string", `Invalid ${key}`);
      if (key === "external_link" && value) {
        assertInput(URL.canParse(value) && ["http:", "https:"].includes(new URL(value).protocol), "Invalid exhibition link");
      }
      values[key] = value;
    }
  }
  let photos = [];
  if (resource === "exhibitions") {
    assertInput(Array.isArray(body.photos), "Exhibition photos must be an array");
    photos = body.photos.map(photo => {
      assertInput(dataObject(photo) && typeof photo.image_url === "string" && photo.image_url.trim(), "Invalid photo");
      assertInput(photo.dimensions == null || typeof photo.dimensions === "string", "Invalid photo dimensions");
      return { image_url: photo.image_url, dimensions: photo.dimensions || null };
    });
  }
  return { values, photos };
}

const statement = (sql, args = []) => ({ sql, args });

async function readResource(db, resource, id, lang) {
  const args = id ? [id] : [];
  if (resource === "about") {
    const clause = id ? "WHERE p.id = ?" : "ORDER BY p.created_at, p.id LIMIT 1";
    const result = await db.execute(selectRecords(resource, lang, clause, args));
    return result.rows[0] ? publicRecord(resource, lang, result.rows[0]) : null;
  }
  if (resource === "paintings") {
    const clause = id ? "WHERE p.id = ?" : "WHERE p.image_url <> '' ORDER BY julianday(p.created_at) DESC NULLS FIRST, p.id";
    const result = await db.execute(selectRecords(resource, lang, clause, args));
    const rows = result.rows.map(row => ({
      ...publicRecord(resource, lang, row), is_featured: row.is_featured == null ? null : Boolean(row.is_featured),
    }));
    return id ? rows[0] ?? null : rows;
  }
  const [exhibitions, photos] = await db.batch([
    selectRecords(resource, lang, id ? "WHERE p.id = ?" : "WHERE p.poster_url <> '' ORDER BY p.start_date DESC NULLS FIRST, p.id", args),
    id ? statement("SELECT * FROM exhibition_photos WHERE exhibition_id = ? ORDER BY sort_order ASC NULLS LAST, id", [id])
       : statement("SELECT p.* FROM exhibition_photos p JOIN exhibitions e ON e.id = p.exhibition_id WHERE e.poster_url <> '' ORDER BY p.sort_order ASC NULLS LAST, p.id"),
  ], "read");
  const byExhibition = new Map();
  for (const photo of photos.rows) {
    if (!byExhibition.has(photo.exhibition_id)) byExhibition.set(photo.exhibition_id, []);
    byExhibition.get(photo.exhibition_id).push(photo);
  }
  const rows = exhibitions.rows.map(row => ({ ...publicRecord(resource, lang, row), exhibition_photos: byExhibition.get(row.id) ?? [] }));
  return id ? rows[0] ?? null : rows;
}

async function writeResource(db, method, resource, id, body) {
  const statements = [];
  let primary = 0;
  if (method === "DELETE") {
    if (resource === "exhibitions") {
      statements.push(statement("DELETE FROM exhibition_photos WHERE exhibition_id = ?", [id]));
      primary++;
    }
    statements.push(statement(`DELETE FROM ${resource} WHERE id = ? RETURNING id`, [id]));
  } else {
    const { values, photos } = validateBody(resource, body);
    values.updated_at = new Date().toISOString();
    if (method === "POST") {
      values.created_at = values.updated_at;
      if (resource !== "paintings") values.id = randomUUID();
      const keys = Object.keys(values);
      const params = keys.map(() => "?").join(", ");
      // Preserve the single editable About record under concurrent creates.
      const source = resource === "about" ? `SELECT ${params} WHERE NOT EXISTS (SELECT 1 FROM about)` : `VALUES (${params})`;
      statements.push(statement(`INSERT INTO ${resource} (${keys.join(", ")}) ${source} RETURNING id`, Object.values(values)));
      id = values.id;
    } else {
      const assignments = Object.keys(values).map(key => `${key} = ?`).join(", ");
      statements.push(statement(`UPDATE ${resource} SET ${assignments} WHERE id = ? RETURNING id`, [...Object.values(values), id]));
    }
    if (resource === "exhibitions") {
      statements.push(statement("DELETE FROM exhibition_photos WHERE exhibition_id = ?", [id]));
      if (photos.length) {
        statements.push(statement(
          `INSERT INTO exhibition_photos (exhibition_id, image_url, dimensions, sort_order)
           SELECT e.id, json_extract(p.value, '$.image_url'), json_extract(p.value, '$.dimensions'), CAST(p.key AS INTEGER)
             FROM exhibitions e, json_each(?) p WHERE e.id = ?`, [JSON.stringify(photos), id],
        ));
      }
    }
  }
  const results = await db.batch(statements, "write");
  const row = results[primary].rows[0];
  if (!row) {
    if (method === "POST") throw new RequestError(409, "Record already exists");
    throw new RequestError(404, "Record not found");
  }
  return { id: row.id };
}

export function galleryHandler(getDatabase, verifySession) {
  return async function handler(req, res) {
    res.setHeader("Cache-Control", "no-store");
    try {
      const { resource, id, lang, edit } = req.query;
      const isInterface = resource === "interface";
      assertInput(typeof resource === "string" && (isInterface || Object.hasOwn(writable, resource)), "Unknown gallery resource");
      assertInput(id === undefined || (typeof id === "string" && id.length > 0), "Invalid id");
      assertInput(edit === undefined || edit === "translation", "Unknown edit operation");
      assertInput(lang === undefined || lang === "en" || lang === "tw" || translationLanguages.includes(lang), "Unknown language");
      if (isInterface) {
        assertInput(lang !== undefined && (id === undefined || id === "1"), "Invalid interface language or id");
        if (!edit && req.method !== "GET") {
          res.setHeader("Allow", "GET");
          throw new RequestError(405, "Method not allowed");
        }
      }
      if (edit === "translation") {
        assertInput(Boolean(id) && translationLanguages.includes(lang), "Translation editing requires a record and translation language");
      } else if (req.method === "GET") {
        if (isInterface) return res.status(200).json(await readInterface(getDatabase(), lang));
        return res.status(200).json(await readResource(getDatabase(), resource, id, lang));
      } else {
        assertInput(lang === undefined, "Use the translation edit operation to change translated text");
      }
      const methods = edit ? ["GET", "PUT"] : resource === "about" ? ["POST", "PUT"] : ["POST", "PUT", "DELETE"];
      if (!methods.includes(req.method)) {
        res.setHeader("Allow", (edit ? methods : ["GET", ...methods]).join(", "));
        throw new RequestError(405, "Method not allowed");
      }
      const match = /^Bearer (\S+)$/i.exec(req.headers.authorization || "");
      if (!match || !(await verifySession(match[1]))) throw new RequestError(401, "Sign in to make changes");
      if (edit) {
        const result = req.method === "GET"
          ? await readTranslation(getDatabase(), resource, lang, id)
          : await saveTranslation(getDatabase(), resource, lang, id, req.body);
        return res.status(200).json(result);
      }
      assertInput(req.method === "POST" ? id === undefined : Boolean(id), "Invalid id for operation");
      const result = await writeResource(getDatabase(), req.method, resource, id, req.body);
      return res.status(req.method === "POST" ? 201 : 200).json(result);
    } catch (error) {
      if (error instanceof RequestError) return res.status(error.status).json({ error: error.message });
      return res.status(503).json({ error: "Gallery service unavailable" });
    }
  };
}
