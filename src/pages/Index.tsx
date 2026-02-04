import MainLayout from "@/components/MainLayout";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useMemo, useState, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Link } from "react-router-dom";
import { getThumbnailUrl } from "@/utils/imageOptimization";
import { getAspectRatioStyle } from "@/utils/dimensions";

const CATEGORIES = [
  { id: "American Horizons", label: "American Horizons 美洲遠征", short_tw: "美洲遠征" },
  { id: "Echoes of Formosa", label: "Echoes of Formosa 福爾摩沙之歌", short_tw: "福爾摩沙之歌" },
  { id: "Global Chronicles", label: "Global Chronicles 環球旅誌", short_tw: "環球旅誌" },
  { id: "Fragments of Life", label: "Fragments of Life 生命瞬間", short_tw: "生命瞬間" },
  { id: "Master Studies", label: "Master Studies 致敬經典", short_tw: "致敬經典" },
];

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [shuffledPaintings, setShuffledPaintings] = useState<Painting[]>([]);

  // Shuffle paintings on load
  useEffect(() => {
    if (paintings) {
      const shuffled = [...paintings].sort(() => Math.random() - 0.5);
      setShuffledPaintings(shuffled);
    }
  }, [paintings]);

  // Filter paintings
  const filteredPaintings = useMemo(() => {
    if (!selectedCategory) return shuffledPaintings;
    return shuffledPaintings.filter(p => p.category === selectedCategory);
  }, [shuffledPaintings, selectedCategory]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 animate-fade-in space-y-12">

        {/* Category Filter */}
        <div className="flex flex-wrap justify-center gap-4 mb-12">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-4 py-2 text-sm uppercase tracking-widest transition-colors ${selectedCategory === null
              ? "bg-foreground text-background"
              : "bg-transparent text-muted-foreground hover:text-foreground border border-transparent hover:border-foreground"
              }`}
          >
            All
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-4 py-2 text-sm uppercase tracking-widest transition-colors ${selectedCategory === cat.id
                ? "bg-foreground text-background"
                : "bg-transparent text-muted-foreground hover:text-foreground border border-transparent hover:border-foreground"
                }`}
            >
              {lang === 'tw' ? cat.short_tw : cat.id}
            </button>
          ))}
        </div>

        {/* Masonry Grid */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[3/4] bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredPaintings.length > 0 ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4 auto-rows-min grid-flow-dense">
            {filteredPaintings.map((painting) => (
              <div
                key={painting.id}
                className={`relative group overflow-hidden bg-gray-50
                  ${painting.is_featured ? 'md:col-span-2 md:row-span-2' : 'col-span-1 row-span-1'}
                `}
              >
                <Link to={`/${lang}/work/${painting.id}`} className="block w-full h-full relative">
                  {/* Aspect Ratio Container: 
                      For non-featured, we use padding-bottom based on dimensions. 
                      For featured (square 2x2 grid), we might want to fill the cell.
                      However, 'grid-flow-dense' cells usually have fixed height or aspect ratio.
                      To keep it simple and responsive:
                      - Non-featured: maintain their natural aspect ratio.
                      - Featured: effectively 4x area.
                      
                      Actually, CSS Grid cells don't automatically respect content aspect ratio if we want a strict grid.
                      If we want a strict "Art Gallery Grid" where cells align:
                      We should probably enforce an aspect ratio on cells or let the grid define height.
                      
                      Strategy:
                      Use standard aspect ratio for basic items (e.g., square or 3:4).
                      Let's try sticking to the "Masonry-like" feel but aligned to grid.
                      
                      If we use `style={{ paddingBottom: ... }}` it mimics the image ratio.
                      But grid cells need to lineup.
                      
                      Better approach for "Artistic Grid":
                      Let's make all base cells square (aspect-square) or standard portrait.
                      And featured cells 2x2 square.
                      BUT user's paintings have varied dimensions.
                      
                      If we use `grid-flow-dense` with varied aspect ratios, it becomes complex without `grid-auto-rows` and `span` calculation.
                      
                      Compromise:
                      Use `object-cover` and enforce cell aspect ratios.
                      Small items: `aspect-[3/4]` (Portrait) or `aspect-square`.
                      Featured items: `aspect-square` or `aspect-[3/2]`?
                      
                      Let's try enforcing `aspect-[3/4]` for standard items and `aspect-[6/4]` or similar for big ones?
                      Or just `h-full` if the grid row height is fixed.
                      
                      Let's assume "Artistic Grid" usually implies `object-cover` filling the cell.
                      I will set base items to `aspect-[4/5]` (common portrait) and featured to covers 2x2.
                      
                      Wait, if I use `aspect-ratio` on the container, the grid will respect it.
                  */}
                  <div className={`w-full h-full ${painting.is_featured ? 'aspect-square md:aspect-auto' : 'aspect-[4/5]'}`}>
                    <img
                      src={getThumbnailUrl(painting.image_url)}
                      alt={painting.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                      loading="lazy"
                    />
                  </div>

                  {/* Hover Overlay Caption */}
                  <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10">
                    {lang === 'en' ? (
                      <h3 className="text-sm tracking-widest uppercase font-light mb-1">
                        {painting.title}
                      </h3>
                    ) : (
                      painting.title_tw && (
                        <h3
                          className="text-base tracking-widest mb-1"
                          style={{ fontFamily: '"Songti TC", "Noto Serif TC", serif' }}
                        >
                          {painting.title_tw}
                        </h3>
                      )
                    )}

                    <p className="text-xs font-light tracking-wide opacity-80">
                      {painting.year}
                    </p>
                  </div>
                </Link>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            No paintings found in this category.
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Index;
