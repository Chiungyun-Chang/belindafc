import type { Language } from "./locales";

// Turso sends display text in the canonical field. The legacy provider can return bilingual rows.
export function localizedText(lang: Language, record: object | null | undefined, field: string): string {
  if (!record) return "";
  const text = Reflect.get(record, field);
  const chinese = Reflect.get(record, field + "_tw");
  if (lang === "tw" && chinese) return chinese;
  if (lang === "tw" && field === "country") {
    if (text === "Taiwan") return "台灣";
    if (text === "USA") return "美國";
  }
  return text || chinese || "";
}
