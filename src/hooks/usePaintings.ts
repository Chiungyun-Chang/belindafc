import type { Language } from "@/i18n/locales";
import { readGallery, tursoEnabled } from "@/lib/gallery";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Painting {
  id: string;
  title: string;
  title_tw: string | null;
  description: string | null;
  description_tw: string | null;
  medium: string | null;
  medium_tw: string | null;
  dimensions: string | null;
  category: string | null;
  is_featured: boolean;
  year: number | null;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export const usePaintings = (lang?: Language, enabled = true) => {
  return useQuery({
    enabled,
    queryKey: ["paintings", lang ?? "originals"],
    queryFn: async () => {
      if (tursoEnabled) return readGallery<Painting[]>("paintings", undefined, lang);
      const { data, error } = await supabase
        .from("paintings")
        .select("*")
        .not("image_url", "is", null)  // 只顯示有圖片的
        .neq("image_url", "")          // 排除空字串
        .order("created_at", { ascending: false });

      if (error) throw error;
      return data as Painting[];
    },
  });
};

export const usePainting = (id: string, lang?: Language) => {
  return useQuery({
    queryKey: ["painting", id, lang ?? "originals"],
    queryFn: async () => {
      if (tursoEnabled) return readGallery<Painting | null>("paintings", id, lang);
      const { data, error } = await supabase
        .from("paintings")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Painting | null;
    },
    enabled: !!id,
  });
};
