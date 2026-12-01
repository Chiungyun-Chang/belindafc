import { useParams } from "react-router-dom";
import { ArrowLeft, MapPin, Calendar, Palette } from "lucide-react";
import MainLayout from "@/components/MainLayout";
import { useExhibition } from "@/hooks/useExhibitions";
import { Button } from "@/components/ui/button";
import { getAspectRatioStyle } from "@/utils/dimensions";
import { useLanguage } from "@/i18n/LanguageContext";
import { localizedText } from "@/i18n/catalog";
import { locales } from "@/i18n/locales";
import LocalizedLink from "@/components/LocalizedLink";
import { getThumbnailUrl } from "@/utils/imageOptimization";

import { parseLocalDate, formatROCDate } from "@/utils/dateUtils";

const ExhibitionDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: exhibition, isLoading } = useExhibition(id || "");
  const { t, lang } = useLanguage();

  // Use photos directly from the hook which handles sorting
  const sortedPhotos = exhibition?.exhibition_photos || [];

  // Format date for ROC calendar (民國)
  const formatDate = (date: Date) => {
    if (lang === 'tw') {
      return formatROCDate(date);
    }
    return new Intl.DateTimeFormat(locales[lang].tag, { dateStyle: 'long' }).format(date);
  };

  const formatDateRange = () => {
    if (!exhibition?.start_date) return null;

    // Use parseLocalDate to avoid timezone shifts
    const startDate = parseLocalDate(exhibition.start_date);
    if (!startDate) return null;

    const start = formatDate(startDate);

    if (exhibition.end_date) {
      const endDate = parseLocalDate(exhibition.end_date);
      if (endDate) {
        const end = formatDate(endDate);
        return `${start} — ${end}`;
      }
    }
    return start;
  };

  if (isLoading) {
    return (
      <MainLayout>
        <div className="max-w-5xl animate-pulse">
          <div className="aspect-[16/9] bg-muted rounded-gallery mb-8" />
          <div className="h-12 bg-muted rounded w-1/2 mb-4" />
          <div className="h-6 bg-muted rounded w-3/4" />
        </div>
      </MainLayout>
    );
  }

  if (!exhibition) {
    return (
      <MainLayout>
        <div className="max-w-5xl">
          <LocalizedLink
            to="/exhibitions"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('exhibitions.backToExhibitions')}
          </LocalizedLink>
          <p className="text-lg text-muted-foreground">{t('exhibitions.notFound')}</p>
        </div>
      </MainLayout>
    );
  }

  const title = localizedText(lang, 'exhibitions', exhibition, 'title');
  const description = localizedText(lang, 'exhibitions', exhibition, 'description');
  const venue = localizedText(lang, 'exhibitions', exhibition, 'venue');
  const location = localizedText(lang, 'exhibitions', exhibition, 'location');
  const dateRange = formatDateRange();

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <LocalizedLink
          to="/exhibitions"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t('exhibitions.backToExhibitions')}
        </LocalizedLink>

        {/* Two-Column Layout: Poster Left, Info Right */}
        <div className="grid md:grid-cols-2 gap-8 mb-16">
          {/* Left Column - Poster + Venue/Date */}
          <div className="space-y-4">
            <div className="gallery-card">
              <img
                src={exhibition.poster_url}
                alt={title}
                className="w-full h-auto"
              />
            </div>

            {/* Artworks Count, Venue and Date below poster */}
            <div className="space-y-3 pt-2">
              {(exhibition.artworks_count || sortedPhotos.length > 0) && (
                <div className="flex items-center gap-3">
                  <Palette className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <p className="text-muted-foreground">
                    {t('exhibitions.featuredCount', { count: exhibition.artworks_count || sortedPhotos.length })}
                  </p>
                </div>
              )}

              {(venue || location) && (
                <div className="flex items-start gap-3">
                  <MapPin className="w-5 h-5 mt-1 text-muted-foreground flex-shrink-0" />
                  <div>
                    {venue && <p className="font-medium text-foreground">{venue}</p>}
                    {location && <p className="text-muted-foreground">{location}</p>}
                  </div>
                </div>
              )}

              {dateRange && (
                <div className="flex items-center gap-3">
                  <Calendar className="w-5 h-5 text-muted-foreground flex-shrink-0" />
                  <p className="text-muted-foreground">{dateRange}</p>
                </div>
              )}
            </div>
          </div>

          {/* Right Column - Title, Description, Artworks Count */}
          <div className="flex flex-col justify-center space-y-6">
            <h1
              className="artwork-title text-3xl md:text-4xl leading-tight text-[#36454F]"
              style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
            >
              {title}
            </h1>

            {description && (
              <p className="text-muted-foreground leading-relaxed whitespace-pre-line">
                {description}
              </p>
            )}

            {exhibition.external_link && (
              <Button asChild className="w-full md:w-auto rounded-full px-8 py-6 text-base">
                <a href={exhibition.external_link} target="_blank" rel="noopener noreferrer">
                  {t('exhibitions.learnMore')}
                </a>
              </Button>
            )}
          </div>
        </div>

        {/* Exhibition Gallery */}
        {sortedPhotos.length > 0 && (
          <div className="border-t pt-16">
            <h2 className="artwork-title text-3xl mb-8">{t('exhibitions.installationView')}</h2>
            <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
              {sortedPhotos.map((photo, index) => (
                <div key={photo.id} className="gallery-card group">
                  <div
                    className="relative w-full bg-muted overflow-hidden rounded-gallery"
                    style={getAspectRatioStyle(photo.dimensions)}
                  >
                    <img
                      src={getThumbnailUrl(photo.image_url)}
                      alt={t('exhibitions.photoAlt', { title, number: index + 1 })}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

      </div>
    </MainLayout>
  );
};

export default ExhibitionDetail;
