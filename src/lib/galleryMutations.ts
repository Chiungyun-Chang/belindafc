import type { PaintingFormData } from "@/components/admin/PaintingForm";
import type { ExhibitionFormData } from "@/components/admin/ExhibitionForm";
import type { AboutFormData } from "@/components/admin/AboutForm";
import { supabase } from "@/integrations/supabase/client";
import { tursoEnabled, writeGallery } from "./gallery";

export async function savePainting(data: PaintingFormData, id?: string) {
  const fields = {
    title: data.title,
    title_tw: data.title_tw || null,
    description: data.description || null,
    description_tw: data.description_tw || null,
    medium: data.medium || null,
    medium_tw: data.medium_tw || null,
    dimensions: data.dimensions || null,
    year: data.year,
    image_url: data.image_url,
    category: data.category || null,
    is_featured: data.is_featured,
  };
  if (tursoEnabled) {
    await writeGallery("paintings", id == null ? "POST" : "PUT", id, fields);
    return;
  }

  const paintings = supabase.from("paintings");
  const { error } = id == null
    ? await paintings.insert(fields)
    : await paintings.update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

export async function saveExhibition(data: ExhibitionFormData, id?: string) {
  const fields = {
    title: data.title,
    title_tw: data.title_tw || null,
    description: data.description || null,
    description_tw: data.description_tw || null,
    venue: data.venue || null,
    venue_tw: data.venue_tw || null,
    location: data.location || null,
    location_tw: data.location_tw || null,
    start_date: data.start_date || null,
    end_date: data.end_date || null,
    poster_url: data.poster_url,
    external_link: data.external_link || null,
    country: data.country || "USA",
    artworks_count: data.artworks_count || null,
  };
  const photos = data.photos.map(photo => ({
    image_url: photo.image_url,
    dimensions: photo.dimensions || null,
  }));

  if (tursoEnabled) {
    await writeGallery("exhibitions", id == null ? "POST" : "PUT", id, { ...fields, photos });
    return;
  }

  const exhibitions = supabase.from("exhibitions");
  let exhibitionId = id;
  if (id == null) {
    const { data: inserted, error } = await exhibitions.insert(fields).select("id").single();
    if (error) throw error;
    exhibitionId = inserted.id;
  } else {
    const { error } = await exhibitions.update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id);
    if (error) throw error;
  }

  const { error: deleteError } = await supabase.from("exhibition_photos").delete().eq("exhibition_id", exhibitionId);
  if (deleteError) throw deleteError;
  if (photos.length) {
    const { error } = await supabase.from("exhibition_photos").insert(
      photos.map((photo, sort_order) => ({ ...photo, exhibition_id: exhibitionId, sort_order })),
    );
    if (error) throw error;
  }
}

export async function saveAbout(data: AboutFormData, id?: string) {
  const fields = {
    bio: data.bio,
    bio_tw: data.bio_tw || null,
    artist_statement: data.artist_statement || null,
    artist_statement_tw: data.artist_statement_tw || null,
    profile_image_url: data.profile_image_url || null,
  };
  if (tursoEnabled) {
    await writeGallery("about", id == null ? "POST" : "PUT", id, fields);
    return;
  }
  const about = supabase.from("about");
  const { error } = id == null
    ? await about.insert(fields)
    : await about.update({ ...fields, updated_at: new Date().toISOString() }).eq("id", id);
  if (error) throw error;
}

export async function deleteGalleryItem(resource: "paintings" | "exhibitions", id: string) {
  if (tursoEnabled) {
    await writeGallery(resource, "DELETE", id);
    return;
  }
  const { error } = await supabase.from(resource).delete().eq("id", id);
  if (error) throw error;
}
