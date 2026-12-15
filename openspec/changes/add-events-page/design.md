## Context

Le site AfriAI Solutions est une application Next.js 16 (App Router) où la page d'accueil (`src/app/page.tsx`) compose une suite de sections auto-portantes (`Home`, `About`, `Services`, `Projects`, …). Chaque section vit dans `src/components/<domaine>/` avec un fichier `.tsx` et un module SCSS (`.module.scss`), et enveloppe son contenu dans `SectionReveal` (wrapper `framer-motion`). Une seconde page existe déjà — `/faq` (`src/app/faq/page.tsx`) — qui importe un composant et déclare `metadata`, ce qui fournit le patron d'une page dédiée.

La navigation du header (`src/components/header/header.tsx`) utilise des ancres de hachage (`#home`, `#about`…) via `scrollToSection`, ce qui fonctionne uniquement quand on est déjà sur l'accueil. Le footer (`src/components/footer/footer.tsx`) gère déjà ce cas via une prop `currentPage` (`"landing-page" | "faq"`) qui transforme les ancres en liens `/#ancre`. Les alias de chemin disponibles sont `@components`, `@ui`, `@icons`, `@/`. Des icônes utiles existent déjà (`calendar-clock`, `graduation-cap`, `chevron-double-right`, `chevron-bottom`).

## Goals / Non-Goals

**Goals:**
- Reproduire fidèlement la maquette du PDF pour la page `/evenements` (hero + fil d'Ariane, filtres, grille de cartes, bande CTA).
- Ajouter une section d'aperçu « Événements à venir » sur l'accueil, cohérente avec les sections existantes.
- Centraliser les données événements dans une source statique typée, réutilisée par la section et la page.
- Rendre la navigation vers `/evenements` accessible depuis le header et le footer, et faire fonctionner les ancres de l'accueil depuis la nouvelle page.

**Non-Goals:**
- Aucun espace admin, authentification ni écriture de données dans ce changement : la persistance et l'interface d'administration (backend **Supabase**) sont livrées par un changement de suivi `add-events-admin`.
- Aucun système d'inscription, de paiement ou de page de détail par événement.
- Aucune internationalisation supplémentaire (le site reste en français).

## Decisions

### 1. Source de données derrière un accesseur (`src/data/events.ts`)
Un module exporte `type EventItem` et une **fonction d'accès unique `getEvents()`** dont l'implémentation, dans ce changement, retourne un tableau statique typé. Ce choix (accesseur plutôt qu'export direct du tableau) est structurant : il isole les composants de l'origine des données, si bien que le changement de suivi `add-events-admin` pourra remplacer le corps de `getEvents()` par une requête Supabase **sans modifier un seul composant**. `EventItem` est aligné sur la future table `events` (colonnes ↔ champs) :
```ts
type EventCategory = "evenement" | "formation";
type EventItem = {
  id: string;
  category: EventCategory;
  title: string;
  description: string;
  date: string;        // format affichable, ex. "Mer, 10 Jan 2026"
  location: string;    // ex. "En ligne"
  image: string;       // chemin dans /public (ou URL Supabase Storage à terme)
  status: "à-venir";   // badge « À venir »
};

export function getEvents(): EventItem[] { /* statique aujourd'hui, Supabase demain */ }
```
La section d'accueil consomme `getEvents().slice(0, 3)` ; la page consomme la liste complète. Alternatives écartées : exporter le tableau brut (couplerait les composants à la forme statique) ; dupliquer les données dans chaque composant (risque de divergence). Lors du passage à Supabase, `getEvents()` deviendra `async` et les composants consommateurs seront convertis en Server Components ou en fetch côté serveur — impact localisé, prévu par cette abstraction.

### 2. Arborescence des composants (`src/components/events/`)
Sur le modèle de `project/` et `CTA/`, avec un module SCSS par composant :
- `events-preview/` — section d'accueil (titre, sous-titre, 3 cartes, lien « Voir tous les événements »).
- `events-hero/` — hero de la page dédiée (fil d'Ariane, titre, cercles décoratifs, chevron de scroll).
- `events-filter/` — barre de filtres « Tous / Événements / Formations » (état local `useState`).
- `events-grid/` — grille responsive rendant les cartes filtrées.
- `event-card/` — carte réutilisée par l'aperçu et la grille (image, badge statut, catégorie, date, titre, description, lieu).

Le filtrage vit dans un composant client parent (`events-grid` ou un wrapper `"use client"`) qui détient l'état actif et passe la liste filtrée aux cartes. `EventCard` reste présentational et réutilisable entre accueil et page.

### 3. Page `/evenements`
`src/app/evenements/page.tsx` suit le patron de `/faq` : export `metadata` (`title`, `description`) + composition `<Header /> <main>{hero, filtres+grille, CTA}</main> <Footer currentPage=... />`. Réutilisation du `CTASection` existant possible pour la bande finale, ou d'un CTA local si le texte diffère (« Rejoignez l'aventure… / Contactez-nous »).

### 4. Navigation cross-page
- **Header** : ajout de `{ label: "Événements", href: "/evenements" }`. Le header distingue désormais les liens d'ancre (`#…`, via `scrollToSection`) des liens de route (`/…`, via `next/link`). Pour que les ancres de l'accueil fonctionnent depuis `/evenements`, on aligne le header sur le mécanisme déjà présent dans le footer : soit une prop `currentPage`, soit une détection de la route courante (`usePathname`) transformant `#x` en `/#x` quand on n'est pas sur l'accueil. Décision : réutiliser l'approche `currentPage` existante pour rester cohérent avec le footer.
- **Footer** : ajout de `{ href: "/evenements", label: "Événements", isInternal: false }` dans `infoLinks`, et passage de `currentPage="events"` (extension du type `currentPageType`) depuis la page `/evenements`.

### 5. Réutilisation du style existant
`SectionReveal` pour les animations, `next/image` pour les visuels (dimensions explicites comme dans `project.tsx`), tokens Tailwind/SCSS existants (`text-primary`, variables de couleur violette du thème). Aucune nouvelle dépendance.

## Risks / Trade-offs

- **Ancres cross-page cassées** → Aligner header et footer sur le même mécanisme `currentPage`/`usePathname` et tester la navigation depuis `/evenements` vers `#contact`, `#services`, etc.
- **Extension du type `currentPageType`** (`"landing-page" | "faq"` → +`"events"`) touche le footer partagé → changement additif, valeur par défaut inchangée ; vérifier la page FAQ après modification.
- **Données statiques figées** → assumé pour cette itération ; l'événement passé restera affiché tant que le fichier n'est pas mis à jour manuellement. Un CMS pourra remplacer `src/data/events.ts` plus tard sans changer l'interface des composants.
- **Assets manquants** → prévoir des images de remplacement dans `public/` ; à défaut, réutiliser des visuels existants pour ne pas casser le rendu.
- **Cohérence responsive** → la grille doit passer de 3 colonnes (desktop) à 1 colonne (mobile) comme la maquette ; réutiliser les patterns de grille de `project.module.scss`.

## Migration Plan

Changement purement additif et front-end : nouveaux fichiers + modifications de `page.tsx`, `header.tsx`, `footer.tsx`. Déploiement standard (build Next.js). Rollback = revert du commit ; aucune migration de données ni impact backend.

## Open Questions

- La bande CTA de la page réutilise-t-elle `CTASection` tel quel ou faut-il un texte dédié (« Rejoignez l'aventure dès aujourd'hui… ») ? → défaut : CTA dédié conforme au PDF.
- Les images des cartes seront-elles fournies par le client ou faut-il des placeholders temporaires ? → défaut : placeholders réutilisant des visuels existants de `public/`.
