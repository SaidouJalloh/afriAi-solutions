## ADDED Requirements

### Requirement: Stockage des publications

Le système SHALL stocker les événements et formations dans la table `vitrine.publications` du projet Supabase partagé, sans créer d'objet dans le schéma `public`. Une formation MUST avoir un lien `https://` ; un événement MUST avoir une date de début.

#### Scenario: Formation sans lien refusée
- **WHEN** une formation est enregistrée sans lien
- **THEN** l'enregistrement est refusé avec un message explicite

#### Scenario: Événement sans date refusé
- **WHEN** un événement est enregistré sans date de début
- **THEN** l'enregistrement est refusé avec un message explicite

### Requirement: Accès réservé à l'administrateur

Seul un compte dont `app_metadata.vitrine_role` vaut `admin` SHALL pouvoir créer, modifier, publier, mettre en avant ou supprimer une publication, ou déposer une photo. Les visiteurs MUST ne voir que les publications publiées.

#### Scenario: Visiteur anonyme
- **WHEN** un visiteur interroge l'API avec la clé publique
- **THEN** il ne reçoit que les publications publiées et toute écriture est refusée

#### Scenario: Compte non admin
- **WHEN** un compte connecté sans le rôle admin tente de se connecter à `/admin` ou d'écrire
- **THEN** l'accès est refusé, y compris si le rôle est déclaré dans `user_metadata`

### Requirement: Gestion des publications

L'espace `/admin` SHALL permettre de créer et modifier une publication (type, titre, description courte ≤ 280 caractères, lien et texte du bouton, photo facultative, début/fin, lieu, publiée, mise en avant), avec un aperçu de la carte, et de la publier/dépublier, la mettre en avant ou la supprimer depuis la liste.

#### Scenario: Publication visible immédiatement
- **WHEN** l'admin publie une publication
- **THEN** elle apparaît sur `/evenements` sans redéploiement

#### Scenario: Suppression
- **WHEN** l'admin confirme la suppression d'une publication
- **THEN** la publication et sa photo sont supprimées

### Requirement: Affichage public dynamique

La page `/evenements` SHALL afficher les publications publiées avec les filtres « Tous », « Événements », « Formations » (à venir et en cours) et « Passés » (les plus récentes d'abord), chacun avec son compteur. Une carte ayant un lien MUST ouvrir ce lien dans un nouvel onglet.

#### Scenario: Événement passé
- **WHEN** la date de fin (ou, à défaut, la fin de journée de la date de début) est dépassée
- **THEN** la publication n'apparaît plus que dans l'onglet « Passés », avec le badge « Passé »

#### Scenario: Mise en avant sur l'accueil
- **WHEN** des publications publiées et non passées sont mises en avant
- **THEN** la section d'accueil les affiche en premier, complétées par les prochaines, dans la limite de trois ; sans publication, la section est masquée
