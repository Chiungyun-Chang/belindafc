import MainLayout from "@/components/MainLayout";
import { usePaintings, Painting } from "@/hooks/usePaintings";
import { useMemo, useState, useEffect } from "react";
import { useLanguage } from "@/i18n/LanguageContext";
import { localizedText } from "@/i18n/catalog";
import { Link } from "react-router-dom";
import { getThumbnailUrl } from "@/utils/imageOptimization";

const CATEGORIES = [
  { id: "Featured", key: "home.categories.featured" },
  { id: "American Horizons", key: "home.categories.americanHorizons" },
  { id: "Echoes of Formosa", key: "home.categories.formosa" },
  { id: "Global Chronicles", key: "home.categories.globalChronicles" },
  { id: "Fragments of Life", key: "home.categories.fragmentsOfLife" },
  { id: "Master Studies", key: "home.categories.masterStudies" },
];

const Index = () => {
  const { data: paintings, isLoading } = usePaintings();
  const { lang, t } = useLanguage();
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
    if (selectedCategory === "Featured") return shuffledPaintings.filter(p => p.is_featured);
    return shuffledPaintings.filter(p => p.category === selectedCategory);
  }, [shuffledPaintings, selectedCategory]);

  // Get first featured painting for hero section (only when showing "All")
  const heroPainting = useMemo(() => {
    if (selectedCategory !== null) return null;
    return shuffledPaintings.find(p => p.is_featured) || null;
  }, [shuffledPaintings, selectedCategory]);

  // Get remaining paintings (excluding hero)
  const remainingPaintings = useMemo(() => {
    if (!heroPainting) return filteredPaintings;
    return filteredPaintings.filter(p => p.id !== heroPainting.id);
  }, [filteredPaintings, heroPainting]);

  return (
    <MainLayout>
      <div className="max-w-7xl mx-auto px-4 animate-fade-in space-y-12">

        {/* Category Filter - single row with smaller text */}
        <div className="flex flex-wrap justify-center gap-2 md:gap-3 mb-12">
          <button
            onClick={() => setSelectedCategory(null)}
            className={`px-3 py-1.5 text-xs md:text-sm uppercase tracking-wider transition-colors ${selectedCategory === null
              ? "bg-foreground text-background"
              : "bg-transparent text-muted-foreground hover:text-foreground border border-transparent hover:border-foreground"
              }`}
          >
            {t('home.all')}
          </button>
          {CATEGORIES.map((cat) => (
            <button
              key={cat.id}
              onClick={() => setSelectedCategory(cat.id)}
              className={`px-3 py-1.5 text-xs md:text-sm uppercase tracking-wider transition-colors ${selectedCategory === cat.id
                ? "bg-foreground text-background"
                : "bg-transparent text-muted-foreground hover:text-foreground border border-transparent hover:border-foreground"
                }`}
            >
              {t(cat.key)}
            </button>
          ))}
        </div>

        {/* Content */}
        {isLoading ? (
          <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
            {[1, 2, 3, 4, 5, 6].map((i) => (
              <div key={i} className="aspect-[3/4] bg-muted animate-pulse mb-4 break-inside-avoid" />
            ))}
          </div>
        ) : filteredPaintings.length > 0 ? (
          <>
            {/* Hero Featured Painting - Full Width (only when showing All) */}
            {heroPainting && (
              <div className="mb-8">
                <Link to={`/${lang}/work/${heroPainting.id}`} className="block relative overflow-hidden group">
                  <div className="w-full bg-gray-50">
                    <img
                      src={getThumbnailUrl(heroPainting.image_url)}
                      alt={localizedText(lang, 'paintings', heroPainting, 'title')}
                      className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
                      loading="eager"
                    />
                    <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10">
                      <h3
                        className={lang === 'tw' ? "text-xl tracking-widest mb-1" : "text-lg tracking-widest uppercase font-light mb-1"}
                        style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
                      >
                        {localizedText(lang, 'paintings', heroPainting, 'title')}
                      </h3>
                      <p className="text-sm font-light tracking-wide opacity-80">{heroPainting.year}</p>
                    </div>
                  </div>
                </Link>
              </div>
            )}

            {/* 3-Column Masonry for remaining paintings */}
            <div className="columns-1 md:columns-2 lg:columns-3 gap-4">
              {remainingPaintings.map((painting) => (
                <div key={painting.id} className="break-inside-avoid mb-4 group relative">
                  <Link to={`/${lang}/work/${painting.id}`} className="block relative overflow-hidden">
                    <div className="w-full bg-gray-50">
                      <img
                        src={getThumbnailUrl(painting.image_url)}
                        alt={localizedText(lang, 'paintings', painting, 'title')}
                        className="w-full h-auto transition-transform duration-700 group-hover:scale-105"
                        loading="lazy"
                      />
                      <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col items-center justify-center text-white p-4 text-center z-10">
                        <h3
                          className={lang === 'tw' ? "text-base tracking-widest mb-1" : "text-sm tracking-widest uppercase font-light mb-1"}
                          style={lang === 'tw' ? { fontFamily: '"Songti TC", "Noto Serif TC", serif' } : undefined}
                        >
                          {localizedText(lang, 'paintings', painting, 'title')}
                        </h3>
                        <p className="text-xs font-light tracking-wide opacity-80">{painting.year}</p>
                      </div>
                    </div>
                  </Link>
                </div>
              ))}
            </div>
          </>
        ) : (
          <div className="text-center py-20 text-muted-foreground">
            {t('home.empty')}
          </div>
        )}
      </div>
    </MainLayout>
  );
};

export default Index;
