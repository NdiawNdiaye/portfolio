# Guide du portfolio

## Mise en ligne (une seule fois)
1. Crée un compte sur github.com, puis un dépôt **public** nommé par exemple `portfolio`.
2. Dans le dépôt : **Add file > Upload files**. Décompresse le zip et glisse les fichiers eux-mêmes (pas le dossier), puis **Commit changes**.
3. **Settings > Pages** : source « Deploy from a branch », branche **main**, dossier **/ (root)**, puis **Save**.
4. Après une à deux minutes, le site est à l'adresse `https://TON-COMPTE.github.io/portfolio/`.
5. Dans Google Sites, supprime l'ancienne page intégrée, puis crée une intégration pleine page avec cette adresse au lieu du code. Publie.

## Modifier le site
1. Ouvre `https://TON-COMPTE.github.io/portfolio/admin.html`.
2. Change les textes, ajoute ou déplace des projets, puis clique sur **Aperçu**.
3. Clique sur **Publier** et suis les trois étapes affichées.

La page d'édition est visible par qui connaît son adresse, mais seul ton compte GitHub peut publier.

## Changer la photo
Envoie sur GitHub une nouvelle image nommée `photo.jpg` : elle remplace l'ancienne.

## Recevoir les messages directement (facultatif)
Sans réglage, le formulaire ouvre la messagerie du visiteur avec le message prêt.
Pour les recevoir directement : crée un formulaire sur formspree.io, puis colle son code dans **Contact > Code Formspree**. Fais ensuite un essai.

## En cas d'erreur
Sur GitHub, ouvre `contenu.json` puis **History** pour retrouver une ancienne version.

## Les fichiers
- `contenu.json` : tous tes textes
- `admin.html` : la page d'édition
- `index.html`, `site.js`, `style.css` : le site, à ne pas modifier
- `photo.jpg` : ta photo
