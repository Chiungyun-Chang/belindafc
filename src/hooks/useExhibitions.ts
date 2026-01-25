import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface Exhibition {
  id: string;
  title: string;
  description: string | null;
  venue: string | null;
  location: string | null;
  start_date: string | null;
  end_date: string | null;
  poster_url: string;
  created_at: string;
  updated_at: string;
}

export const useExhibitions = () => {
  return useQuery({
    queryKey: ["exhibitions"],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exhibitions")
        .select("*")
        .not("poster_url", "is", null)  // 只顯示有海報的
        .neq("poster_url", "")          // 排除空字串
        .order("start_date", { ascending: false });

      if (error) throw error;
      return data as Exhibition[];
    },
  });
};

export const useExhibition = (id: string) => {
  return useQuery({
    queryKey: ["exhibition", id],
    queryFn: async () => {
      const { data, error } = await supabase
        .from("exhibitions")
        .select("*")
        .eq("id", id)
        .maybeSingle();

      if (error) throw error;
      return data as Exhibition | null;
    },
    enabled: !!id,
  });
};
