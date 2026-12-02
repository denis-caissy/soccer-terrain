# Soccer terrain

[Ouvrir le site](https://denis-caissy.github.io/soccer-terrain/). Quatorze exercices illustrés, catégories U8 à U17, filtres par poste et par catégorie, quatre formats et séances chronométrées. La page d’entraînement mémorise dans le navigateur seulement les réglages d’âge, de format et de poste, ainsi que les séances terminées (date, durée et surnoms concernés) pour les étoiles, l’objectif hebdomadaire et le graphique des 4 dernières semaines. Les vidéos de référence sont des liens externes.

## Mes séances

Sur le site HTTPS, ouvre **Mes séances**, puis choisis l’archive ZIP d’Apple Santé ou son fichier `export.xml`. L’import reste en mémoire dans l’onglet et n’est ni expédié, ni enregistré, ni synchronisé. Il est effacé sur demande, en quittant la page ou en la rechargeant. L’archive originale n’est pas modifiée. Seules les séances déclarées et les mesures reconnues à leur niveau sont affichées, avec leurs unités d’origine (ou libellés équivalents). Aucun relevé hors séance, profil médical, trajet GPS ou objectif extrapolé.

Le ZIP prend en charge `export.xml` non compressé ou compressé avec DEFLATE. Pour tout ZIP non compatible, extrais `export.xml` avec Fichiers et importe-le directement. Le lecteur a besoin d’un navigateur récent, accepte au plus 1 Go par fichier et 50 000 séances. Aucune donnée réelle n’est requise pour les tests.

## Déploiement et maintenance

GitHub Pages sert les fichiers statiques depuis la racine de `main`. Déploie `index.html`, `performance.html` et `assets/` ensemble. Si `src/performance-worker.js` change, reconstruis `assets/performance-worker.js` par exemple avec Node et `npm install --no-save --package-lock=false saxes@6.0.0 xmlchars@2.2.0 esbuild@0.25.12`, puis `npx esbuild src/performance-worker.js --bundle --minify --target=es2022 --outfile=assets/performance-worker.js`. Les licences des dépendances embarquées sont dans `assets/performance-licenses.txt`.

Les surnoms et les séances terminées sont enregistrés uniquement dans le navigateur; les mesures importées ne sont conservées qu’en mémoire dans l’onglet Mes séances. Le graphique par joueur affiche ses minutes des 4 dernières semaines, avec une étoile sur les semaines de 2 séances ou plus. L’attribution de chaque fichier est manuelle. Le graphique affiche séparément les vitesses moyenne et maximale des séances de course qui contiennent une statistique de vitesse datée, convertie en km/h quand l’unité est reconnue.
