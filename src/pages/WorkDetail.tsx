import { useParams } from "react-router-dom";
import { ArrowLeft } from "lucide-react";
import MainLayout from "@/components/MainLayout";
import { usePainting } from "@/hooks/usePaintings";
import { Button } from "@/components/ui/button";
import { useLanguage } from "@/i18n/LanguageContext";
import { localizedText } from "@/i18n/catalog";
import LocalizedLink from "@/components/LocalizedLink";
import { getFullSizeUrl } from "@/utils/imageOptimization";

const WorkDetail = () => {
  const { id } = useParams<{ id: string }>();
  const { data: painting, isLoading } = usePainting(id || "");
  const { t, lang } = useLanguage();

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
            <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
            {t('work.backToWork')}
          </LocalizedLink>
          <p className="text-lg text-muted-foreground">{t('work.notFound')}</p>
        </div>
      </MainLayout>
    );
  }

  const title = localizedText(lang, 'paintings', painting, 'title');
  const description = localizedText(lang, 'paintings', painting, 'description');
  const medium = localizedText(lang, 'paintings', painting, 'medium');

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <LocalizedLink
          to="/"
          className="inline-flex items-center gap-2 text-muted-foreground hover:text-foreground transition-colors mb-8"
        >
          <ArrowLeft className="w-4 h-4 rtl:rotate-180" />
          {t('work.backToWork')}
        </LocalizedLink>

        {/* Artwork Image - Full Width */}
        <div className="mb-8">
          <img
            src={getFullSizeUrl(painting.image_url)}
            alt={title}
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
              {title}
            </h1>
            {description && (
              <p className="text-muted-foreground leading-relaxed text-lg">
                {description}
              </p>
            )}
          </div>

          <div className="space-y-4">
            {medium && (
              <p className="text-muted-foreground">{medium}</p>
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
