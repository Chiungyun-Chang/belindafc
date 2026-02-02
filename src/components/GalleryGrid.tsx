import { Link } from "react-router-dom";
import { getAspectRatioStyle } from "@/utils/dimensions";
import { getThumbnailUrl } from "@/utils/imageOptimization";

interface GalleryItem {
  id: string;
  title: string;
  image_url: string;
  dimensions?: string | null;
}

interface GalleryGridProps {
  items: GalleryItem[];
  basePath: string;
  isLoading?: boolean;
  aspectRatio?: "landscape" | "portrait" | "square";
}

const GalleryGrid = ({ items, basePath, isLoading, aspectRatio = "landscape" }: GalleryGridProps) => {

  const getFallbackClass = () => {
    switch (aspectRatio) {
      case "portrait": return "aspect-[7/11]";
      case "square": return "aspect-square";
      default: return "aspect-[5/4]";
    }
  };

  const fallbackClass = getFallbackClass();

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {[1, 2, 3, 4].map((i) => (
          <div
            key={i}
            className={`gallery-card ${fallbackClass} bg-muted animate-pulse`}
          />
        ))}
      </div>
    );
  }

  if (items.length === 0) {
    return (
      <div className="flex items-center justify-center h-64 text-muted-foreground">
        <p className="text-lg">No items to display yet.</p>
      </div>
    );
  }

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6 items-start">
      {items.map((item, index) => {
        // Use dynamic dimensions if available, otherwise use fallback class
        const dynamicStyle = item.dimensions ? getAspectRatioStyle(item.dimensions) : undefined;
        const containerClass = dynamicStyle
          ? "overflow-hidden bg-gray-100 w-full"
          : `${fallbackClass} overflow-hidden bg-gray-100`;

        return (
          <Link
            key={item.id}
            to={`${basePath}/${item.id}`}
            className="gallery-card group cursor-pointer block"
            style={{
              animationDelay: `${index * 0.1}s`,
            }}
          >
            <div
              className={containerClass}
              style={dynamicStyle}
            >
              <img
                src={getThumbnailUrl(item.image_url)}
                alt={item.title}
                className="w-full h-full object-cover transition-transform duration-500 group-hover:scale-105"
                loading="lazy"
              />
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default GalleryGrid;

