import type { Language } from "@/i18n/locales";
import { readGallery, tursoEnabled } from "@/lib/gallery";
import { useQuery } from "@tanstack/react-query";
import { supabase } from "@/integrations/supabase/client";

export interface AboutContent {
    id: string;
    bio: string;
    bio_tw: string | null;
    artist_statement: string | null;
    artist_statement_tw: string | null;
    profile_image_url: string | null;
    created_at: string;
    updated_at: string;
}

export const useAbout = (lang?: Language, enabled = true) => {
    return useQuery({
        enabled,
        queryKey: ["about", lang ?? "originals"],
        queryFn: async () => {
            if (tursoEnabled) return readGallery<AboutContent | null>("about", undefined, lang);
            const { data, error } = await supabase
                .from("about")
                .select("*")
                .limit(1)
                .single();

            if (error && error.code !== "PGRST116") throw error; // PGRST116 = no rows returned
            return data as AboutContent | null;
        },
    });
};
