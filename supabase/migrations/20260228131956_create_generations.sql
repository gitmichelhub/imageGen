-- Storage bucket for generated images (public so URLs work without auth)
insert into storage.buckets (id, name, public)
values ('generations', 'generations', true)
on conflict (id) do nothing;

-- Allow anyone to read from the bucket
create policy "Public read generations bucket"
  on storage.objects for select
  using (bucket_id = 'generations');

-- Allow service role (edge functions) to insert into the bucket
create policy "Service insert generations bucket"
  on storage.objects for insert
  with check (bucket_id = 'generations');

-- Metadata table
create table public.generations (
  id uuid default gen_random_uuid() primary key,
  prompt text not null,
  lighting text,
  style text,
  image_url text not null,
  storage_path text not null,
  width int default 1024,
  height int default 768,
  created_at timestamptz default now()
);

alter table public.generations enable row level security;

create policy "Anyone can read generations"
  on public.generations for select
  using (true);

create policy "Service role can insert generations"
  on public.generations for insert
  with check (true);
