import MainLayout from "@/components/MainLayout";
import { useAbout } from "@/hooks/useAbout";
import { useLanguage } from "@/i18n/LanguageContext";

const About = () => {
  const { data: about, isLoading } = useAbout();
  const { t, lang } = useLanguage();

  // Default content if no data in Supabase
  const defaultBioEn = `Belinda FC Lo is a visual artist whose oil paintings explore the 
interplay of light, color, and emotion. Her work draws inspiration 
from the natural world, capturing fleeting moments of beauty in 
landscapes, florals, and quiet interior scenes.

With a classical approach to technique and a contemporary eye for 
composition, Belinda creates works that invite contemplation and 
connection. Each piece is crafted with meticulous attention to detail, 
resulting in paintings that feel both timeless and intimately personal.`;

  const defaultBioTw = `羅貝琳達是一位視覺藝術家，透過油畫創作探索光影、色彩與情感的交織。
她的作品深受自然世界啟發，捕捉風景、花卉和靜謐室內場景中稍縱即逝的美麗瞬間。

憑藉著傳統的繪畫技法與當代的構圖視角，貝琳達創作出令人沉思並產生共鳴的作品。
每一件作品都經過精心雕琢，呈現出既永恆又親密的個人風格。`;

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

  // Use Chinese content if available and language is TW, otherwise use English
  const bio = lang === 'tw'
    ? (about?.bio_tw || about?.bio || defaultBioTw)
    : (about?.bio || defaultBioEn);

  const artistStatement = lang === 'tw'
    ? (about?.artist_statement_tw || about?.artist_statement)
    : about?.artist_statement;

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
                alt="Artist profile"
                className="w-full max-w-md rounded-lg shadow-lg"
              />
            </div>
          )}

          <div className="space-y-6 text-lg leading-relaxed text-muted-foreground">
            {bio.split('\n\n').map((paragraph, index) => (
              <p key={index}>{paragraph}</p>
            ))}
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
