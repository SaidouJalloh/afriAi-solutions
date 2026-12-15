## 1. Base de données

- [x] 1.1 Table `vitrine.membres`, fonction `vitrine_prive.role_membre()`, RLS (lecture de sa fiche, lecture de l'équipe par l'admin, aucune écriture)
- [x] 1.2 Politiques de `vitrine.publications` et du bucket `vitrine-medias` ouvertes à `admin` et `redacteur`
- [x] 1.3 Reprise de l'admin existant ; suppression du marqueur `app_metadata.vitrine_role`
- [x] 1.4 Tests RLS simulés (rédacteur, non-membre avec ancien marqueur, admin, anonyme, retrait en cascade) ; conseillers de sécurité

## 2. Serveur

- [x] 2.1 `getStaff` / `requireStaff` / `requireAdminRole` / `getActiveStaff` (rôle lu en base)
- [x] 2.2 Client service (`SUPABASE_SECRET_KEY`), utilisé uniquement après contrôle du rôle admin ou pour lever le drapeau de mot de passe
- [x] 2.3 Proxy : non-membre → connexion ; mot de passe provisoire → `/admin/mot-de-passe` ; rédacteur sur `/admin/comptes` → `/admin`
- [x] 2.4 Actions : création, nouveau mot de passe provisoire, retrait ; changement de mot de passe

## 3. Interface

- [x] 3.1 Onglets Publications / Comptes / Mot de passe ; nom et rôle dans la barre
- [x] 3.2 Page Comptes : formulaire avec générateur, fiche d'identifiants à copier, liste de l'équipe, actions
- [x] 3.3 Page Mot de passe

## 4. Vérification

- [x] 4.1 `tsc`, eslint, `next build`
- [x] 4.2 Redirections anonymes de `/admin/*`
- [ ] 4.3 Parcours connecté : créer un rédacteur, première connexion, changement de mot de passe, publication, retrait (nécessite `SUPABASE_SECRET_KEY`)
- [ ] 4.4 Netlify : ajouter `SUPABASE_SECRET_KEY`
