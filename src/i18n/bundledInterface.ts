import type { Language } from "./locales";

type Dictionary = { [key: string]: string | Dictionary };
const dictionaries = import.meta.glob<Dictionary>("./translations/*.json", { import: "default" });

// The original database provider has no interface table. Its fallback still loads one language.
export async function readBundledInterface(lang: Language) {
  const nested = await dictionaries[`./translations/${lang}.json`]();
  const flat: Record<string, string> = {};
  function flatten(dictionary: Dictionary, prefix: string) {
    for (const [key, value] of Object.entries(dictionary)) {
      if (typeof value === "string") flat[prefix + key] = value;
      else flatten(value, prefix + key + ".");
    }
  }
  flatten(nested, "");
  return flat;
}
