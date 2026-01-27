create table public.exhibition_photos (
  id uuid not null default gen_random_uuid (),
  exhibition_id uuid not null,
  image_url text not null,
  dimensions text null,
  created_at timestamp with time zone not null default now(),
  constraint exhibition_photos_pkey primary key (id),
  constraint exhibition_photos_exhibition_id_fkey foreign key (exhibition_id) references exhibitions (id) on delete cascade
);

alter table public.exhibition_photos enable row level security;

create policy "Enable read access for all users"
on public.exhibition_photos
for select
to public
using (true);

create policy "Enable insert for authenticated users only"
on public.exhibition_photos
for insert
to authenticated
with check (true);

create policy "Enable update for authenticated users only"
on public.exhibition_photos
for update
to authenticated
using (true);

create policy "Enable delete for authenticated users only"
on public.exhibition_photos
for delete
to authenticated
using (true);
