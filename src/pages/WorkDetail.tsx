import { useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import MainLayout from "@/components/MainLayout";
import { usePainting } from "@/hooks/usePaintings";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import LocalizedLink from "@/components/LocalizedLink";
import { getFullSizeUrl } from "@/utils/imageOptimization";

const WorkDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: painting, isLoading } = usePainting(id || "");
  const { t, lang } = useLanguage();

  // Get bilingual content
  const getTitle = () => lang === 'tw' ? (painting?.title_tw || painting?.title) : painting?.title;
  const getDescription = () => lang === 'tw' ? (painting?.description_tw || painting?.description) : painting?.description;
  const getMedium = () => lang === 'tw' ? (painting?.medium_tw || painting?.medium) : painting?.medium;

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

  if (!painting) {
    return (
      <MainLayout>
        <div className="max-w-5xl">
          <LocalizedLink
            to="/"
            className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
          >
            <ArrowLeft className="w-4 h-4" />
            {t('work.backToWork')}
          </LocalizedLink>
          <p className="text-lg text-muted-foreground">Painting not found.</p>
        </div>
      </MainLayout>
    );
  }

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <LocalizedLink
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4" />
          {t('work.backToWork')}
        </LocalizedLink>

        {/* Artwork Image - Full Width */}
        <div className="mb-8">
          <img
            src={getFullSizeUrl(painting.image_url)}
            alt={getTitle() || ''}
            className="w-full h-auto"
          />
        </div>

        {/* Artwork Details */}
        <div className="grid md:grid-cols-2 gap-8">
          <div>
            <h1
              className="artwork-title text-5xl mb-6"
              style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
            >
              {getTitle()}
            </h1>
            {getDescription() && (
              <p className="text-muted-foreground leading-relaxed text-lg">
                {getDescription()}
              </p>
            )}
          </div>

          <div className="space-y-4">
            {getMedium() && (
              <p className="text-muted-foreground">{getMedium()}</p>
            )}
            {painting.dimensions && (
              <p className="text-muted-foreground">{painting.dimensions}</p>
            )}
            {painting.year && (
              <p className="text-muted-foreground">{painting.year}</p>
            )}

            <LocalizedLink to="/contact">
              <Button className="mt-6 rounded-full px-8 py-6 text-base">
                {t('work.inquire')}
              </Button>
            </LocalizedLink>
          </div>
        </div>

        {/* Contact Message */}
        <div className="mt-16 pt-8 border-t border-border text-center">
          <p className="text-muted-foreground text-lg leading-relaxed max-w-2xl mx-auto font-serif">
            {t('work.contactMessage')}
          </p>
        </div>
      </div>
    </MainLayout>
  );
};

export default WorkDetail;
