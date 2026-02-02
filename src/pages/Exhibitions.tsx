import MainLayout from "@/components/MainLayout";
import { useExhibitions, Exhibition } from "@/hooks/useExhibitions";
import { useLanguage } from "@/i18n/LanguageContext";
import { Link } from "react-router-dom";
import { getThumbnailUrl } from "@/utils/imageOptimization";
import { useMemo } from "react";
import { parseLocalDate } from "@/utils/dateUtils";

interface ExhibitionCardProps {
  exhibition: Exhibition;
  lang: string;
  t: (key: string) => string;
}

const ExhibitionCard = ({ exhibition, lang, t }: ExhibitionCardProps) => {
  const title = lang === 'tw' && exhibition.title_tw ? exhibition.title_tw : exhibition.title;
  const startDate = parseLocalDate(exhibition.start_date);
  const year = startDate ? startDate.getFullYear() : '';
  const country = exhibition.country || 'Taiwan';
  const countryDisplay = t(`exhibitions.country.${country}`) || country;

  return (
    <Link
      to={`/${lang}/exhibitions/${exhibition.id}`}
      className="gallery-card group cursor-pointer block"
    >
      {/* Title, Year, Country - Above poster */}
      <div className="mb-3 text-center">
        <h3
          className="text-lg font-medium line-clamp-2 text-[#36454F]"
          style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
        >
          {title}
        </h3>
        <p className="text-sm text-muted-foreground mt-1">
          {year} · {countryDisplay}
        </p>
        {(exhibition.artworks_count || (exhibition.exhibition_photos?.length || 0) > 0) && (
          <p className="text-xs text-muted-foreground mt-0.5">
            {lang === 'tw'
              ? `精選展出畫作 ${exhibition.artworks_count || exhibition.exhibition_photos?.length || 0} 幅`
              : `Featured Works: ${exhibition.artworks_count || exhibition.exhibition_photos?.length || 0}`}
          </p>
        )}
      </div>

      {/* Poster */}
      <div className="aspect-[7/11] overflow-hidden bg-gray-100">
        <img
          src={getThumbnailUrl(exhibition.poster_url)}
          alt={title}
          className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
          loading="lazy"
        />
      </div>
    </Link>
  );
};

const Exhibitions = () => {
  const { data: exhibitions, isLoading } = useExhibitions();
  const { t, lang } = useLanguage();

  // Separate exhibitions into current/upcoming and past
  const { currentUpcoming, past } = useMemo(() => {
    if (!exhibitions) return { currentUpcoming: [], past: [] };

    const today = new Date();
    today.setHours(0, 0, 0, 0);

    const current: Exhibition[] = [];
    const pastExhibitions: Exhibition[] = [];

    exhibitions.forEach((ex) => {
      if (ex.end_date) {
        // Use parseLocalDate to avoid timezone issues
        const endDate = parseLocalDate(ex.end_date);
        if (endDate && endDate >= today) {
          current.push(ex);
        } else if (endDate && endDate < today) {
          pastExhibitions.push(ex);
        } else {
          // Fallback if parsing fails but shouldn't happen with valid date string
          pastExhibitions.push(ex);
        }
      } else {
        // No end date - assume it's current/upcoming
        current.push(ex);
      }
    });

    // Sort current/upcoming by start_date ascending (soonest first)
    current.sort((a, b) => {
      const dateA = parseLocalDate(a.start_date)?.getTime() || 0;
      const dateB = parseLocalDate(b.start_date)?.getTime() || 0;
      return dateA - dateB;
    });

    // Sort past by start_date descending (most recent first)
    pastExhibitions.sort((a, b) => {
      const dateA = parseLocalDate(a.start_date)?.getTime() || 0;
      const dateB = parseLocalDate(b.start_date)?.getTime() || 0;
      return dateB - dateA;
    });

    return { currentUpcoming: current, past: pastExhibitions };
  }, [exhibitions]);

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-5xl animate-fade-in">
          <h1 className="artwork-title text-5xl mb-8">{t('exhibitions.title')}</h1>
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <div
                key={i}
                className="aspect-[7/11] bg-muted animate-pulse rounded"
              />
            ))}
          </div>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <h1
          className="artwork-title text-5xl mb-8"
          style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
        >
          {t('exhibitions.title')}
        </h1>

        {/* Current & Upcoming Exhibitions */}
        {currentUpcoming.length > 0 && (
          <section className="mb-12">
            <h2
              className="text-2xl font-semibold mb-6 text-foreground border-b pb-2"
              style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
            >
              {t('exhibitions.currentUpcoming')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
              {currentUpcoming.map((ex) => (
                <ExhibitionCard
                  key={ex.id}
                  exhibition={ex}
                  lang={lang}
                  t={t}
                />
              ))}
            </div>
          </section>
        )}

        {/* Past Exhibitions */}
        {past.length > 0 && (
          <section>
            <h2
              className="text-2xl font-semibold mb-6 text-foreground border-b pb-2"
              style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
            >
              {t('exhibitions.past')}
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8 items-start">
              {past.map((ex) => (
                <ExhibitionCard
                  key={ex.id}
                  exhibition={ex}
                  lang={lang}
                  t={t}
                />
              ))}
            </div>
          </section>
        )}

        {/* No exhibitions message */}
        {currentUpcoming.length === 0 && past.length === 0 && (
          <div className="flex items-center justify-center h-64 text-muted-foreground">
            <p className="text-lg">No exhibitions to display yet.</p>
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Exhibitions;
