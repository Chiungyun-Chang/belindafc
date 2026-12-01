export const locales = {
  en: { name: "English", tag: "en", dir: "ltr" },
  tw: { name: "繁體中文", tag: "zh-Hant", dir: "ltr" },
  es: { name: "Español", tag: "es", dir: "ltr" },
  ja: { name: "日本語", tag: "ja", dir: "ltr" },
  hi: { name: "हिन्दी", tag: "hi", dir: "ltr" },
  ar: { name: "العربية", tag: "ar", dir: "rtl" },
  fr: { name: "Français", tag: "fr", dir: "ltr" },
  de: { name: "Deutsch", tag: "de", dir: "ltr" },
  it: { name: "Italiano", tag: "it", dir: "ltr" },
  pt: { name: "Português", tag: "pt-PT", dir: "ltr" },
} as const;

export type Language = keyof typeof locales;
export type TranslationLanguage = Exclude<Language, "en" | "tw">;
export const translationLanguages = (Object.keys(locales) as Language[]).filter(
  (lang): lang is TranslationLanguage => lang !== "en" && lang !== "tw",
);

export function isLanguage(value: string | undefined): value is Language {
  return value != null && Object.prototype.hasOwnProperty.call(locales, value);
}

export function pagePath(pathname: string) {
  const [, prefix, ...segments] = pathname.split("/");
  return isLanguage(prefix) ? "/" + segments.join("/") : pathname;
}

export function languagePath(language: Language, path: string) {
  return path === "/" ? `/${language}` : `/${language}${path}`;
}
