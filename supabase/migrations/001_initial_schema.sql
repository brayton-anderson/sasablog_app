-- =============================================================
-- SupaBlog — Full Database Schema
-- Run in Supabase SQL Editor or via: npx supabase db push
-- =============================================================

-- Enable extensions
create extension if not exists "uuid-ossp";
create extension if not exists "pgcrypto";

-- =============================================================
-- 1. PROFILES
--    Extends auth.users with public display info
-- =============================================================
create table if not exists public.profiles (
  id           uuid primary key references auth.users(id) on delete cascade,
  email        text,
  display_name text,
  avatar_url   text,
  bio          text,
  created_at   timestamptz default now() not null,
  updated_at   timestamptz default now() not null
);

-- Auto-create profile on signup
create or replace function public.handle_new_user()
returns trigger
language plpgsql
security definer set search_path = public
as $$
begin
  insert into public.profiles (id, email)
  values (new.id, new.email)
  on conflict (id) do nothing;
  return new;
end;
$$;

drop trigger if exists on_auth_user_created on auth.users;
create trigger on_auth_user_created
  after insert on auth.users
  for each row execute function public.handle_new_user();

-- =============================================================
-- 2. POSTS
-- =============================================================
create table if not exists public.posts (
  id          uuid primary key default gen_random_uuid(),
  user_id     uuid not null references auth.users(id) on delete cascade,
  title       text not null check (char_length(title) between 1 and 200),
  slug        text not null unique,
  content     text not null check (char_length(content) > 0),
  image_url   text,
  published   boolean default false not null,
  word_count  integer,
  created_at  timestamptz default now() not null,
  updated_at  timestamptz default now() not null
);

-- Index for feed queries
create index if not exists posts_published_created_idx on public.posts (published, created_at desc);
create index if not exists posts_user_id_idx on public.posts (user_id);
create index if not exists posts_slug_idx on public.posts (slug);

-- Auto-update updated_at
create or replace function public.set_updated_at()
returns trigger language plpgsql as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists posts_set_updated_at on public.posts;
create trigger posts_set_updated_at
  before update on public.posts
  for each row execute function public.set_updated_at();

-- =============================================================
-- 3. COMMENTS
-- =============================================================
create table if not exists public.comments (
  id         uuid primary key default gen_random_uuid(),
  post_id    uuid not null references public.posts(id) on delete cascade,
  user_id    uuid not null references auth.users(id) on delete cascade,
  body       text not null check (char_length(body) between 1 and 2000),
  created_at timestamptz default now() not null
);

create index if not exists comments_post_id_idx on public.comments (post_id, created_at asc);
create index if not exists comments_user_id_idx on public.comments (user_id);

-- =============================================================
-- 4. STORAGE BUCKET
-- =============================================================
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'post-images',
  'post-images',
  true,
  5242880, -- 5 MB
  array['image/jpeg', 'image/png', 'image/webp', 'image/gif', 'image/avif']
)
on conflict (id) do nothing;

-- =============================================================
-- 5. ROW LEVEL SECURITY
-- =============================================================

-- ── profiles ──────────────────────────────────────────────
alter table public.profiles enable row level security;

create policy "Public profiles are viewable by everyone"
  on public.profiles for select using (true);

create policy "Users can update their own profile"
  on public.profiles for update
  using (auth.uid() = id)
  with check (auth.uid() = id);

-- ── posts ─────────────────────────────────────────────────
alter table public.posts enable row level security;

create policy "Published posts are viewable by everyone"
  on public.posts for select
  using (published = true);

create policy "Users can view their own unpublished posts"
  on public.posts for select
  using (auth.uid() = user_id);

create policy "Authenticated users can insert their own posts"
  on public.posts for insert
  with check (auth.uid() = user_id and auth.role() = 'authenticated');

create policy "Users can update their own posts"
  on public.posts for update
  using (auth.uid() = user_id)
  with check (auth.uid() = user_id);

create policy "Users can delete their own posts"
  on public.posts for delete
  using (auth.uid() = user_id);

-- ── comments ──────────────────────────────────────────────
alter table public.comments enable row level security;

create policy "Comments on published posts are viewable by everyone"
  on public.comments for select
  using (
    exists (
      select 1 from public.posts
      where id = comments.post_id and published = true
    )
  );

create policy "Authenticated users can comment on published posts"
  on public.comments for insert
  with check (
    auth.uid() = user_id
    and auth.role() = 'authenticated'
    and exists (
      select 1 from public.posts
      where id = post_id and published = true
    )
  );

create policy "Users can delete their own comments"
  on public.comments for delete
  using (auth.uid() = user_id);

-- ── storage ───────────────────────────────────────────────
create policy "Public images are viewable by everyone"
  on storage.objects for select
  using (bucket_id = 'post-images');

create policy "Authenticated users can upload to their own folder"
  on storage.objects for insert
  with check (
    bucket_id = 'post-images'
    and auth.role() = 'authenticated'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can update their own images"
  on storage.objects for update
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

create policy "Users can delete their own images"
  on storage.objects for delete
  using (
    bucket_id = 'post-images'
    and (storage.foldername(name))[1] = auth.uid()::text
  );

-- =============================================================
-- 6. REALTIME
-- =============================================================
alter publication supabase_realtime add table public.posts;
alter publication supabase_realtime add table public.comments;

-- =============================================================
-- Done!  Run: npx supabase db push
-- Then:  npx supabase functions deploy word-count
-- =============================================================
