## 1. Base de données

- [x] 1.1 Migration `vitrine` : table, contraintes, horodatage, droits, RLS, bucket `vitrine-medias` et politiques Storage
- [x] 1.2 Tests RLS (anonyme, compte ordinaire, faux admin via user_metadata, admin) et audit de sécurité Supabase
- [x] 1.3 Compte admin contact@afriaisolutions.com avec `app_metadata.vitrine_role = 'admin'`
- [x] 1.4 `vitrine` exposé dans l’API ; vérifié : lecture publique OK, écriture anonyme refusée (table et bucket), inscriptions désactivées

## 2. Accès Supabase

- [x] 2.1 Clients public (ISR), session (serveur) et navigateur ; variables d'environnement et `.env.example`
- [x] 2.2 Modèle, validation zod partagée, statut et format des dates (heure de Dakar)

## 3. Admin

- [x] 3.1 Proxy `/admin` + `requireAdmin()` ; page de connexion
- [x] 3.2 Liste : statuts, publier/dépublier, mettre en avant, supprimer (confirmation)
- [x] 3.3 Formulaire création/modification avec photo (redimensionnement, envoi, nettoyage) et aperçu de la carte

## 4. Pages publiques

- [x] 4.1 `getEvents()` / `getFeaturedEvents()` sur Supabase, ISR 10 min et régénération à chaque action
- [x] 4.2 Onglet « Passés » avec compteurs, cartes cliquables, visuel de repli, JSON-LD Event
- [x] 4.3 Section d'accueil : mises en avant, masquée si vide

## 5. Vérification

- [x] 5.1 `tsc`, `eslint`, `next build`
- [x] 5.2 Navigateur : redirection `/admin` → connexion, refus des mauvais identifiants, état vide de `/evenements`
- [x] 5.3a Affichage public avec données de test : compteurs, statuts À venir / En cours / Passé, onglet Passés, brouillon invisible, mises en avant sur l’accueil, JSON-LD, mobile
- [ ] 5.3b Parcours admin connecté : création avec photo, modification, dépublication, mise en avant, suppression (à faire par l’admin)
- [ ] 5.4 Netlify : variables d'environnement, déploiement de prévisualisation (proxy `/admin`)
