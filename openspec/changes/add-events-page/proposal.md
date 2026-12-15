## Why

AfriAI Solutions organise des formations et des événements (introduction au développement web, à l'IA, rencontres professionnelles) mais le site ne les met pas en avant. Les visiteurs ne peuvent ni découvrir l'offre de formation ni s'inscrire aux prochaines sessions, ce qui fait perdre des opportunités de conversion et affaiblit le positionnement « IA & formation » de la marque.

## What Changes

- Ajout d'une **section « Événements à venir »** sur la page d'accueil : un aperçu de 3 événements/formations avec un lien vers la page dédiée.
- Ajout d'une **page dédiée `/evenements`** reprenant la maquette du PDF : hero avec fil d'Ariane, filtres (Tous / Événements / Formations), grille de cartes événement (image, badge « À venir », catégorie, date, titre, description, lieu) et bande CTA « Contactez-nous ».
- Ajout de l'entrée **« Événements »** dans la navigation (header desktop + menu mobile) et dans les liens « Informations » du footer.
- Introduction d'une **source de données événements** partagée derrière une interface d'accès unique (`getEvents()`) consommée par la section d'accueil et la page dédiée. Implémentation statique dans ce changement, **remplaçable par Supabase sans toucher aux composants**.
- Le composant `Footer` reçoit le nouveau contexte de page pour que ses ancres internes (`#services`, `#contact`…) fonctionnent depuis la page `/evenements`.

Non-goals : pas de système d'inscription/paiement, pas de page de détail par événement. **L'espace admin de création des formations/événements (backend Supabase + authentification) fait l'objet d'un changement séparé** (`add-events-admin`) ; ce changement-ci se limite à l'affichage public et prépare l'interface de données pour ce raccordement.

## Capabilities

### New Capabilities
- `events-showcase`: Présentation des événements et formations d'AfriAI Solutions — modèle de données partagé, section d'aperçu sur l'accueil, page dédiée `/evenements` avec filtres et cartes, et points d'entrée de navigation.

### Modified Capabilities
<!-- Aucune capability existante gérée par un spec formel (openspec/specs/ est vide). Les ajustements du header et du footer sont couverts par la nouvelle capability. -->

## Impact

- **Nouvelles routes** : `src/app/evenements/page.tsx`.
- **Nouveaux composants** : `src/components/events/` (section d'accueil, hero de page, filtres, grille et carte) + modules SCSS associés, sur le modèle des sections existantes (`project`, `CTA`).
- **Nouvelles données** : `src/data/events.ts` exposant un type `EventItem` et un accesseur `getEvents()` (implémentation statique, signature stable pour un futur backend Supabase).
- **Changement de suivi** : `add-events-admin` (hors périmètre ici) — table Supabase `events`, RLS, authentification et interface d'administration ; il substituera l'implémentation de `getEvents()`.
- **Fichiers modifiés** : `src/app/page.tsx` (insertion de la section), `src/components/header/header.tsx` (lien de nav + comportement cross-page des ancres), `src/components/footer/footer.tsx` (lien « Événements » et propagation du `currentPage`).
- **Assets** : images d'illustration des cartes dans `public/`.
- **Dépendances** : aucune nouvelle dépendance (réutilisation de `next/image`, `framer-motion`/`SectionReveal`, SCSS modules).
