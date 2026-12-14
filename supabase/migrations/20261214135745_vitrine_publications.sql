-- Vitrine AfriAI Solutions : publications (événements et formations).
--
-- Base partagée avec AfriAI Academy. Academy gère le schéma `public` via
-- Prisma et en a retiré l'accès anon/authenticated (migration
-- 20260723120000_cloisonner_schema_public). La vitrine vit donc dans son
-- propre schéma `vitrine`, invisible pour Prisma, et exposé via l'API de
-- données Supabase (à ajouter dans « Exposed schemas »).
--
-- Accès :
--   - anon / authenticated : lecture des seules lignes publiées ;
--   - admin (app_metadata.vitrine_role = 'admin') : lecture et écriture.
-- Le rôle admin est porté par app_metadata (non modifiable par
-- l'utilisateur), jamais par user_metadata.

create schema if not exists vitrine;

-- ─── Table ──────────────────────────────────────────────────────────────

create table vitrine.publications (
  id           uuid primary key default gen_random_uuid(),
  kind         text not null check (kind in ('evenement', 'formation')),
  title        text not null check (char_length(title) between 3 and 120),
  description  text not null check (char_length(description) between 10 and 280),
  link_url     text check (link_url ~ '^https://\S+$'),
  link_label   text check (char_length(link_label) <= 40),
  image_path   text,
  starts_at    timestamptz,
  ends_at      timestamptz,
  location     text not null default 'En ligne' check (char_length(location) <= 120),
  is_published boolean not null default false,
  is_featured  boolean not null default false,
  published_at timestamptz,
  created_at   timestamptz not null default now(),
  updated_at   timestamptz not null default now(),
  created_by   uuid default auth.uid() references auth.users (id) on delete set null,

  -- Une formation renvoie toujours vers un site (Academy ou autre).
  constraint formation_requiert_lien check (kind <> 'formation' or link_url is not null),
  -- Un événement a toujours une date.
  constraint evenement_requiert_date check (kind <> 'evenement' or starts_at is not null),
  constraint fin_apres_debut check (ends_at is null or starts_at is null or ends_at >= starts_at)
);

comment on table vitrine.publications is
  'Événements et formations affichés sur afriaisolutions.com (/evenements et accueil).';

create index publications_publiees_date_idx
  on vitrine.publications (starts_at)
  where is_published;

create index publications_mises_en_avant_idx
  on vitrine.publications (starts_at)
  where is_published and is_featured;

-- ─── Horodatage ─────────────────────────────────────────────────────────

create function vitrine.horodater_publication()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  new.updated_at := now();
  if new.is_published and (tg_op = 'INSERT' or not old.is_published) then
    new.published_at := now();
  elsif not new.is_published then
    new.published_at := null;
  end if;
  return new;
end;
$$;

revoke all on function vitrine.horodater_publication() from public, anon, authenticated;

create trigger horodater_publication
  before insert or update on vitrine.publications
  for each row execute function vitrine.horodater_publication();

-- ─── Droits (moindre privilège) ─────────────────────────────────────────

grant usage on schema vitrine to anon, authenticated, service_role;
grant select on vitrine.publications to anon;
grant select, insert, update, delete on vitrine.publications to authenticated;
grant select, insert, update, delete on vitrine.publications to service_role;

-- ─── RLS ────────────────────────────────────────────────────────────────

alter table vitrine.publications enable row level security;

create policy "lecture publique des publications publiées"
  on vitrine.publications for select
  to anon, authenticated
  using (is_published);

create policy "admin : lecture de toutes les publications"
  on vitrine.publications for select
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin');

create policy "admin : création"
  on vitrine.publications for insert
  to authenticated
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin');

create policy "admin : modification"
  on vitrine.publications for update
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin')
  with check (((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin');

create policy "admin : suppression"
  on vitrine.publications for delete
  to authenticated
  using (((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin');

-- ─── Stockage des photos ────────────────────────────────────────────────
-- Bucket public en lecture (URL publique), écriture réservée à l'admin,
-- fichiers rangés sous publications/…, 5 Mo max, JPEG/PNG/WebP.

insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values (
  'vitrine-medias',
  'vitrine-medias',
  true,
  5242880,
  array['image/jpeg', 'image/png', 'image/webp']
);

create policy "vitrine-medias : lecture admin"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin'
  );

create policy "vitrine-medias : dépôt admin"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'vitrine-medias'
    and (storage.foldername(name))[1] = 'publications'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin'
  );

create policy "vitrine-medias : remplacement admin"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin'
  )
  with check (
    bucket_id = 'vitrine-medias'
    and (storage.foldername(name))[1] = 'publications'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin'
  );

create policy "vitrine-medias : suppression admin"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and ((select auth.jwt()) -> 'app_metadata' ->> 'vitrine_role') = 'admin'
  );
