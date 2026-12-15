-- Galerie et compte rendu des événements, page détail.
--
--   - publications.slug          : adresse de la page détail (/evenements/<slug>),
--                                  calculée à la création et stable ensuite ;
--   - publications.recap         : compte rendu (après l'événement) ;
--   - publications.participation : rôle d'AfriAI, y compris pour un événement
--                                  extérieur (organisateur, intervenant…) ;
--   - publication_medias         : photos de la galerie (fichiers du bucket
--                                  vitrine-medias, dossier publications/).
-- Droits alignés sur les publications : lecture publique de ce qui est publié,
-- écriture par l'équipe (admin et rédacteurs).

-- ─── Adresse lisible (slug) ──────────────────────────────────────────────

grant usage on schema vitrine_prive to service_role;

create function vitrine_prive.slugifier(texte text)
returns text
language sql
immutable
set search_path = ''
as $$
  select trim(both '-' from regexp_replace(
    translate(lower(texte),
      'àâäáãåçéèêëíìîïñóòôöõúùûüýÿœæ',
      'aaaaaaceeeeiiiinooooouuuuyyoa'),
    '[^a-z0-9]+', '-', 'g'));
$$;

-- « atelier-ia-generative-5e4900 » : le suffixe tiré de l'identifiant garantit
-- l'unicité sans dépendre du titre.
create function vitrine_prive.definir_slug()
returns trigger
language plpgsql
security invoker
set search_path = ''
as $$
begin
  if new.slug is null or new.slug = '' then
    new.slug := coalesce(
        nullif(trim(both '-' from left(vitrine_prive.slugifier(new.title), 60)), ''),
        new.kind
      ) || '-' || left(replace(new.id::text, '-', ''), 6);
  end if;
  return new;
end;
$$;

revoke all on function vitrine_prive.slugifier(text) from public, anon;
revoke all on function vitrine_prive.definir_slug() from public, anon;
grant execute on function vitrine_prive.slugifier(text) to authenticated, service_role;
grant execute on function vitrine_prive.definir_slug() to authenticated, service_role;

alter table vitrine.publications
  add column slug text,
  add column recap text,
  add column participation text;

create trigger definir_slug
  before insert on vitrine.publications
  for each row execute function vitrine_prive.definir_slug();

-- Publications existantes.
update vitrine.publications
set slug = coalesce(
    nullif(trim(both '-' from left(vitrine_prive.slugifier(title), 60)), ''),
    kind
  ) || '-' || left(replace(id::text, '-', ''), 6)
where slug is null;

alter table vitrine.publications
  alter column slug set not null,
  add constraint publications_slug_key unique (slug),
  add constraint slug_format check (slug ~ '^[a-z0-9]+(-[a-z0-9]+)*$'),
  add constraint recap_longueur check (recap is null or char_length(recap) between 10 and 2000),
  add constraint participation_valeur
    check (participation is null or participation in ('organisateur', 'intervenant', 'participant', 'partenaire')),
  -- Compte rendu et participation n'ont de sens que pour un événement.
  add constraint details_evenement_seulement
    check (kind = 'evenement' or (recap is null and participation is null));

-- ─── Galerie ─────────────────────────────────────────────────────────────

create table vitrine.publication_medias (
  id             uuid primary key default gen_random_uuid(),
  publication_id uuid not null references vitrine.publications (id) on delete cascade,
  path           text not null unique
                   check (path ~ '^publications/[a-zA-Z0-9-]+\.(webp|jpe?g|png)$'),
  legende        text check (legende is null or char_length(legende) <= 140),
  position       smallint not null default 0 check (position between 0 and 99),
  created_at     timestamptz not null default now()
);

comment on table vitrine.publication_medias is
  'Photos de la galerie d''un événement (bucket vitrine-medias). 20 par événement au plus (contrôlé par l''application).';

create index publication_medias_publication_idx on vitrine.publication_medias (publication_id, position);

grant select on vitrine.publication_medias to anon;
grant select, insert, update, delete on vitrine.publication_medias to authenticated;
grant select, insert, update, delete on vitrine.publication_medias to service_role;

alter table vitrine.publication_medias enable row level security;

create policy "lecture publique des photos publiées"
  on vitrine.publication_medias for select
  to anon, authenticated
  using (
    exists (
      select 1 from vitrine.publications p
      where p.id = publication_id and p.is_published
    )
  );

create policy "équipe : lecture de toutes les photos"
  on vitrine.publication_medias for select
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : ajout de photos"
  on vitrine.publication_medias for insert
  to authenticated
  with check ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : modification des photos"
  on vitrine.publication_medias for update
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'))
  with check ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));

create policy "équipe : suppression de photos"
  on vitrine.publication_medias for delete
  to authenticated
  using ((select vitrine_prive.role_membre()) in ('admin', 'redacteur'));
