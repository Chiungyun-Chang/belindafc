import { createContext, type ReactNode, useContext, useLayoutEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { isLanguage, languagePath, locales, pagePath, type Language } from "./locales";
import en from "./translations/en.json";
import tw from "./translations/tw.json";
import es from "./translations/es.json";
import ja from "./translations/ja.json";
import hi from "./translations/hi.json";
import ar from "./translations/ar.json";

export type { Language } from "./locales";

const dictionaries: Record<Language, typeof en> = { en, tw, es, ja, hi, ar };

interface LanguageContextType {
  lang: Language;
  t: (key: string, params?: Record<string, string | number>) => string;
  switchLanguage: (language: Language) => void;
}

const LanguageContext = createContext<LanguageContextType | null>(null);

export function LanguageProvider({ children }: { children: ReactNode }) {
  const params = useParams();
  const navigate = useNavigate();
  const location = useLocation();
  const lang = isLanguage(params.lang) ? params.lang : "en";
  const dictionary = dictionaries[lang];

  useLayoutEffect(() => {
    document.documentElement.lang = locales[lang].tag;
    document.documentElement.dir = locales[lang].dir;
    document.title = `Belinda FC Lo | ${dictionary.nav.artistRole}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", dictionary.common.siteDescription);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", dictionary.common.siteDescription);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", dictionary.common.siteDescription);
  }, [lang, dictionary]);

  function t(key: string, params?: Record<string, string | number>) {
    let value: unknown = dictionary;
    for (const segment of key.split(".")) {
      if (!value || typeof value !== "object") return key;
      value = (value as Record<string, unknown>)[segment];
    }
    if (typeof value !== "string") return key;
    return params ? value.replace(/\{(\w+)\}/g, (original, name) => String(params[name] ?? original)) : value;
  }

  function switchLanguage(next: Language) {
    if (next === lang && isLanguage(params.lang)) return;
    const path = isLanguage(params.lang) ? pagePath(location.pathname) : "/";
    navigate({ pathname: languagePath(next, path), search: location.search, hash: location.hash });
  }

  return <LanguageContext.Provider value={{ lang, t, switchLanguage }}>{children}</LanguageContext.Provider>;
}

export function useLanguage() {
  const context = useContext(LanguageContext);
  if (!context) throw new Error("useLanguage must be used within a LanguageProvider");
  return context;
}

export default LanguageContext;
