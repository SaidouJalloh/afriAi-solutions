## 1. Données

- [x] 1.1 Créer `src/data/events.ts` avec `type EventCategory`, `type EventItem` et un accesseur `getEvents(): EventItem[]` retournant un tableau statique (au moins 6 entrées mêlant `evenement` et `formation`, reprenant les contenus du PDF). Consommer les données via `getEvents()`, jamais via un export direct du tableau (interface stable pour le futur backend Supabase).
- [x] 1.2 Ajouter les images d'illustration des cartes dans `public/` (ou référencer des visuels existants comme placeholders) et pointer les champs `image` vers ces chemins.

## 2. Carte réutilisable

- [x] 2.1 Créer `src/components/events/event-card/event-card.tsx` (présentational) affichant image, badge « À venir », étiquette de catégorie, date, titre, description et lieu à partir d'un `EventItem`.
- [x] 2.2 Créer `event-card.module.scss` reprenant le style des cartes existantes (voir `project.module.scss`), avec badge et étiquette de catégorie conformes à la maquette.

## 3. Section d'accueil « Événements à venir »

- [x] 3.1 Créer `src/components/events/events-preview/events-preview.tsx` : titre, sous-titre, `SectionReveal`, rendu de `events.slice(0, 3)` via `EventCard`, et lien « Voir tous les événements » vers `/evenements`.
- [x] 3.2 Créer `events-preview.module.scss` (grille 3 colonnes desktop → 1 colonne mobile).
- [x] 3.3 Insérer `<EventsPreview />` dans `src/app/page.tsx` à un emplacement cohérent (ex. après `Projects` ou après `FAQ`).

## 4. Page dédiée `/evenements`

- [x] 4.1 Créer `src/components/events/events-hero/events-hero.tsx` + SCSS : fil d'Ariane « AfriAI Solutions > Événements », titre « Événements et cours pour enrichir votre parcours », cercles décoratifs et chevron de scroll.
- [x] 4.2 Créer `src/components/events/events-filter/events-filter.tsx` + SCSS : boutons « Tous / Événements / Formations » avec état actif visuel.
- [x] 4.3 Créer `src/components/events/events-grid/events-grid.tsx` + SCSS (`"use client"`) : détient l'état du filtre, calcule la liste filtrée et rend les `EventCard` ; « Tous » actif par défaut.
- [x] 4.4 Créer une bande CTA dédiée (« Rejoignez l'aventure dès aujourd'hui… » + bouton « Contactez-nous ») ou réutiliser `CTASection`.
- [x] 4.5 Créer `src/app/evenements/page.tsx` : `metadata` (title/description), composition `Header` + `main` (hero, filtres+grille, CTA) + `Footer`.

## 5. Navigation

- [x] 5.1 Ajouter l'entrée « Événements » (`href: "/evenements"`) dans le header desktop et le menu mobile ; distinguer les liens de route (`next/link`) des ancres (`scrollToSection`).
- [x] 5.2 Rendre les ancres de l'accueil fonctionnelles depuis `/evenements` (mécanisme `currentPage`/`usePathname`, aligné sur le footer).
- [x] 5.3 Ajouter « Événements » dans les `infoLinks` du footer et étendre `currentPageType` avec `"events"` ; passer `currentPage="events"` depuis `src/app/evenements/page.tsx`.

## 6. Vérification

- [x] 6.1 `pnpm lint` et build sans erreur TypeScript.
- [x] 6.2 Vérifier le rendu responsive de la section d'accueil et de la page `/evenements` (desktop + mobile).
- [x] 6.3 Tester le filtrage (Tous / Événements / Formations) et la navigation (header, footer, lien « Voir tous les événements », ancres depuis `/evenements`, non-régression de la page `/faq`).
