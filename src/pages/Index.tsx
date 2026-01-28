import MainLayout from "@/components/MainLayout";
import GalleryGrid from "@/components/GalleryGrid";
import { usePaintings } from "@/hooks/usePaintings";
import { useMemo } from "react";
import { isLandscape } from "@/utils/dimensions";
import { useLanguage } from "@/i18n/LanguageContext";

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang } = useLanguage();

  const sortedPaintings = useMemo(() => {
    if (!paintings) return [];

    // Split into groups
    const landscape: typeof paintings = [];
    const portrait: typeof paintings = [];

    paintings.forEach((p) => {
      if (isLandscape(p.dimensions)) {
        landscape.push(p);
      } else {
        portrait.push(p);
      }
    });

    // Both groups are already sorted by date (New->Old) from the API query
    return [...landscape, ...portrait];
  }, [paintings]);

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in">
        <GalleryGrid
          items={sortedPaintings}
          basePath={`/${lang}/work`}
          isLoading={isLoading}
        />
      </div>
    </MainLayout>
  );
};

export default Index;
