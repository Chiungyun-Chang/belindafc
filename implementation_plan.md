# Work Page Masonry & Filter Refactor

## Goal
Transform the Work page (`Index.tsx`) into a randomized Masonry (waterfall) layout with category filters and specific caption styling.

## User Review Required
- **Database Change**: Adding `category` column to `paintings` table. User needs to run SQL.
- **Admin**: User needs to update existing paintings with categories for filters to work.

## Proposed Changes

### Database
#### [NEW] `supabase/migrations/add_category_to_paintings.sql`
- `ALTER TABLE paintings ADD COLUMN IF NOT EXISTS category TEXT;`

### Frontend Logic
#### [MODIFY] `src/hooks/usePaintings.ts`
- Update `Painting` interface to include `category: string | null`.

#### [MODIFY] `src/components/admin/PaintingForm.tsx`
- Add `Select` input for Category. Options:
  - American Horizons (美洲遠征)
  - Echoes of Formosa (福爾摩沙之歌)
  - Global Chronicles (環球旅誌)
  - Fragments of Life (生命瞬間)
  - Master Studies (致敬經典)

### Work Page (`Index.tsx`)
#### [MODIFY] `src/pages/Index.tsx`
- **Layout**: Switch from `GalleryGrid` (CSS Grid) to CSS Columns (`columns-1 md:columns-2 lg:columns-3`).
- **Shuffle**: Implement Fisher-Yates shuffle in `useMemo` to randomize order on load.
- **Filters**: Add navigation links/buttons at top for the 5 categories.
- **Captions**:
  - Remove "Year Grouping" headers.
  - Display below each image:
    - English Title
    - Chinese Title (Songti font)
    - Year
- **Remove**: `GalleryGrid` usage (or update it, but replacing with inline Masonry is likely cleaner for specific requirements).

### Styling
- Chinese Title: `font-family: '"Songti TC", "Noto Serif TC", serif'`.
- Layout: Use `break-inside-avoid` to prevent images splitting across columns.

## Verification Plan
1. **Migrations**: Run SQL in Supabase.
2. **Admin**: Edit a painting to assign a category.
3. **Frontend**:
   - Verify Masonry layout (items stack vertically in columns).
   - Verify Shuffle (refresh page to see different order).
   - Verify Filters (click category, see filtered items).
   - Verify Captions (Style and content).
