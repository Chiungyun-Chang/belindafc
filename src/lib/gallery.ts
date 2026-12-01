import { supabase } from "@/integrations/supabase/client";
import type { Language, TranslationLanguage } from "@/i18n/locales";

export const tursoEnabled = import.meta.env.VITE_GALLERY_DATABASE === "turso";
type Resource = "paintings" | "exhibitions" | "about";
type LocalizedResource = Resource | "interface";

function galleryUrl(resource: LocalizedResource, id?: string, lang?: Language, editTranslation = false) {
  const params = new URLSearchParams({ resource });
  if (id != null) params.set("id", String(id));
  if (lang) params.set("lang", lang);
  if (editTranslation) params.set("edit", "translation");
  return `/api/gallery?${params}`;
}

export class GalleryRequestError extends Error {
  constructor(public readonly status: number, message: string) {
    super(message);
  }
}

async function request<T>(url: string, options?: RequestInit): Promise<T> {
  const response = await fetch(url, options);
  if (!response.ok) {
    const failure = await response.json().catch(() => null);
    throw new GalleryRequestError(response.status, failure?.error || `Gallery request failed (${response.status})`);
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

export interface TranslationRecord {
  values: Record<string, string>;
  source: Record<string, [string, string]>;
  stale: string[];
  version: number;
}

export async function readTranslation(resource: LocalizedResource, id: string, lang: TranslationLanguage) {
  return request<TranslationRecord>(galleryUrl(resource, id, lang, true), { headers: await authHeaders() });
}

export async function saveTranslation(
  resource: LocalizedResource, id: string, lang: TranslationLanguage,
  patch: Pick<TranslationRecord, "source" | "version"> & { changes: Record<string, string> },
) {
  return request<TranslationRecord>(galleryUrl(resource, id, lang, true), {
    method: "PUT",
    headers: { ...await authHeaders(), "Content-Type": "application/json" },
    body: JSON.stringify(patch),
  });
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
