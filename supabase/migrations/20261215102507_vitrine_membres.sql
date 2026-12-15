-- Équipe de l'administration vitrine : rôles « admin » et « rédacteur ».
--
-- Les rôles passent de `app_metadata.vitrine_role` (dans le jeton, mis à jour
-- seulement au rafraîchissement de session) à une table : retirer un compte
-- coupe ses droits immédiatement.
--
--   - admin     : publications + gestion des comptes ;
--   - redacteur : mêmes droits sur toutes les publications (créer, modifier,
--                 publier, mettre en avant, supprimer), sans gestion des comptes.
--
-- Les comptes sont créés, modifiés et retirés uniquement par le serveur de la
-- vitrine (clé secrète, après contrôle du rôle admin) : aucune politique
-- d'écriture sur vitrine.membres.

-- ─── Fonction de contrôle, hors de l'API ─────────────────────────────────
-- Schéma non exposé par PostgREST : la fonction n'est appelable que depuis
-- les politiques RLS. SECURITY DEFINER pour lire vitrine.membres sans
-- dépendre de ses propres politiques (évite la récursion).

create schema if not exists vitrine_prive;
revoke all on schema vitrine_prive from public;
grant usage on schema vitrine_prive to authenticated;

-- ─── Table des membres ───────────────────────────────────────────────────

create table vitrine.membres (
  user_id          uuid primary key references auth.users (id) on delete cascade,
  nom              text not null check (char_length(nom) between 2 and 80),
  role             text not null check (role in ('admin', 'redacteur')),
  doit_changer_mdp boolean not null default false,
  created_at       timestamptz not null default now(),
  created_by       uuid references auth.users (id) on delete set null
);

comment on table vitrine.membres is
  'Équipe de l''admin vitrine. Écriture réservée au serveur (clé secrète).';
comment on column vitrine.membres.doit_changer_mdp is
  'Mot de passe provisoire fixé par un admin : à changer à la prochaine connexion.';

create index membres_created_by_idx on vitrine.membres (created_by);

create function vitrine_prive.role_membre()
returns text
language sql
stable
security definer
set search_path = ''
as $$
  select m.role from vitrine.membres m where m.user_id = (select auth.uid());
$$;

revoke all on function vitrine_prive.role_membre() from public, anon;
grant execute on function vitrine_prive.role_membre() to authenticated;

grant select on vitrine.membres to authenticated;
grant select, insert, update, delete on vitrine.membres to service_role;

alter table vitrine.membres enable row level security;

create policy "membres : lecture de sa propre fiche"
  on vitrine.membres for select
  to authenticated
  using (user_id = (select auth.uid()));

create policy "membres : lecture de toute l'équipe par l'admin"
  on vitrine.membres for select
  to authenticated
  using ((select vitrine_prive.role_membre()) = 'admin');

-- L'admin existant devient le premier membre.
insert into vitrine.membres (user_id, nom, role)
select id, 'Administration AfriAI', 'admin'
from auth.users
where email = 'contact@afriaisolutions.com'
on conflict (user_id) do update set role = 'admin';

-- ─── Publications : admin et rédacteur ───────────────────────────────────

drop policy "admin : lecture de toutes les publications" on vitrine.publications;
drop policy "admin : création" on vitrine.publications;
drop policy "admin : modification" on vitrine.publications;
drop policy "admin : suppression" on vitrine.publications;

create policy "équipe : lecture de toutes les publications"
  on vitrine.publications for select
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : création"
  on vitrine.publications for insert
  to authenticated
  with check ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : modification"
  on vitrine.publications for update
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'))
  with check ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : suppression"
  on vitrine.publications for delete
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

-- ─── Photos : admin et rédacteur ─────────────────────────────────────────

drop policy "vitrine-medias : lecture admin" on storage.objects;
drop policy "vitrine-medias : dépôt admin" on storage.objects;
drop policy "vitrine-medias : remplacement admin" on storage.objects;
drop policy "vitrine-medias : suppression admin" on storage.objects;

create policy "vitrine-medias : lecture équipe"
  on storage.objects for select
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and (select vitrine_prive.role_membre()) in ('admin', 'redacteur')
  );

create policy "vitrine-medias : dépôt équipe"
  on storage.objects for insert
  to authenticated
  with check (
    bucket_id = 'vitrine-medias'
    and (storage.foldername(name))[1] = 'publications'
    and (select vitrine_prive.role_membre()) in ('admin', 'redacteur')
  );

create policy "vitrine-medias : remplacement équipe"
  on storage.objects for update
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and (select vitrine_prive.role_membre()) in ('admin', 'redacteur')
  )
  with check (
    bucket_id = 'vitrine-medias'
    and (storage.foldername(name))[1] = 'publications'
    and (select vitrine_prive.role_membre()) in ('admin', 'redacteur')
  );

create policy "vitrine-medias : suppression équipe"
  on storage.objects for delete
  to authenticated
  using (
    bucket_id = 'vitrine-medias'
    and (select vitrine_prive.role_membre()) in ('admin', 'redacteur')
  );

-- ─── Ancien marqueur de rôle ─────────────────────────────────────────────
-- Plus lu nulle part : on le retire pour qu'il ne puisse pas induire en erreur.

update auth.users
set raw_app_meta_data = raw_app_meta_data - 'vitrine_role'
where raw_app_meta_data ? 'vitrine_role';
