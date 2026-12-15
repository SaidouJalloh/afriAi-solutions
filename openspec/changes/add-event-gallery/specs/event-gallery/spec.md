## ADDED Requirements

### Requirement: Page détail d'un événement

Chaque événement publié SHALL avoir une page `/evenements/[slug]`. Le slug est généré à la création et MUST rester le même si le titre change. Un slug inconnu, une formation ou un brouillon MUST renvoyer une page 404.

#### Scenario: Événement passé avec photos
- **WHEN** un visiteur ouvre la page d'un événement passé qui a un compte rendu et des photos
- **THEN** il voit le rôle d'AfriAI, la date, le lieu, la couverture, le compte rendu et la galerie

#### Scenario: Événement à venir avec lien
- **WHEN** un visiteur ouvre la page d'un événement à venir qui a un lien d'inscription
- **THEN** un bouton « S'inscrire » ouvre ce lien dans un nouvel onglet

### Requirement: Participation d'AfriAI

Un événement SHALL pouvoir préciser le rôle d'AfriAI : organisateur, intervenant, participant ou partenaire. Une formation MUST ne pas en avoir.

#### Scenario: Événement extérieur
- **WHEN** l'équipe publie un événement organisé par un tiers avec la participation « intervenant »
- **THEN** la page affiche « Intervention d'AfriAI » et les données structurées ne désignent pas AfriAI comme organisateur

### Requirement: Galerie de photos

Un événement SHALL accepter jusqu'à 20 photos (JPEG, PNG ou WebP), chacune avec une légende facultative de 140 caractères au plus et une position. Les photos d'un brouillon MUST rester invisibles pour le public.

#### Scenario: Envoi de plusieurs photos
- **WHEN** un membre de l'équipe dépose plusieurs photos, ajoute des légendes, change l'ordre puis enregistre
- **THEN** les photos apparaissent sur la page détail dans cet ordre, avec leurs légendes

#### Scenario: Photo retirée
- **WHEN** un membre retire une photo puis enregistre
- **THEN** la ligne et le fichier sont supprimés

#### Scenario: Suppression de l'événement
- **WHEN** un membre supprime l'événement
- **THEN** la couverture et toutes les photos sont supprimées du stockage

#### Scenario: Visionneuse
- **WHEN** un visiteur clique sur une vignette
- **THEN** la photo s'ouvre en grand ; les flèches et le balayage changent de photo, et Échap ferme la visionneuse en rendant le focus à la vignette
