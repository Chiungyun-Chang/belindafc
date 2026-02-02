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

    // Sort each group by year (newest first), then by created_at for same year
    const sortByYear = (a: typeof paintings[0], b: typeof paintings[0]) => {
      const yearA = a.year ?? 0;
      const yearB = b.year ?? 0;
      if (yearB !== yearA) {
        return yearB - yearA; // Newest year first
      }
      // Same year: sort by created_at (newest first)
      return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
    };

    landscape.sort(sortByYear);
    portrait.sort(sortByYear);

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
