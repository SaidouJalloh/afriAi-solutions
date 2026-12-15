## Why

L'équipe veut montrer les événements auxquels AfriAI Solutions a pris part, y compris ceux organisés par d'autres : le rôle d'AfriAI, un compte rendu et des photos. Aujourd'hui, une publication n'a qu'une photo de couverture et pas de page à elle.

## What Changes

- **Données** (`vitrine.publications`) :
  - `slug` est généré par la base à la création et ne change plus ;
  - `participation` vaut `organisateur`, `intervenant`, `participant` ou `partenaire` ;
  - `recap` est un compte rendu de 10 à 2 000 caractères ;
  - le compte rendu et la participation sont réservés aux événements.
- **Galerie** (`vitrine.publication_medias`) :
  - jusqu'à 20 photos par événement, avec une légende de 140 caractères au plus et un ordre ;
  - elles sont stockées dans le bucket `vitrine-medias` ;
  - la lecture publique est réservée aux événements publiés ;
  - l'écriture est réservée à l'équipe (admin et rédacteurs) ;
  - les photos sont supprimées avec leur publication.
- **Admin** :
  - un bloc « Après l'événement » contient la participation, le compte rendu et la galerie ;
  - la galerie accepte plusieurs fichiers et le glisser-déposer ; chaque photo a une légende et peut être déplacée ou retirée ;
  - les photos retirées ou remplacées sont supprimées du stockage ;
  - le lien d'un événement devient « Lien du formulaire d'inscription » (formulaire externe).
- **Site public** :
  - chaque événement a sa page `/evenements/[slug]`, qui montre le rôle d'AfriAI, la date et le lieu ;
  - cette page contient la couverture, le compte rendu et une galerie avec visionneuse (clavier, balayage) ;
  - un bouton « S'inscrire » apparaît si l'événement est à venir et a un lien ;
  - les données structurées `Event` de cette page incluent les photos ;
  - les cartes d'événement mènent à cette page et indiquent le nombre de photos ;
  - les formations gardent leur lien externe.

Non-goals : vidéos et documents ; inscription sur le site ; galerie pour les formations.

## Capabilities

### New Capabilities
- `event-gallery` : page détail d'un événement, participation d'AfriAI, compte rendu et photos.

### Modified Capabilities
- `events-showcase` : les cartes d'événement mènent à la page détail.
- `events-admin` : le formulaire gagne le bloc « Après l'événement ».

## Impact

- Migration `supabase/migrations/20261215110223_vitrine_galerie.sql`, appliquée le 2026-12-15.
- Code :
  - `src/lib/publications/{model,schema}.ts`, `src/data/events.ts` ;
  - `src/app/admin/actions.ts`, `src/app/admin/(protege)/{page,[id]/page,publication-form,gallery-editor}.tsx`, `admin.module.scss` ;
  - `src/components/events/{event-card,event-gallery,event-detail}/*` ;
  - `src/app/evenements/[slug]/page.tsx`, `src/app/evenements/page.tsx`.
