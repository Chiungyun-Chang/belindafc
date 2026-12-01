import type { Language } from "@/i18n/locales";
import { readGallery, tursoEnabled } from "@/lib/gallery";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface ExhibitionPhoto {
  id: string;
  exhibition_id: string;
  image_url: string;
  dimensions: string | null;
  created_at: string;
}

export interface Exhibition {
  id: string;
  title: string;
  title_tw: string | null;
  description: string | null;
  description_tw: string | null;
  venue: string | null;
  venue_tw: string | null;
  location: string | null;
  location_tw: string | null;
  artworks_count: string | null;
  start_date: string | null;
  end_date: string | null;
  poster_url: string;
  external_link: string | null;
  country: string | null;
  created_at: string;
  updated_at: string;
  exhibition_photos: ExhibitionPhoto[];
}

export const useExhibitions = (lang?: Language, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ["exhibitions", lang ?? "originals"],
    queryFn: async () => {
      if (tursoEnabled) return readGallery<Exhibition[]>("exhibitions", undefined, lang);
      const { data, error } = await supabase
        .from("exhibitions")
        .select("*, exhibition_photos(*)")
        .not("poster_url", "is", null)  // 只顯示有海報的
        .neq("poster_url", "")          // 排除空字串
        .order("start_date", { ascending: false })
        .order("sort_order", { foreignTable: "exhibition_photos", ascending: true });

      if (error) throw error;
      return data as Exhibition[];
    },
  });
};

export const useExhibition = (id: string, lang?: Language) => {
  return useQuery({
    queryKey: ["exhibition", id, lang ?? "originals"],
    queryFn: async () => {
      if (tursoEnabled) return readGallery<Exhibition | null>("exhibitions", id, lang);
      const { data, error } = await supabase
        .from("exhibitions")
        .select("*, exhibition_photos(*)")
        .eq("id", id)
        .order("sort_order", { foreignTable: "exhibition_photos", ascending: true })
        .maybeSingle();

      if (error) throw error;
      return data as Exhibition | null;
    },
    enabled: !!id,
  });
};
