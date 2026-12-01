import type { Language } from "./locales";
import source from "./catalogs/source.json";
import ar from "./catalogs/ar.json";
import es from "./catalogs/es.json";
import hi from "./catalogs/hi.json";
import ja from "./catalogs/ja.json";

type Resource = "paintings" | "exhibitions" | "about";
type Catalog<T> = Record<Resource, Record<string, Record<string, T>>>;

const originals: Catalog<string[]> = source;
const translations: Record<Exclude<Language, "en" | "tw">, Catalog<string>> = { ar, es, hi, ja };

function textField(record: object, key: string) {
  const value = Reflect.get(record, key);
  return typeof value === "string" ? value.trim() : "";
}

export function localizedText(
  lang: Language,
  resource: Resource,
  record: { id: string | number } | null | undefined,
  field: string,
): string {
  if (!record) return "";
  const english = textField(record, field);
  const chinese = textField(record, field + "_tw");
  if (lang === "tw") return chinese || english;
  if (lang === "en") return english || chinese;

  // Only display a translation while both of its source texts still match the live artwork.
  const original = originals[resource][record.id]?.[field];
  if (original && original[0] === english && original[1] === chinese) {
    const translation = translations[lang][resource][record.id]?.[field];
    if (translation) return translation;
  }
  return english || chinese;
}
