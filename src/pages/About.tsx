import MainLayout from "@/components/MainLayout";
import { useAbout } from "@/hooks/useAbout";
import { useLanguage } from "@/i18n/LanguageContext";
import { localizedText } from "@/i18n/catalog";

const About = () => {
  const { data: about, isLoading } = useAbout();
  const { t, lang } = useLanguage();

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-3xl animate-fade-in">
          <h1 className="artwork-title text-5xl mb-8">{t('about.title')}</h1>
          <div className="animate-pulse space-y-4">
            <div className="h-4 bg-muted rounded w-3/4"></div>
            <div className="h-4 bg-muted rounded w-full"></div>
            <div className="h-4 bg-muted rounded w-5/6"></div>
          </div>
        </div>
      </MainLayout>
    );
  }

  const bio = about && localizedText(lang, 'about', about, 'bio');
  const artistStatement = about && localizedText(lang, 'about', about, 'artist_statement');

  const profileImage = about?.profile_image_url;

  return (
    <MainLayout>
      <div className="max-w-3xl animate-fade-in">
        <h1
          className="artwork-title text-5xl mb-8"
          style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
        >
          {t('about.title')}
        </h1>

        <div className="space-y-8">
          {profileImage && (
            <div className="mb-8">
              <img
                src={profileImage}
                alt={t('about.portrait')}
                className="w-full max-w-md rounded-lg shadow-lg"
              />
            </div>
          )}

          <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
            {bio ? bio.split(/\r?\n\s*\n/).map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            )) : <p>{t('about.unavailable')}</p>}
          </div>

          {artistStatement && (
            <div className="mt-12 pt-8 border-t border-border">
              <h2
                className="artwork-title text-3xl mb-6"
                style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
              >
                {t('about.artistStatement')}
              </h2>
              <div className="space-y-4 text-lg leading-relaxed text-muted-foreground italic">
                {artistStatement.split('\n\n').map((paragraph, index) => (
                  <p key={index}>{paragraph}</p>
                ))}
              </div>
            </div>
          )}
        </div>
      </div>
    </MainLayout>
  );
};

export default About;
