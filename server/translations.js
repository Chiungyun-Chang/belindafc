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
    sql: `SELECT p.*, t.content AS _content, t.source AS _source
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
  const { _content, _source, ...result } = row;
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

export async function readInterface(db, lang) {
  const { rows } = await db.execute({ sql: "SELECT content FROM gallery_interface_translations WHERE lang = ?", args: [lang] });
  if (!rows.length) throw new Error("Missing interface dictionary");
  return { data: JSON.parse(rows[0].content) };
}
