# Project Knight — Chevalier des Ténèbres

Prototype web Dark Fantasy refactorisé en modules ES pour Vite. L'interface et les règles du prototype sont conservées; les fonctionnalités natives (Web Audio API, SVG et localStorage) restent côté navigateur.

## Lancer en local

```bash
npm install
npm run dev
```

Ouvrir l'URL affichée par Vite (généralement http://localhost:5173). Pour vérifier la compilation : `npm run build`, puis `npm run preview`.

La sauvegarde existante `projectKnightReforgedSave_v1` est reprise et migrée au chargement. Les nouvelles écritures comportent `saveVersion: 2`, avec migration des anciennes sauvegardes et persistance des équipements possédés/équipés.
