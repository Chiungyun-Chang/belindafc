import MainLayout from "@/components/MainLayout";
import { useAbout } from "@/hooks/useAbout";
import { useLanguage } from "@/i18n/LanguageContext";

const About = () => {
  const { data: about, isLoading } = useAbout();
  const { t } = useLanguage();

  // Default content if no data in Supabase
  const defaultBio = `Belinda FC Lo is a visual artist whose oil paintings explore the 
interplay of light, color, and emotion. Her work draws inspiration 
from the natural world, capturing fleeting moments of beauty in 
landscapes, florals, and quiet interior scenes.

With a classical approach to technique and a contemporary eye for 
composition, Belinda creates works that invite contemplation and 
connection. Each piece is crafted with meticulous attention to detail, 
resulting in paintings that feel both timeless and intimately personal.

Originally trained in traditional oil painting, Belinda has developed 
a distinctive style that balances realism with a subtle impressionistic 
quality. Her palette reflects the warm, golden tones of the California 
landscape where she lives and works.

Belinda's work has been exhibited in galleries throughout the Bay Area 
and is held in private collections worldwide.`;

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

  const bio = about?.bio || defaultBio;
  const artistStatement = about?.artist_statement;
  const profileImage = about?.profile_image_url;

  return (
    <MainLayout>
      <div className="max-w-3xl animate-fade-in">
        <h1 className="artwork-title text-5xl mb-8">{t('about.title')}</h1>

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
              <h2 className="artwork-title text-3xl mb-6">{t('about.artistStatement')}</h2>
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
