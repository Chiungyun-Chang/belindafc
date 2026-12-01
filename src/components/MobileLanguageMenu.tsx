import { Check, Globe } from "lucide-react";
import { useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { Button } from "@/components/ui/button";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { useLanguage } from "@/i18n/LanguageContext";
import { languageLocation, locales, type Language } from "@/i18n/locales";

export function MobileLanguageLinks({ onChoose }: { onChoose: () => void }) {
  const location = useLocation();
  const { lang } = useLanguage();
  return (
    <ul className="grid grid-cols-2 gap-1">
      {(Object.keys(locales) as Language[]).map(code => {
        const locale = locales[code];
        return (
          <li key={code}>
            <Link
              to={languageLocation(code, location)}
              hrefLang={locale.tag}
              aria-current={code === lang ? "page" : undefined}
              onClick={onChoose}
              className="flex min-h-11 items-center justify-between gap-1 rounded-md px-2 text-sm hover:bg-accent focus-visible:ring-2 aria-[current=page]:bg-secondary"
            >
              <span lang={locale.tag} dir={locale.dir}>{locale.name}</span>
              {code === lang && <Check aria-hidden="true" className="h-4 w-4 shrink-0" />}
            </Link>
          </li>
        );
      })}
    </ul>
  );
}

export default function MobileLanguageMenu() {
  const [open, setOpen] = useState(false);
  const { lang, t } = useLanguage();
  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger asChild>
        <Button type="button" variant="outline" className="h-11 gap-1.5 px-2.5" aria-label={`${t("nav.language")} · ${locales[lang].name}`}>
          <Globe aria-hidden="true" />
          <span lang={locales[lang].tag}>{locales[lang].name}</span>
        </Button>
      </PopoverTrigger>
      <PopoverContent align="end" collisionPadding={8} aria-label={t("nav.language")}
        dir={locales[lang].dir}
        className="max-h-[var(--radix-popover-content-available-height)] w-64 max-w-[calc(100vw-1rem)] overflow-y-auto overscroll-contain p-2 md:hidden">
        <MobileLanguageLinks onChoose={() => setOpen(false)} />
      </PopoverContent>
    </Popover>
  );
}
