## 1. Base de données

- [x] 1.1 Ajouter `slug` (trigger `vitrine_prive.definir_slug`, unique et figé), `participation` et `recap`, avec une contrainte qui les réserve aux événements
- [x] 1.2 Créer la table `vitrine.publication_medias` (chemin unique et contrôlé, légende, position, suppression en cascade), avec RLS : lecture publique si l'événement est publié, écriture par l'équipe
- [x] 1.3 Tester dans une transaction annulée : slug et repli, mise à jour du titre, refus sur une formation, chemin invalide, accès anonyme, cascade

## 2. Admin

- [x] 2.1 Schéma zod : participation, compte rendu, galerie (20 photos au plus, sans doublon)
- [x] 2.2 `savePublication` : synchroniser la galerie et supprimer les fichiers retirés ; `deletePublication` : supprimer les photos de la galerie
- [x] 2.3 Formulaire : bloc « Après l'événement », éditeur de galerie (plusieurs fichiers, glisser-déposer, légendes, ordre), envoi des photos avec progression
- [x] 2.4 Liste : afficher le nombre de photos

## 3. Site public

- [x] 3.1 Page `/evenements/[slug]` : génération statique, métadonnées, données structurées `Event`
- [x] 3.2 Galerie et visionneuse (`<dialog>`, flèches, Échap, balayage)
- [x] 3.3 Cartes : lien vers la page détail, badge du nombre de photos, texte du bouton selon l'état

## 4. Vérification

- [x] 4.1 `tsc`, eslint, `next build`
- [x] 4.2 Navigateur, avec des données de test supprimées ensuite : onglet Passés, page détail, visionneuse, événement à venir sur mobile, accueil
- [ ] 4.3 Parcours connecté : créer un événement passé avec plusieurs photos, légendes et réordonnancement, puis le modifier et le supprimer
