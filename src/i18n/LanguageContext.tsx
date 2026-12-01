import { createContext, type ReactNode, useContext, useLayoutEffect } from "react";
import { useLocation, useNavigate, useParams } from "react-router-dom";
import { useQuery } from "@tanstack/react-query";
import { readInterface, tursoEnabled } from "@/lib/gallery";
import { isLanguage, languagePath, locales, pagePath, type Language } from "./locales";

export type { Language } from "./locales";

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
  const { data: dictionary, isError, refetch } = useQuery({
    queryKey: ["interface", lang],
    queryFn: () => tursoEnabled
      ? readInterface(lang)
      : import("./bundledInterface").then(({ readBundledInterface }) => readBundledInterface(lang)),
    staleTime: 60_000,
  });

  useLayoutEffect(() => {
    document.documentElement.lang = locales[lang].tag;
    document.documentElement.dir = locales[lang].dir;
    if (!dictionary) return;
    const description = dictionary["common.siteDescription"];
    document.title = `Belinda FC Lo | ${dictionary["nav.artistRole"]}`;
    document.querySelector('meta[name="description"]')?.setAttribute("content", description);
    document.querySelector('meta[property="og:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[name="twitter:title"]')?.setAttribute("content", document.title);
    document.querySelector('meta[property="og:description"]')?.setAttribute("content", description);
    document.querySelector('meta[name="twitter:description"]')?.setAttribute("content", description);
  }, [lang, dictionary]);

  if (!dictionary) {
    return <main className="grid min-h-screen place-items-center" aria-busy={!isError}>
      {isError ? <button onClick={() => void refetch()}>{locales[lang].name} ↻</button> : <progress />}
    </main>;
  }

  function t(key: string, params?: Record<string, string | number>) {
    const value = dictionary?.[key];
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
