## Why

La page `/evenements` et la section d'accueil (change `add-events-page`) affichent des données statiques : chaque nouvel événement ou formation exige une modification du code et un déploiement. L'équipe veut publier elle-même, depuis un espace d'administration, des événements et des formations (description courte, lien vers AfriAI Academy ou un autre site, photo facultative).

## What Changes

- **Base de données** : schéma `vitrine` dans le projet Supabase partagé avec AfriAI Academy (Academy garde `public`, via Prisma). Table `vitrine.publications`, bucket Storage `vitrine-medias`, droits et RLS : lecture publique des seules lignes publiées, écriture réservée à l'admin (`app_metadata.vitrine_role = 'admin'`).
- **Espace admin `/admin`** : connexion (Supabase Auth, compte unique contact@afriaisolutions.com, inscriptions désactivées), liste des publications, création/modification avec aperçu de la carte, photo redimensionnée dans le navigateur, publication/dépublication, mise en avant sur l'accueil, suppression.
- **Pages publiques dynamiques** : `getEvents()` lit Supabase ; onglet **« Passés »** ; cartes cliquables vers le lien (nouvel onglet) avec bouton ; statut calculé (À venir / En cours / Passé) ; dates réelles à l'heure de Dakar ; visuel de repli sans photo ; JSON-LD `schema.org/Event`.
- **Accueil** : publications mises en avant, complétées par les prochaines ; section masquée s'il n'y a rien.
- **Fraîcheur** : régénération immédiate à chaque action admin (`revalidatePath`), et ISR 10 min.

Non-goals : synchronisation automatique avec le catalogue d'Academy, inscriptions/paiement sur la vitrine, plusieurs rôles d'admin, mot de passe oublié en libre-service.

## Capabilities

### New Capabilities
- `events-admin` : publication des événements et formations par un administrateur, stockage Supabase, et lecture dynamique par les pages publiques.

### Modified Capabilities
- `events-showcase` (change `add-events-page`, non archivé) : la source devient Supabase ; ajout de l'onglet « Passés », du lien des cartes et de la mise en avant.

## Impact

- **Supabase** : migration `supabase/migrations/20261214135745_vitrine_publications.sql` (appliquée). Réglage manuel : ajouter `vitrine` aux *Exposed schemas* de l'API.
- **Dépendances** : `@supabase/supabase-js`, `@supabase/ssr`, `server-only` (versions figées).
- **Variables d'environnement** (Netlify + `.env.local`) : `NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY`.
- **Nouveaux fichiers** : `src/lib/supabase/*`, `src/lib/publications/*`, `src/lib/auth/admin.ts`, `src/proxy.ts`, `src/app/admin/**`.
- **Modifiés** : `src/data/events.ts`, `src/components/events/*`, `src/app/evenements/page.tsx`, `src/app/page.tsx`, `next.config.ts`.
