import LocalizedLink from "@/components/LocalizedLink";
import { useLanguage } from "@/i18n/LanguageContext";

const NotFound = () => {
  const { t } = useLanguage();

  return (
    <div className="flex min-h-screen items-center justify-center bg-muted">
      <div className="text-center">
        <h1 className="mb-4 text-4xl font-bold">404</h1>
        <p className="mb-4 text-xl text-muted-foreground">{t('common.notFound')}</p>
        <LocalizedLink to="/" className="text-primary underline hover:text-primary/90">
          {t('common.returnHome')}
        </LocalizedLink>
      </div>
    </div>
  );
};

export default NotFound;
