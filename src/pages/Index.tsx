import MainLayout from "@/components/MainLayout";
import GalleryGrid from "@/components/GalleryGrid";
import { usePaintings } from "@/hooks/usePaintings";
import { useMemo } from "react";
import { getAspectRatioStyle } from "@/utils/dimensions";

const isLandscape = (dimensions: string | null): boolean => {
  if (!dimensions) return false;
  /* 
   * Regex must match the one in `src/utils/dimensions.ts`
   * Now includes the special asterisk '∗' (U+2217) found in user data.
   */
  const match = dimensions.match(/(\d+\.?\d*)\s*[\*xX∗]\s*(\d+\.?\d*)/);
  if (match) {
    const height = parseFloat(match[1]);
    const width = parseFloat(match[2]);
    // If Width > Height -> Landscape (or at least wider than tall)
    return width > height;
  }
  return false;
};

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();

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
          basePath="/work"
          isLoading={isLoading}
        />
      </div>
    </MainLayout>
  );
};

export default Index;
