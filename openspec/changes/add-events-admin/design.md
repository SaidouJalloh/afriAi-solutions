## Context

Site vitrine Next.js 16 (App Router) déployé sur Netlify. AfriAI Academy utilise le même projet Supabase (`bsefutoftlzvgfhxrmdf`), mais en Prisma sur le schéma `public`, dont elle a retiré l'accès `anon`/`authenticated` (migration `cloisonner_schema_public`). Academy n'utilise pas Supabase Auth (Better Auth).

## Decisions

### 1. Schéma `vitrine` séparé, une seule table
Prisma ne gère que `public` : un schéma à part n'apparaît pas dans ses migrations ni dans sa détection d'écarts, et le verrou d'Academy reste intact. Événements et formations partagent tous leurs champs → une table `publications` avec `kind`. Contraintes en base : formation ⇒ lien, événement ⇒ date, lien `https://`, longueurs bornées.

### 2. Sécurité par le RLS, clé publique uniquement
La vitrine n'utilise que la clé *publishable*. `anon` : `SELECT` des lignes `is_published`. Admin : rôle porté par `app_metadata.vitrine_role` (non modifiable par l'utilisateur), vérifié dans les politiques, dans le proxy, dans chaque page et chaque action serveur. Aucune clé secrète dans l'application.

### 3. Lecture publique en ISR
Client anonyme sans cookies → pages statiques régénérées toutes les 10 min (bascule À venir → Passé) et immédiatement après chaque action admin (`revalidatePath('/evenements')`, `revalidatePath('/')`). En cas d'erreur Supabase, liste vide et message dans les journaux : la page ne casse pas.

### 4. Admin : Server Actions + proxy
`src/proxy.ts` (convention Next 16, limité à `/admin/:path*`) rafraîchit la session et redirige les non-admins. Les écritures passent par des Server Actions avec le client de session (le RLS s'applique avec le jeton de l'admin). Validation zod partagée navigateur/serveur.

### 5. Photos
Envoi direct navigateur → bucket (évite la limite de taille des fonctions serveur), après redimensionnement à 1600 px en WebP (JPEG en repli). Chemin `publications/<uuid>.<ext>`, bucket limité à 5 Mo et JPEG/PNG/WebP. L'ancienne image est supprimée au remplacement et à la suppression ; une image envoyée est retirée si l'enregistrement échoue. Affichage via `next/image` (`remotePatterns` restreint au bucket).

### 6. Dates
Stockées en UTC, saisies et affichées à l'heure de Dakar (GMT, sans heure d'été) : le champ `datetime-local` est interprété directement en GMT. Sans date de fin, un événement est « En cours » jusqu'à la fin de sa journée.

## Risks / Trade-offs

- **Copie manuelle d'Academy** : une formation publiée ici ne suit pas les changements de date/prix d'Academy → à mettre à jour à la main.
- **Proxy Node sur Netlify** : vérifier sur un déploiement de prévisualisation que la redirection `/admin` fonctionne.
- **Base partagée** : ne jamais lancer `supabase db reset --linked` ni `db pull` sur ce projet.
