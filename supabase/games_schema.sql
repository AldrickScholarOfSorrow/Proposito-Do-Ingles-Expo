create table if not exists public.quiz_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('English A1', 'English B1', 'English C1')),
  sort_order integer not null default 0,
  question text not null,
  options text[] not null,
  answer text not null,
  tip text,
  created_at timestamptz not null default now(),
  constraint quiz_questions_options_minimum check (cardinality(options) >= 2),
  constraint quiz_questions_answer_in_options check (answer = any(options))
);

create table if not exists public.drag_questions (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('English A1', 'English B1', 'English C1')),
  sort_order integer not null default 0,
  sentence text not null,
  tip text,
  created_at timestamptz not null default now()
);

create table if not exists public.hangman_words (
  id uuid primary key default gen_random_uuid(),
  category text not null check (category in ('English A1', 'English B1', 'English C1')),
  sort_order integer not null default 0,
  word text not null,
  hint text not null,
  created_at timestamptz not null default now()
);

create index if not exists quiz_questions_category_order_idx
  on public.quiz_questions (category, sort_order);
create index if not exists drag_questions_category_order_idx
  on public.drag_questions (category, sort_order);
create index if not exists hangman_words_category_order_idx
  on public.hangman_words (category, sort_order);

alter table public.quiz_questions enable row level security;
alter table public.drag_questions enable row level security;
alter table public.hangman_words enable row level security;

grant select on public.quiz_questions, public.drag_questions, public.hangman_words
  to anon, authenticated;
grant insert, update, delete on public.quiz_questions, public.drag_questions, public.hangman_words
  to authenticated;

drop policy if exists "public reads quiz questions" on public.quiz_questions;
create policy "public reads quiz questions"
  on public.quiz_questions
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admins insert quiz questions" on public.quiz_questions;
create policy "admins insert quiz questions"
  on public.quiz_questions
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins update quiz questions" on public.quiz_questions;
create policy "admins update quiz questions"
  on public.quiz_questions
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins delete quiz questions" on public.quiz_questions;
create policy "admins delete quiz questions"
  on public.quiz_questions
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "public reads drag questions" on public.drag_questions;
create policy "public reads drag questions"
  on public.drag_questions
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admins insert drag questions" on public.drag_questions;
create policy "admins insert drag questions"
  on public.drag_questions
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins update drag questions" on public.drag_questions;
create policy "admins update drag questions"
  on public.drag_questions
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins delete drag questions" on public.drag_questions;
create policy "admins delete drag questions"
  on public.drag_questions
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "public reads hangman words" on public.hangman_words;
create policy "public reads hangman words"
  on public.hangman_words
  for select
  to anon, authenticated
  using (true);

drop policy if exists "admins insert hangman words" on public.hangman_words;
create policy "admins insert hangman words"
  on public.hangman_words
  for insert
  to authenticated
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins update hangman words" on public.hangman_words;
create policy "admins update hangman words"
  on public.hangman_words
  for update
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin')
  with check ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');

drop policy if exists "admins delete hangman words" on public.hangman_words;
create policy "admins delete hangman words"
  on public.hangman_words
  for delete
  to authenticated
  using ((auth.jwt() -> 'app_metadata' ->> 'role') = 'admin');
