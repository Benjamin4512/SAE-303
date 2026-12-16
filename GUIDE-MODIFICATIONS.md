# Modifier les textes et les affiches du site

Ouvre le dossier **SiteWeb - Travail** dans VS Code, puis ouvre [data.js](./data.js). C’est là que sont regroupées les 15 fiches et leurs solutions. Tu peux faire ces modifications hors ligne, sans Codex.

Pour lire ce guide avec la mise en page dans VS Code, ouvre-le et appuie sur **Ctrl + Maj + V**.

## 1. Modifier un texte

Dans `data.js`, fais **Ctrl + F** et cherche un titre, par exemple `Eau et irrigation`. Chaque fiche commence par `{` et se termine par `}`. Modifie seulement le texte entre les apostrophes du champ qui t’intéresse.

| Pour changer… | Modifie |
|---|---|
| Le texte de présentation du métier, au-dessus des cinq fiches dans le fichier | `intro` |
| Le titre de la fiche et le texte au survol du graphique | `title` |
| Le mot ou groupe de mots en gras au survol du graphique | `keyword` |
| Le chiffre en grand, avec son unité | `figure` |
| Le paragraphe sous le chiffre | `text` |
| Le titre de la solution associée | `action` |
| Le conseil sous ce titre | `advice` |

Pour afficher « Les **dangers** de l’informatique » au survol, garde le titre complet dans `title` et écris `keyword: 'dangers',` juste en dessous. Recopie exactement le passage du titre, accents et majuscules compris. Si le site ne le retrouve pas, il affiche le titre sans gras.

Par exemple, pour raccourcir le titre de la solution, remplace cette ligne

```js
action: 'Ajuster l’irrigation à chaque parcelle',
```

par celle-ci

```js
action: 'Adapter l’arrosage à chaque parcelle',
```

Garde les virgules en fin de ligne et les apostrophes droites `'` qui entourent le texte. Dans un mot comme `l’eau`, utilise l’apostrophe courbe `’` pour éviter de couper la phrase dans le code.

Conserve l’ordre des fiches, il détermine leur place sur le graphique.

Pour modifier un lien de la page Sources, cherche la liste `sources` du métier dans `data.js`, juste avant `topics`. Le champ `label` contient le texte cliquable et `url` l’adresse complète du document.

## 2. Remplacer le rectangle gris d’une fiche de données

Les fiches en attente d’une affiche ont déjà un bloc `posters` commenté. Les trois lignes commencent par `//`. Le site les ignore tant que tu laisses ces signes.

1. Exporte ton affiche en PNG. Si tu reprends le titre exact de la fiche, par exemple `Eau et irrigation.png`, le nom est déjà renseigné.
2. Glisse le fichier dans le bon dossier de l’explorateur de VS Code.

   | Métier | Dossier depuis la racine du site |
   |---|---|
   | Agriculture | `assets/img/affiche/agriculture/` |
   | Bureautique | `assets/img/affiche/bureau/` |
   | Bâtiment | `assets/img/affiche/btp/` |

3. Dans `data.js`, cherche `Eau et irrigation` avec **Ctrl + F**. Vérifie le nom dans `file` et adapte-le si besoin, extension comprise. Le site ajoute déjà le dossier du métier. Vérifie aussi que la description `alt` correspond à ton affiche.

```js
        // posters: [
        //   { file: "Eau et irrigation.png", alt: 'Entre 2010 et 2020, plus de 90 % de l’eau prélevée pour l’agriculture en France métropolitaine servait à l’irrigation.' }
        // ],
```

4. Sélectionne les **trois lignes** du bloc existant dans `data.js`. Fais **Ctrl + K**, puis **Ctrl + U** pour retirer les `//`. Tu peux aussi les effacer à la main. Garde la virgule après `]`.
5. Fais **Ctrl + S**. Ouvre `index.html` dans le navigateur, puis choisis **Agriculteur** et la deuxième part du camembert. Si le site est déjà ouvert, fais **Ctrl + F5**.

Pour comparer avec une fiche déjà remplie, cherche `Carburant et énergie directe` au début de `data.js`.

### Si une affiche est déjà présente

- **Tu remplaces l’affiche.** Réutilise le même nom et la même extension dans le même dossier ou modifie la valeur de `file` dans le bloc `posters` existant. Mets aussi `alt` à jour si l’information change.
- **Tu veux deux affiches sur la même fiche.** Cherche `Énergie après les travaux` dans `data.js`. Son bloc `posters` contient deux lignes séparées par une virgule. Chaque ligne a un champ `label` qui donne son nom au bouton de sélection.
- **Le texte à corriger fait partie de l’image.** Corrige la maquette d’origine puis exporte à nouveau le PNG. Les champs de `data.js` modifient le texte du site, pas les pixels du fichier.

## 3. Remplacer le rectangle gris d’une solution

Chaque solution a déjà deux lignes commentées dans `data.js`. Cherche le titre de la solution avec **Ctrl + F**. Juste au-dessus de `action:`, tu trouveras `image` et `alt`. Voici l’exemple de la solution « Ajuster l’irrigation à chaque parcelle ».

```js
        // image: 'assets/img/affiche/agriculture/solution-eau.png',
        // alt: 'Une sonde mesure l’humidité du sol avant l’arrosage.',
```

1. Dépose le fichier dans le dossier du métier indiqué par `image`. Ici, c’est `assets/img/affiche/agriculture/`.
2. Garde le chemin et adapte le nom du fichier si besoin. Vérifie que le texte de `alt` décrit bien ton illustration.
3. Sélectionne les **deux lignes** dans `data.js`, puis fais **Ctrl + K** suivi de **Ctrl + U** pour retirer les `//`.
4. Enregistre avec **Ctrl + S** et actualise le site avec **Ctrl + F5**.

Si la fiche de données n’a pas encore de bloc `posters` actif, elle affichera aussi cette image. Pour avoir deux visuels différents, active `posters` pour la donnée et `image` et `alt` pour la solution.

## 4. Vérifier rapidement

Dans la barre d’adresse du navigateur, garde tout jusqu’à `index.html` inclus, puis remplace ce qui suit par une des fins d’adresse ci-dessous. Appuie sur **Entrée** puis sur **Ctrl + F5**.

| Écran | Fin de l’adresse |
|---|---|
| Eau et irrigation | `#agriculture/donnee/2` |
| Solution correspondante | `#agriculture/action/2` |
| E-mails et numérique | `#bureau/donnee/4` |
| Énergie après les travaux | `#btp/donnee/2` |

Le numéro va de 1 à 5 dans l’ordre des fiches du métier dans `data.js`.

- **Le rectangle reste gris.** Vérifie si tu regardes la donnée ou la solution, puis contrôle que le bloc est dans la bonne fiche et que tu as enregistré.
- **L’image est cassée.** Vérifie le dossier, les majuscules, les accents et l’extension exacte, notamment un éventuel `.png.png`.
- **Le site ne démarre plus.** Regarde les erreurs soulignées en rouge dans VS Code. Vérifie la virgule après `],` et les apostrophes. Au besoin, fais **Ctrl + Z**, puis **Ctrl + S** pour revenir à la dernière version fonctionnelle.

Pour retrouver un texte hors des fiches, utilise **Ctrl + Maj + F** dans VS Code et cherche quelques mots de la phrase. Les titres principaux sont au début de [script.js](./script.js), dans `const titles`.
