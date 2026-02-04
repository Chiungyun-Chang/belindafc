import MainLayout from "@/components/MainLayout";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useMemo, useState, useEffect, useRef } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { Link } from "react-router-dom";
import { getThumbnailUrl } from "@/utils/imageOptimization";
import { getAspectRatio } from "@/utils/dimensions";

const CATEGORIES = [
  { id: "American Horizons", label: "American Horizons 美洲遠征", short_tw: "美洲遠征" },
  { id: "Echoes of Formosa", label: "Echoes of Formosa 福爾摩沙之歌", short_tw: "福爾摩沙之歌" },
  { id: "Global Chronicles", label: "Global Chronicles 環球旅誌", short_tw: "環球旅誌" },
  { id: "Fragments of Life", label: "Fragments of Life 生命瞬間", short_tw: "生命瞬間" },
  { id: "Master Studies", label: "Master Studies 致敬經典", short_tw: "致敬經典" },
  { id: "Featured", label: "Featured Work 精選作品", short_tw: "精選作品" },
];

const ROW_HEIGHT = 10; // px
const GAP = 16; // px (gap-4)

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [shuffledPaintings, setShuffledPaintings] = useState<Painting[]>([]);

  // Row span calculation state
  const gridRef = useRef<HTMLDivElement>(null);
  const [rowSpans, setRowSpans] = useState<Record<string, number>>({});
  const [colCount, setColCount] = useState(1);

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
    if (selectedCategory === "Featured") return shuffledPaintings.filter(p => p.is_featured);
    return shuffledPaintings.filter(p => p.category === selectedCategory);
  }, [shuffledPaintings, selectedCategory]);

  const isFeaturedFilter = selectedCategory === "Featured";

  // Calculate grid Layout
  useEffect(() => {
    if (isFeaturedFilter) return; // Don't calculate for simple masonry view

    const calculateSpans = () => {
      if (!gridRef.current) return;
      const containerWidth = gridRef.current.clientWidth;

      // Determine columns based on breakpoints matching Tailwind
      let cols = 1;
      // Use 12-column grid for refined mosaic on desktop
      if (containerWidth >= 1024) cols = 12;     // lg
      else if (containerWidth >= 768) cols = 6;  // md (6 cols allows 4/2 split easily)

      setColCount(cols);

      const newRowSpans: Record<string, number> = {};

      // Calculate unit width (width of a 1-col span)
      // Total Width = (Cols * Unit) + ((Cols - 1) * GAP)
      // Unit = (Total - (Cols-1)*Gap) / Cols
      const unitWidth = (containerWidth - (cols - 1) * GAP) / cols;

      filteredPaintings.forEach(painting => {
        // Determine column span
        let colSpan = 1;
        const ratio = getAspectRatio(painting.dimensions);
        const isPortrait = ratio < 0.85; // Taller than wide (e.g. 3/4 = 0.75)
        const isLandscape = ratio > 1.15; // Wider than tall

        if (cols >= 12) {
          // Desktop: 12 Cols
          // Featured: 6 (1.5x of Normal 4)
          // Normal (Landscape/Square): 4 (3 items per row)
          // Portrait (Vertical): 2 (Gap filler)

          if (painting.is_featured) {
            colSpan = 6;
          } else if (isPortrait) {
            colSpan = 2; // Fill gaps
          } else {
            colSpan = 4; // Standard
          }

        } else if (cols >= 6) {
          // Tablet: 6 Cols
          // Featured: 4 (2/3 width)
          // Normal: 3 (1/2 width)
          // Portrait: 2 (1/3 width) - fits into gaps? Or just 3?
          // Let's try: Feat=4, Land=3, Port=2? 
          // 2x3=6, 3x2=6, 4+2=6.
          if (painting.is_featured) {
            colSpan = 4;
          } else if (isPortrait) {
            colSpan = 2;
          } else {
            colSpan = 3;
          }
        } else {
          colSpan = 1; // Mobile
        }

        // Calculate Pixel Width of item
        const itemWidth = (unitWidth * colSpan) + (GAP * (colSpan - 1));

        // Calculate Height based on Aspect Ratio
        const itemHeight = itemWidth / ratio;

        // Calculate Row Span
        const span = Math.ceil((itemHeight + GAP) / (ROW_HEIGHT + GAP));
        newRowSpans[painting.id] = span;
      });

      setRowSpans(newRowSpans);
    };

    calculateSpans();
    window.addEventListener('resize', calculateSpans);
    return () => window.removeEventListener('resize', calculateSpans);
  }, [filteredPaintings, isFeaturedFilter]);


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

        {/* Content */}
        {isLoading ? (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[3/4] bg-muted animate-pulse" />
            ))}
          </div>
        ) : filteredPaintings.length > 0 ? (
          isFeaturedFilter ? (
            /* Featured Filter: Ordinary Masonry (Waterfall) */
            <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
              {filteredPaintings.map((painting) => (
                <div key={painting.id} className="break-inside-avoid mb-4 group relative">
                  <Link to={`/${lang}/work/${painting.id}`} className="block relative overflow-hidden">
                    <div
                      className="w-full bg-gray-50"
                    // Use padding hack fallback for masonry (since it relies on natural height)
                    // Or just let img natural height dictate.
                    // Masonry expects content to have height.
                    >
                      <img
                        src={getThumbnailUrl(painting.image_url)}
                        alt={painting.title}
                        className="w-full h-auto object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10">
                        {lang === 'en' ? (
                          <h3 className="text-sm tracking-widest uppercase font-light mb-1">{painting.title}</h3>
                        ) : (
                          painting.title_tw && (
                            <h3 className="text-base tracking-widest mb-1" style={{ fontFamily: '"Songti TC", "Noto Serif TC", serif' }}>{painting.title_tw}</h3>
                          )
                        )}
                        <p className="text-xs font-light tracking-wide opacity-80">{painting.year}</p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          ) : (
            /* 12-Column Mosaic Grid */
            <div
              ref={gridRef}
              className="grid gap-4 grid-flow-dense"
              style={{
                gridTemplateColumns: colCount === 12 ? 'repeat(12, 1fr)' : (colCount === 6 ? 'repeat(6, 1fr)' : '1fr'),
                gridAutoRows: `${ROW_HEIGHT}px`
              }}
            >
              {filteredPaintings.map((painting) => {
                const isFeat = painting.is_featured;
                const ratio = getAspectRatio(painting.dimensions);
                const isPortrait = ratio < 0.85;

                // Determine col span matching logic
                let spanClass = 'col-span-1';

                if (colCount >= 12) {
                  if (isFeat) spanClass = 'col-span-6';
                  else if (isPortrait) spanClass = 'col-span-2';
                  else spanClass = 'col-span-4';
                } else if (colCount >= 6) {
                  if (isFeat) spanClass = 'col-span-4';
                  else if (isPortrait) spanClass = 'col-span-2';
                  else spanClass = 'col-span-3';
                }

                return (
                  <div
                    key={painting.id}
                    className={`relative group overflow-hidden bg-gray-50 ${spanClass}`}
                    style={{
                      gridRowEnd: `span ${rowSpans[painting.id] || 20}`
                    }}
                  >
                    <Link to={`/${lang}/work/${painting.id}`} className="block w-full h-full relative">
                      <img
                        src={getThumbnailUrl(painting.image_url)}
                        alt={painting.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />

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
                );
              })}
            </div>
          )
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
