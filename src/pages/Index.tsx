import MainLayout from "@/components/MainLayout";
import GalleryGrid from "@/components/GalleryGrid";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useMemo } from "react";
import { useLanguage } from "@/i18n/LanguageContext";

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

    // Sort items within each year by created_at desc
    Object.keys(groups).forEach((year) => {
      groups[year].sort((a, b) => new Date(b.created_at).getTime() - new Date(a.created_at).getTime());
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
            <div key={group.year} className="space-y-6">
              <h2 className="text-2xl font-light tracking-wider pl-1 border-l-2 border-primary/50">
                {group.year === "Other" ? "Other Works" : `${group.year} 年`}
              </h2>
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
