import MainLayout from "@/components/MainLayout";
import GalleryGrid from "@/components/GalleryGrid";
import { useExhibitions } from "@/hooks/useExhibitions";
import { useLanguage } from "@/i18n/LanguageContext";

const Exhibitions = () => {
  const { data: exhibitions, isLoading } = useExhibitions();
  const { t, lang } = useLanguage();

  const galleryItems = exhibitions?.map((ex) => ({
    id: ex.id,
    title: ex.title,
    image_url: ex.poster_url,
  })) || [];

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <h1 className="artwork-title text-5xl mb-8">{t('exhibitions.title')}</h1>
        <GalleryGrid
          items={galleryItems}
          basePath={`/${lang}/exhibitions`}
          isLoading={isLoading}
          aspectRatio="portrait"
        />
      </div>
    </MainLayout>
  );
};

export default Exhibitions;
