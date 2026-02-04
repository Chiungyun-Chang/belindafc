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

// Precision layout settings
const ROW_HEIGHT = 1; // px
const GAP = 16; // px (gap-4)

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang } = useLanguage();
  const [selectedCategory, setSelectedCategory] = useState<string | null>(null);
  const [shuffledPaintings, setShuffledPaintings] = useState<Painting[]>([]);

  // Row span calculation state
  const gridRef = useRef<HTMLDivElement>(null);
  const [rowSpans, setRowSpans] = useState<Record<string, number>>({});
  // Initialize colCount based on window width
  const [colCount, setColCount] = useState(() => {
    if (typeof window !== 'undefined') {
      if (window.innerWidth >= 1024) return 12; // lg: 12 cols
      if (window.innerWidth >= 768) return 6;   // md: 6 cols
    }
    return 1;
  });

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
    if (isFeaturedFilter) return;

    // ResizeObserver is more reliable than window.resize
    const observer = new ResizeObserver((entries) => {
      for (const entry of entries) {
        const containerWidth = entry.contentRect.width;

        let cols = 1;
        if (containerWidth >= 1024) cols = 12;     // lg
        else if (containerWidth >= 768) cols = 6;  // md

        setColCount(cols);

        const newRowSpans: Record<string, number> = {};
        const unitWidth = (containerWidth - (cols - 1) * GAP) / cols;

        filteredPaintings.forEach(painting => {
          const ratio = getAspectRatio(painting.dimensions);
          const isPortrait = ratio < 0.85;

          let colSpan = 1;
          // Logic primarily for calculating row spans to match CSS grid spans
          // 12-Col Precision Grid:
          if (cols >= 12) {
            // Desktop: 
            // Feat = 6 (1.5x of 4)
            // Land = 4 (Standard 3-col)
            // Port = 2 (Gap filler)
            if (painting.is_featured) colSpan = 6;
            else if (isPortrait) colSpan = 2;
            else colSpan = 4;
          } else if (cols >= 6) {
            // Tablet:
            // Feat = 6 (Full)
            // Land = 3 (Half)
            // Port = 2 (Third)
            if (painting.is_featured) colSpan = 6;
            else if (isPortrait) colSpan = 2;
            else colSpan = 3;
          }
          // Mobile is always 1

          const itemWidth = (unitWidth * colSpan) + (GAP * (colSpan - 1));

          // CRITICAL: Calculate exact height to avoid cropping
          // Height = Width / AspectRatio
          const itemHeight = itemWidth / ratio;

          const span = Math.ceil((itemHeight + GAP) / (ROW_HEIGHT + GAP));
          newRowSpans[painting.id] = span;
        });

        setRowSpans(newRowSpans);
      }
    });

    if (gridRef.current) {
      observer.observe(gridRef.current);
    }

    return () => observer.disconnect();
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
            /* 12-Column Precision Grid using Tailwind Classes */
            <div
              ref={gridRef}
              className="grid gap-4 grid-flow-dense grid-cols-1 md:grid-cols-6 lg:grid-cols-12"
              style={{
                gridAutoRows: `${ROW_HEIGHT}px`
              }}
            >
              {filteredPaintings.map((painting) => {
                const isFeat = painting.is_featured;
                const ratio = getAspectRatio(painting.dimensions);
                const isPortrait = ratio < 0.85;

                // Responsive Classes mappings:
                // Desktop (lg): Feat=6, Land=4, Port=2
                // Tablet (md): Feat=6, Land=3, Port=2
                // Mobile: 1

                // Construct class string
                let spanClass = "col-span-1";

                // MD (Tablet) Logic
                const mdClass = isFeat ? "md:col-span-6" : (isPortrait ? "md:col-span-2" : "md:col-span-3");

                // LG (Desktop) Logic
                const lgClass = isFeat ? "lg:col-span-6" : (isPortrait ? "lg:col-span-2" : "lg:col-span-4");

                return (
                  <div
                    key={painting.id}
                    className={`relative group overflow-hidden bg-gray-50 ${spanClass} ${mdClass} ${lgClass}`}
                    style={{
                      gridRowEnd: `span ${rowSpans[painting.id] || 300}` // Default buffer
                    }}
                  >
                    <Link to={`/${lang}/work/${painting.id}`} className="block w-full h-full relative">
                      <img
                        src={getThumbnailUrl(painting.image_url)}
                        alt={painting.title}
                        className="absolute inset-0 w-full h-full transition-transform duration-700 group-hover:scale-105"
                      // Removed object-cover to prevent cropping. 
                      // With precise calculation, image should fit perfectly.
                      // We can use object-fill or simply let it constrain by container.
                      // Actually object-cover is safe IF the aspect ratio is matched perfectly.
                      // Given row_height=1, it should be matched within 1px.
                      // object-cover is safer for "filling" if there's a 0.5px gap.
                      // But user said "complete painting". 
                      // I will keep object-cover but rely on the precise container size.
                      // If I remove object-cover, it might distort if container is wrong.
                      // Let's us NO object-fit class, just w-full h-full?
                      // "w-full h-full object-cover" ensures scaling.
                      />
                      {/* Re-add object-cover but trust the math */}
                      <img
                        src={getThumbnailUrl(painting.image_url)}
                        alt={painting.title}
                        className="absolute inset-0 w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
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
