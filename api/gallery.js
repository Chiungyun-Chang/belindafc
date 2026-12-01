import { createClient } from "@libsql/client/web";
import { galleryHandler } from "../server/gallery.js";

const hostname = "belindas-artwork-mountainwater.aws-us-west-2.turso.io";
let client;

function getDatabase() {
  if (client) return client;
  const url = process.env.TURSO_DATABASE_URL || `libsql://${hostname}`;
  if (![`libsql://${hostname}`, `https://${hostname}`].includes(url.replace(/\/$/, ""))) {
    throw new Error("Unexpected gallery database");
  }
  if (!process.env.TURSO_AUTH_TOKEN) throw new Error("Missing database configuration");
  client = createClient({ url, authToken: process.env.TURSO_AUTH_TOKEN });
  return client;
}

async function verifySession(accessToken) {
  const key = process.env.SUPABASE_PUBLISHABLE_KEY || process.env.VITE_SUPABASE_PUBLISHABLE_KEY;
  if (!key) throw new Error("Missing authentication configuration");
  const response = await fetch("https://yyzamtgohndvxfikawwv.supabase.co/auth/v1/user", {
    headers: { apikey: key, Authorization: `Bearer ${accessToken}` },
    redirect: "error",
    signal: AbortSignal.timeout(8000),
  });
  if ([401, 403].includes(response.status)) return false;
  if (!response.ok) throw new Error("Authentication provider unavailable");
  const user = await response.json();
  return Boolean(user?.id && user.role === "authenticated" && user.app_metadata?.gallery_editor === true);
}

const handleGallery = galleryHandler(getDatabase, verifySession);

export default function gallery(req, res) {
  // The same deployment flag switches both the UI and server API during a cutover or rollback.
  if (process.env.VITE_GALLERY_DATABASE !== "turso") {
    res.setHeader("Cache-Control", "no-store");
    return res.status(404).json({ error: "Gallery API disabled" });
  }
  return handleGallery(req, res);
}
