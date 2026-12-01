import { ChevronDown, Globe } from "lucide-react";
import { useLanguage } from "@/i18n/LanguageContext";
import { isLanguage, locales } from "@/i18n/locales";

export default function LanguageSelect({ onChange }: { onChange?: () => void }) {
  const { lang, switchLanguage, t } = useLanguage();
  return (
    <label className="relative mt-4 flex w-fit items-center text-sm">
      <Globe aria-hidden="true" className="pointer-events-none absolute start-3 h-4 w-4" />
      <select
        aria-label={t("nav.language")}
        value={lang}
        onChange={(event) => {
          if (isLanguage(event.target.value)) {
            switchLanguage(event.target.value);
            onChange?.();
          }
        }}
        className="h-11 cursor-pointer appearance-none rounded-md border border-border bg-background ps-10 pe-9 text-start text-foreground focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2"
      >
        {Object.entries(locales).map(([code, locale]) => (
          <option key={code} value={code} lang={locale.tag} dir={locale.dir}>{locale.name}</option>
        ))}
      </select>
      <ChevronDown aria-hidden="true" className="pointer-events-none absolute end-3 h-4 w-4" />
    </label>
  );
}
