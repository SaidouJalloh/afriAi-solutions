## ADDED Requirements

### Requirement: Modèle de données des événements

Le système SHALL exposer les événements et formations via un accesseur unique (`getEvents()`) plutôt que par un export direct de la donnée, afin que l'origine des données puisse évoluer (statique aujourd'hui, backend Supabase via le changement de suivi `add-events-admin`) sans modifier les composants consommateurs.

Chaque événement MUST comporter au minimum : un identifiant unique, un titre, une description, une catégorie (`evenement` ou `formation`), une date affichable, un lieu (ex. « En ligne »), une image d'illustration et un statut (ex. « À venir »).

#### Scenario: Accès aux événements via l'accesseur

- **WHEN** un composant appelle l'accesseur des événements
- **THEN** il reçoit une liste d'objets typés exposant identifiant, titre, description, catégorie, date, lieu, image et statut, sans dépendre de l'origine de stockage

#### Scenario: Catégorie contrôlée

- **WHEN** un événement est défini avec une catégorie
- **THEN** cette catégorie SHALL être l'une des valeurs autorisées (`evenement` ou `formation`)

### Requirement: Section « Événements à venir » sur l'accueil

La page d'accueil SHALL présenter une section d'aperçu des événements affichant au plus trois éléments et un lien vers la page dédiée `/evenements`.

La section MUST réutiliser le style visuel des sections existantes (titre, sous-titre, animation `SectionReveal`) et rester cohérente avec le reste du site.

#### Scenario: Aperçu limité

- **WHEN** la page d'accueil est affichée
- **THEN** la section événements montre au maximum trois cartes d'événement

#### Scenario: Accès à la page dédiée

- **WHEN** l'utilisateur active le lien « Voir tous les événements » de la section d'accueil
- **THEN** il est dirigé vers la route `/evenements`

### Requirement: Page dédiée des événements

Le système SHALL fournir une page accessible à la route `/evenements` reprenant la structure de la maquette : un hero avec fil d'Ariane (« AfriAI Solutions > Événements ») et titre, une barre de filtres, une grille de cartes et une bande d'appel à l'action.

La page MUST définir ses métadonnées (`title`, `description`) pour le référencement, à l'image de la page FAQ existante.

#### Scenario: Route disponible

- **WHEN** l'utilisateur navigue vers `/evenements`
- **THEN** la page événements s'affiche avec son hero, ses filtres, sa grille et sa bande CTA

#### Scenario: Métadonnées SEO

- **WHEN** la page `/evenements` est chargée
- **THEN** elle fournit un `title` et une `description` propres à la page

### Requirement: Filtrage par catégorie

La page dédiée SHALL proposer des filtres « Tous », « Événements » et « Formations » permettant de restreindre la grille à la catégorie sélectionnée.

#### Scenario: Filtre « Tous » par défaut

- **WHEN** la page événements est ouverte
- **THEN** le filtre « Tous » est actif et l'ensemble des événements est affiché

#### Scenario: Filtre par catégorie

- **WHEN** l'utilisateur sélectionne le filtre « Formations »
- **THEN** seules les cartes de catégorie `formation` sont affichées et le filtre actif est mis en évidence

### Requirement: Carte d'événement

Chaque événement SHALL être présenté sous forme de carte affichant l'image, le badge de statut (« À venir »), l'étiquette de catégorie, la date, le titre, la description et le lieu.

#### Scenario: Contenu d'une carte

- **WHEN** une carte d'événement est rendue
- **THEN** elle affiche l'image, le badge de statut, la catégorie, la date, le titre, la description et le lieu de l'événement

### Requirement: Points d'entrée de navigation

La navigation du site SHALL exposer un accès à la page événements depuis le header (desktop et mobile) et depuis les liens « Informations » du footer.

Depuis la page `/evenements`, les liens de navigation pointant vers des sections de l'accueil (ex. `#services`, `#contact`) MUST rediriger vers l'accueil avec l'ancre correspondante plutôt que d'échouer sur la page courante.

#### Scenario: Lien dans le header

- **WHEN** l'utilisateur ouvre le menu de navigation (desktop ou mobile)
- **THEN** une entrée « Événements » est présente et mène à `/evenements`

#### Scenario: Ancres cross-page depuis la page événements

- **WHEN** l'utilisateur, situé sur `/evenements`, active un lien de navigation vers une section de l'accueil
- **THEN** il est redirigé vers la page d'accueil positionnée sur la section ciblée
