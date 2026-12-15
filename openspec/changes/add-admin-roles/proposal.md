## Why

L'admin de la vitrine (change `add-events-admin`) n'a qu'un compte : contact@afriaisolutions.com. L'équipe veut confier la publication des événements et formations à des rédacteurs, sans leur donner la gestion des comptes.

## What Changes

- **Rôles en base** : table `vitrine.membres` (nom, rôle `admin` | `redacteur`, mot de passe provisoire à changer). Le rôle n'est plus lu dans `app_metadata.vitrine_role` (jeton) : retirer un compte coupe ses droits immédiatement. Le marqueur est supprimé.
- **Droits** : le rédacteur a les mêmes droits que l'admin sur **toutes** les publications et photos (créer, modifier, publier, mettre en avant, supprimer). Seul l'admin gère les comptes.
- **RLS** : une fonction `vitrine_prive.role_membre()` (SECURITY DEFINER, schéma non exposé par l'API) sert aux politiques de `vitrine.publications`, `vitrine.membres` et du bucket `vitrine-medias`. Aucune politique d'écriture sur `vitrine.membres`.
- **Page `/admin/comptes`** (admin) : créer un rédacteur (nom, e-mail, mot de passe provisoire généré), lui redonner un mot de passe provisoire, retirer son compte. Les identifiants s'affichent une fois, avec un message prêt à copier.
- **Page `/admin/mot-de-passe`** : obligatoire tant que le mot de passe est provisoire (le proxy y redirige), puis accessible à tous pour changer le sien.
- **Clé secrète** `SUPABASE_SECRET_KEY` (serveur uniquement) pour l'API Auth admin et le drapeau de mot de passe provisoire, toujours après contrôle du rôle.

Non-goals : invitation par e-mail, mot de passe oublié en libre-service, plusieurs administrateurs gérés depuis l'interface, rôles par publication (« ses publications seulement »).

## Capabilities

### New Capabilities
- `admin-team` : rôles de l'équipe, gestion des comptes rédacteur, mot de passe provisoire.

### Modified Capabilities
- `events-admin` : l'accès aux publications passe de « l'administrateur » à « l'équipe » (admin et rédacteurs).

## Impact

- Migration `supabase/migrations/20261215102507_vitrine_membres.sql` (appliquée le 2026-12-15).
- Code : `src/lib/auth/staff.ts` (remplace `admin.ts`), `src/lib/supabase/service.ts`, `src/proxy.ts`, `src/app/admin/actions.ts`, `src/app/admin/(protege)/{layout,admin-nav,comptes/*,mot-de-passe/*}`.
- Environnement : `SUPABASE_SECRET_KEY` en local et sur Netlify.
