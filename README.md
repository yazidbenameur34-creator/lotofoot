# LotoFoot Studio

LotoFoot Studio est un petit logiciel web local pour préparer des grilles Loto Foot sans créer de compte et sans installer de dépendances.

## Fonctionnalités

- Choix du format de grille : Loto Foot 7, 8, 12 ou 15.
- Saisie libre des affiches à pronostiquer.
- Sélection simple, double ou triple sur chaque match (`1`, `N`, `2`).
- Calcul automatique du nombre de combinaisons et du coût estimé selon la mise de base.
- Profil de risque de la grille : simple, prudent, équilibré ou agressif.
- Génération aléatoire d'une grille pour démarrer rapidement.
- Notes personnelles et sauvegarde locale dans le navigateur.

## Lancer le logiciel

Ouvre directement `index.html` dans ton navigateur, ou lance un petit serveur local :

```bash
python3 -m http.server 8000
```

Puis va sur <http://localhost:8000>.

## Tests

Les règles de calcul principales sont couvertes par un test Node.js :

```bash
node tests/app.test.mjs
```
