import { supabase } from "@/integrations/supabase/client";
import type { Language } from "@/i18n/locales";

export const tursoEnabled = import.meta.env.VITE_GALLERY_DATABASE === "turso";
type Resource = "paintings" | "exhibitions" | "about";
type LocalizedResource = Resource | "interface";

function galleryUrl(resource: LocalizedResource, id?: string, lang?: Language) {
  const params = new URLSearchParams({ resource });
  if (id != null) params.set("id", String(id));
  if (lang) params.set("lang", lang);
  return `/api/gallery?${params}`;
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    throw new Error(failure?.error || `Gallery request failed (${response.status})`);
  }
  return response.json();
}

async function authHeaders() {
  const { data, error } = await supabase.auth.getSession();
  if (error) throw error;
  if (!data.session) throw new Error("Sign in to edit the gallery.");
  return { Authorization: `Bearer ${data.session.access_token}` };
}

export function readGallery<T>(resource: Resource, id?: string, lang?: Language) {
  return request<T>(galleryUrl(resource, id, lang));
}

export async function readInterface(lang: Language) {
  const { data } = await request<{ data: Record<string, string> }>(galleryUrl("interface", undefined, lang));
  return data;
}

export async function writeGallery(
  resource: Resource,
  method: "POST" | "PUT" | "DELETE",
  id?: string,
  body?: object,
) {
  return request<{ id: string | number }>(galleryUrl(resource, id), {
    method,
    headers: { ...await authHeaders(), "Content-Type": "application/json" },
    body: body === undefined ? undefined : JSON.stringify(body),
  });
}
