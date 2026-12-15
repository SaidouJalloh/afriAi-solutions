## ADDED Requirements

### Requirement: Rôles de l'équipe

Le système SHALL déterminer l'accès à l'admin par la table `vitrine.membres`. Un compte absent de cette table MUST être refusé, même s'il porte un ancien marqueur `app_metadata.vitrine_role`. Les rôles sont `admin` et `redacteur`.

#### Scenario: Rédacteur et publications
- **WHEN** un rédacteur crée, modifie, publie, met en avant ou supprime une publication, y compris celle d'un autre membre
- **THEN** l'opération réussit

#### Scenario: Compte connecté non membre
- **WHEN** un compte authentifié absent de `vitrine.membres` tente de lire les brouillons ou d'écrire
- **THEN** il ne voit que les publications publiées et toute écriture est refusée

#### Scenario: Retrait immédiat
- **WHEN** l'admin retire un rédacteur
- **THEN** le compte Auth et sa fiche sont supprimés, ses droits sont coupés immédiatement et ses publications restent

### Requirement: Gestion des comptes réservée à l'admin

Seul l'admin SHALL accéder à `/admin/comptes` et aux actions de comptes. Un rédacteur MUST ne pas pouvoir modifier une fiche membre, ni la sienne (pas de promotion possible).

#### Scenario: Rédacteur sur la page des comptes
- **WHEN** un rédacteur ouvre `/admin/comptes`
- **THEN** il est redirigé vers la liste des publications

#### Scenario: Auto-promotion
- **WHEN** un rédacteur tente de passer son rôle à `admin` par l'API
- **THEN** la base refuse la modification

### Requirement: Mot de passe provisoire

Un compte créé ou réinitialisé par l'admin SHALL recevoir un mot de passe provisoire d'au moins 10 caractères et MUST le remplacer avant d'accéder à l'admin.

#### Scenario: Première connexion
- **WHEN** un rédacteur se connecte avec son mot de passe provisoire
- **THEN** il est redirigé vers `/admin/mot-de-passe` et toute autre page de l'admin l'y renvoie jusqu'au changement

#### Scenario: Changement effectué
- **WHEN** il enregistre un nouveau mot de passe valide et confirmé
- **THEN** l'obligation est levée et il arrive sur la liste des publications
