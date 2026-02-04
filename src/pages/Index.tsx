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
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4 space-y-4">
            {filteredPaintings.map((painting) => (
              <div key={painting.id} className="break-inside-avoid mb-4 group relative">
                <Link to={`/${lang}/work/${painting.id}`} className="block relative overflow-hidden">
                  <div
                    className="w-full bg-gray-50"
                    style={painting.dimensions ? getAspectRatioStyle(painting.dimensions) : undefined}
                  >
                    <img
                      src={getThumbnailUrl(painting.image_url)}
                      alt={painting.title}
                      className="absolute inset-0 w-full h-full object-cover transition-transform duration-700"
                      loading="lazy"
                    />

                    {/* Hover Overlay Caption */}
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center">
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

                      {/* Fallback if no TW title in TW mode, show EN? User said "Only EN in EN, Only TW in TW". 
                          If TW is missing, showing nothing might be confusing, but I will stick to request. 
                          Actually let's show EN as fallback if TW is missing but user asked for strict separation.
                          I will follow strict separation but ensure Year is shown. */}

                      <p className="text-xs font-light tracking-wide opacity-80">
                        {painting.year}
                      </p>
                    </div>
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
