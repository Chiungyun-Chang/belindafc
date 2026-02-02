import MainLayout from "@/components/MainLayout";
import GalleryGrid from "@/components/GalleryGrid";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useMemo } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { isLandscape } from "@/utils/dimensions";

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang } = useLanguage();

  const groupedPaintings = useMemo(() => {
    if (!paintings) return [];

    const groups: Record<string, Painting[]> = {};

    paintings.forEach((p) => {
      const year = p.year ? p.year.toString() : "Other";
      if (!groups[year]) {
        groups[year] = [];
      }
      groups[year].push(p);
    });

    // Sort items within each year:
    // 1. Landscape first
    // 2. Then by created_at desc (newest first)
    Object.keys(groups).forEach((year) => {
      groups[year].sort((a, b) => {
        const aIsLandscape = isLandscape(a.dimensions);
        const bIsLandscape = isLandscape(b.dimensions);

        // Priority to Landscape
        if (aIsLandscape && !bIsLandscape) return -1;
        if (!aIsLandscape && bIsLandscape) return 1;

        // Secondary sort by date
        return new Date(b.created_at).getTime() - new Date(a.created_at).getTime();
      });
    });

    // Return array of groups sorted by year desc
    return Object.entries(groups)
      .sort((a, b) => {
        if (a[0] === "Other") return 1;
        if (b[0] === "Other") return -1;
        return Number(b[0]) - Number(a[0]);
      })
      .map(([year, items]) => ({
        year,
        items
      }));
  }, [paintings]);

  return (
    <MainLayout>
      <div className="max-w-5xl animate-fade-in space-y-12">
        {isLoading ? (
          <GalleryGrid items={[]} basePath={`/${lang}/work`} isLoading={true} />
        ) : (
          groupedPaintings.map((group) => (
            <div key={group.year} className="space-y-8">
              <div className="relative flex items-center justify-center py-4">
                <div className="absolute inset-0 flex items-center">
                  <span className="w-full border-t border-muted"></span>
                </div>
                <div className="relative bg-background px-4 text-center">
                  <span className="text-3xl font-light tracking-[0.2em] text-foreground/80">
                    {group.year === "Other" ? "Others" : group.year}
                  </span>
                </div>
              </div>
              <GalleryGrid
                items={group.items}
                basePath={`/${lang}/work`}
                isLoading={false}
              />
            </div>
          ))
        )}
        {!isLoading && groupedPaintings.length === 0 && (
          <div className="text-center py-12 text-muted-foreground">
            No paintings found.
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Index;
