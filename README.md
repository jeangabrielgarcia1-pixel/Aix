# Portfolio de Jean Gabriel Garcia

Ce site statique s’édite dans GitHub depuis le navigateur. Les textes et les fiches des œuvres sont dans `contenu.js`. Les photos sont dans `images/`.

## Ajouter ou remplacer une photo

1. Dans le dépôt GitHub, ouvre **Code**, puis le dossier **images**. Clique sur **Add file** → **Upload files**.
2. Sélectionne tes fichiers. Utilise par exemple `portrait.jpg` pour ton portrait et `toile-01.jpg` à `toile-20.jpg` pour les œuvres. Pour remplacer une photo, charge le nouveau fichier sous le même nom. Tu peux conserver le format PNG, WebP ou AVIF.
3. Clique sur **Commit changes**. Si GitHub affiche une fenêtre de confirmation, choisis **Commit directly to the main branch**, puis **Commit changes**.
4. Si le nom est nouveau, ouvre **contenu.js**, clique sur le crayon **Edit this file**, puis remplis `fichier` dans le bloc `portrait` ou celui de l’emplacement correspondant. Écris seulement le nom avec son extension, par exemple `"toile-03.png"`. Clique sur **Commit changes…**, puis confirme. Pour retirer une œuvre du site, efface le nom dans `fichier`. Si tu veux aussi retirer les octets du dépôt, supprime séparément le fichier et tiens compte de son historique.

## Modifier une légende ou la démarche

Dans **contenu.js**, utilise **Edit this file**, puis **Commit changes…**. Remplis les champs `titre`, `annee`, `dimensions` et `materiaux` dont tu connais la valeur. Le champ `description` sert de texte alternatif. Décris en une phrase ce que l’on voit. Garde les guillemets autour du texte. Utilise `\"` pour insérer un guillemet droit dans une valeur. Les deux paragraphes sont dans `demarche` et la citation dans `presse`.

## Réordonner la galerie et choisir l’accueil

Dans `ordre`, déplace les numéros en gardant chacun une seule fois. Par exemple, commence la liste par `[4, 1, 2, 3, 5,` pour mettre l’œuvre 04 en premier, puis garde la suite jusqu’à 20. Pour afficher l’œuvre 04 à l’accueil, écris `oeuvreAccueil: 4`. Si son fichier est absent, l’accueil montre la première œuvre disponible.

Dans le bloc `video`, modifie `url` et `libelle` si tu souhaites présenter une autre vidéo YouTube.

## Activer le contact ou la publication

Décide d’abord si tu veux afficher un e-mail, un téléphone, les deux ou seulement Aix-en-Provence. Dans `contact`, renseigne uniquement la coordonnée approuvée et écris `actif: true` pour le lien correspondant. Garde les autres valeurs vides dans un dépôt public, y compris dans les versions précédentes.

Après validation de l’aperçu et du contact, prépare un dépôt **Public** pour bénéficier de GitHub Pages avec GitHub Free. Dans **Code** → **Add file** → **Upload files**, importe le contenu décompressé de l’archive à la racine, avec les dossiers `images` et `polices`. Le fichier `index.html` doit se trouver à la racine. Clique sur **Commit changes**.

Ouvre **Settings** → **Pages**. Dans **Build and deployment**, sélectionne **Deploy from a branch**, choisis `main` et `/(root)`, puis clique sur **Save**. Quand le déploiement est terminé, retourne à **Settings** → **Pages** et clique sur **Visit site** pour ouvrir l’adresse publiée. Tes prochains changements sur `main` seront déployés automatiquement.

## Compter les agrandissements d’œuvres

Après avoir créé ton site sur [GoatCounter](https://www.goatcounter.com/), ouvre `contenu.js` dans GitHub et renseigne `goatCounter` avec l’adresse HTTPS de ton tableau de bord. N’ajoute pas de clé API au dépôt.

Dans GoatCounter, les événements `toile-01` à `toile-20` correspondent aux photos affichées en grand. Sélectionne le fuseau **Europe/Paris** pour lire les chiffres quotidiens à l’heure d’Aix-en-Provence.
