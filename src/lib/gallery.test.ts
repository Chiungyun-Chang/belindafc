import { afterEach, beforeEach, describe, expect, it, vi } from "vitest";

const { getSession, from } = vi.hoisted(() => ({ getSession: vi.fn(), from: vi.fn() }));
vi.mock("@/integrations/supabase/client", () => ({ supabase: { auth: { getSession }, from } }));

describe("Turso gallery transport", () => {
  const fetchMock = vi.fn<typeof fetch>();

  beforeEach(() => {
    vi.resetModules();
    vi.stubEnv("VITE_GALLERY_DATABASE", "turso");
    vi.stubGlobal("fetch", fetchMock);
    fetchMock.mockResolvedValue(Response.json({ id: "exhibition-1" }));
  });

  afterEach(() => {
    vi.unstubAllGlobals();
    vi.unstubAllEnvs();
    vi.clearAllMocks();
  });

  it("uses the same-origin gallery API for public reads without using the admin session", async () => {
    const { readGallery } = await import("./gallery");
    await readGallery("paintings", "5&extra=1");
    expect(fetchMock).toHaveBeenCalledWith("/api/gallery?resource=paintings&id=5%26extra%3D1", undefined);
    expect(getSession).not.toHaveBeenCalled();
  });

  it("loads the selected language for both gallery content and interface text", async () => {
    const { readGallery, readInterface } = await import("./gallery");
    await readGallery("paintings", "12", "de");
    fetchMock.mockResolvedValue(Response.json({ data: { "nav.work": "Werk" } }));
    await expect(readInterface("de")).resolves.toEqual({ "nav.work": "Werk" });
    expect(fetchMock.mock.calls.map(([url]) => url)).toEqual([
      "/api/gallery?resource=paintings&id=12&lang=de", "/api/gallery?resource=interface&lang=de",
    ]);
    expect(getSession).not.toHaveBeenCalled();
  });

  it("sends the exhibition and its ordered photos in a single authenticated request", async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: "test-session" } } });
    const { saveExhibition } = await import("./galleryMutations");
    await saveExhibition({
      title: "Summer", title_tw: "", description: "", description_tw: "", venue: "", venue_tw: "",
      location: "", location_tw: "", start_date: "", end_date: "", poster_url: "/poster",
      external_link: "", country: "", artworks_count: "", photos: [
        { image_url: "/one", dimensions: "" }, { image_url: "/two", dimensions: "10x20" },
      ],
    }, "exhibition-1");

    expect(fetchMock).toHaveBeenCalledTimes(1);
    const [url, request] = fetchMock.mock.calls[0];
    expect(url).toBe("/api/gallery?resource=exhibitions&id=exhibition-1");
    expect(request?.method).toBe("PUT");
    expect(request?.headers).toHaveProperty("Authorization", "Bearer test-session");
    expect(JSON.parse(String(request?.body))).toMatchObject({
      title: "Summer", title_tw: null, country: "USA",
      photos: [{ image_url: "/one", dimensions: null }, { image_url: "/two", dimensions: "10x20" }],
    });
    expect(from).not.toHaveBeenCalled();
  });

  it("rejects unauthenticated edits before contacting either database", async () => {
    getSession.mockResolvedValue({ data: { session: null } });
    const { deleteGalleryItem } = await import("./galleryMutations");
    await expect(deleteGalleryItem("paintings", "12")).rejects.toThrow("Sign in");
    expect(fetchMock).not.toHaveBeenCalled();
    expect(from).not.toHaveBeenCalled();
  });

  it("reports a rejected write without retrying it against Supabase", async () => {
    getSession.mockResolvedValue({ data: { session: { access_token: "test-session" } } });
    fetchMock.mockResolvedValue(Response.json({ error: "Forbidden" }, { status: 403 }));
    const { deleteGalleryItem } = await import("./galleryMutations");
    await expect(deleteGalleryItem("paintings", "12")).rejects.toThrow("Forbidden");
    expect(fetchMock).toHaveBeenCalledTimes(1);
    expect(from).not.toHaveBeenCalled();
  });
});
