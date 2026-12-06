# Maison 7 — La carte

Site de carte pour **Maison 7, café de spécialité à Nouakchott**. Page unique, statique,
en français, pensée d'abord pour l'ouverture par QR code sur téléphone.

## Aperçu local

```powershell
python -m http.server 4173
```

Puis ouvrir `http://127.0.0.1:4173/`. Le site fonctionne aussi en ouvrant
directement `index.html`.

## Structure

```
index.html            page (générée en partie par build.mjs)
assets/css/styles.css design system
assets/js/app.js      navigation active, apparitions, lightbox accessible
data/menu.json        source de vérité de la carte
assets/images/        photos optimisées en WebP (480 et 960 px de large)
fonts/                polices locales (Fraunces, Archivo)
build.mjs             injecte la carte, la note et les données structurées
menu.md               carte d'origine fournie
```

## Modifier la carte

1. Éditer `data/menu.json` : catégories, noms, prix, `slug` d'image et texte alternatif.
2. Ajouter les photos `assets/images/<slug>-480.webp` et `<slug>-960.webp`
   (cadrage portrait 4:5, WebP).
3. Régénérer le HTML :

```powershell
node build.mjs
```

Le script vérifie que chaque `slug` est unique et que toutes les images existent,
puis reconstruit les sections, la navigation, la note sur les laits végétaux et le
JSON-LD `Menu`. Il s'arrête avec une erreur si un fichier manque.

## Contenu

Les noms et les prix proviennent exclusivement de `menu.md`. Aucune adresse,
aucun horaire, aucun contact et aucun réseau social n'ont été inventés : ces
informations n'étaient pas fournies.

Photographies : [Pexels](https://www.pexels.com) (licence Pexels).
