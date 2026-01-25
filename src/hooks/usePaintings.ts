import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Painting {
  id: string;
  title: string;
  description: string | null;
  medium: string | null;
  dimensions: string | null;
  year: number | null;
  image_url: string;
  created_at: string;
  updated_at: string;
}

export const usePaintings = () => {
  return useQuery({
    queryKey: ["paintings"],
    queryFn: async () => {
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

export const usePainting = (id: string) => {
  return useQuery({
    queryKey: ["painting", id],
    queryFn: async () => {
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
