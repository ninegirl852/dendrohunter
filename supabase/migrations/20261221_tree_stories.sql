-- 一樹一故事：資料表、權限、照片儲存
-- 在 Supabase SQL Editor 整份執行一次。

create table if not exists public.admin_users (
  user_id uuid primary key references auth.users (id) on delete cascade,
  email text not null unique,
  created_at timestamptz not null default now()
);

create table if not exists public.stories (
  id uuid primary key default gen_random_uuid(),
  title text not null,
  content text not null,
  tree_name text not null,
  tree_key text,
  tree_id text,
  location text not null,
  contributor_name text not null,
  contributor_role text not null,
  story_type text not null,
  photo_path text,
  youtube_url text,
  youtube_video_id text,
  video_type text,
  status text not null default 'pending',
  created_at timestamptz not null default now(),
  updated_at timestamptz not null default now(),
  constraint stories_title_len check (char_length(title) between 2 and 80),
  constraint stories_content_len check (char_length(content) between 20 and 4000),
  constraint stories_tree_name_len check (char_length(tree_name) between 1 and 40),
  constraint stories_location_len check (char_length(location) between 1 and 80),
  constraint stories_contributor_name_len check (char_length(contributor_name) between 1 and 30),
  constraint stories_role_ok check (contributor_role in ('居民／街坊', '長者', '學生', '學生代受訪者整理故事', '其他')),
  constraint stories_type_ok check (story_type in ('童年回憶', '社區歷史', '個人經歷', '樹木觀察', '環境保育故事', '其他社區故事')),
  constraint stories_video_type_ok check (
    video_type is null or video_type in ('人物訪問／街坊分享', '社區回憶／歷史故事', '樹木介紹／自然觀察', '其他')
  ),
  constraint stories_status_ok check (status in ('pending', 'approved', 'rejected')),
  constraint stories_youtube_pair check (
    (youtube_url is null and youtube_video_id is null)
    or (youtube_url is not null and youtube_video_id is not null)
  )
);

create index if not exists stories_status_created_idx on public.stories (status, created_at desc);

create or replace function public.is_story_admin()
returns boolean
language sql
stable
security definer
set search_path = public
as $$
  select exists (
    select 1 from public.admin_users where user_id = auth.uid()
  );
$$;

create or replace function public.touch_updated_at()
returns trigger
language plpgsql
as $$
begin
  new.updated_at = now();
  return new;
end;
$$;

drop trigger if exists stories_touch_updated_at on public.stories;
create trigger stories_touch_updated_at
before update on public.stories
for each row execute function public.touch_updated_at();

alter table public.stories enable row level security;
alter table public.admin_users enable row level security;

revoke all on public.stories from anon, authenticated;
revoke all on public.admin_users from anon, authenticated;

grant select on public.stories to anon, authenticated;
grant update, delete on public.stories to authenticated;
grant select on public.admin_users to authenticated;

drop policy if exists "public read approved stories" on public.stories;
create policy "public read approved stories"
on public.stories
for select
to anon, authenticated
using (status = 'approved' or public.is_story_admin());

drop policy if exists "admin update stories" on public.stories;
create policy "admin update stories"
on public.stories
for update
to authenticated
using (public.is_story_admin())
with check (public.is_story_admin());

drop policy if exists "admin delete stories" on public.stories;
create policy "admin delete stories"
on public.stories
for delete
to authenticated
using (public.is_story_admin());

drop policy if exists "admin read own allowlist row" on public.admin_users;
create policy "admin read own allowlist row"
on public.admin_users
for select
to authenticated
using (user_id = auth.uid());

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'story-photos',
  'story-photos',
  true,
  2097152,
  array['image/jpeg', 'image/png', 'image/webp']
)
on conflict (id) do update
set public = excluded.public,
    file_size_limit = excluded.file_size_limit,
    allowed_mime_types = excluded.allowed_mime_types;

drop policy if exists "public read approved story photos" on storage.objects;
create policy "public read approved story photos"
on storage.objects
for select
to anon, authenticated
using (bucket_id = 'story-photos' and name like 'approved/%');

drop policy if exists "admin read story photos" on storage.objects;
create policy "admin read story photos"
on storage.objects
for select
to authenticated
using (bucket_id = 'story-photos' and public.is_story_admin());

drop policy if exists "admin insert story photos" on storage.objects;
create policy "admin insert story photos"
on storage.objects
for insert
to authenticated
with check (bucket_id = 'story-photos' and public.is_story_admin());

drop policy if exists "admin update story photos" on storage.objects;
create policy "admin update story photos"
on storage.objects
for update
to authenticated
using (bucket_id = 'story-photos' and public.is_story_admin())
with check (bucket_id = 'story-photos' and public.is_story_admin());

drop policy if exists "admin delete story photos" on storage.objects;
create policy "admin delete story photos"
on storage.objects
for delete
to authenticated
using (bucket_id = 'story-photos' and public.is_story_admin());

-- 公開訪客不能直接 insert stories，也不能直接上傳照片。
-- 投稿與照片寫入只由 Edge Function submit-story 使用 service role 完成。
-- 把管理員加入白名單的示例，請換成真實 user id 與電郵後再執行：
-- insert into public.admin_users (user_id, email)
-- values ('00000000-0000-0000-0000-000000000000', 'admin@example.com');
