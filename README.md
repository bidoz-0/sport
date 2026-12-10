# Allure

Coach de course à pied personnel : il lit les données d'une montre Garmin (via intervals.icu), propose un objectif chiffré avec une date, construit un plan d'entraînement (allures Daniels, répartition 80/20, garde-fous), l'adapte chaque jour à la forme et fait le bilan de chaque course.

Ce repo contient pour l'instant la spec et un **prototype** : `prototype/index.html`, avec des données simulées. Ouvre-le dans un navigateur via un petit serveur local, par exemple `python3 -m http.server` dans `prototype/`.

Le moteur de règles (allures Daniels, plan, garde-fous, forme du jour, bilan) est dans `src/engine/`, en TypeScript, avec ses tests : `npm install` puis `npm test`.

- Spec : [`SPEC.md`](SPEC.md)
- Glossaire : [`CONTEXT.md`](CONTEXT.md)
- Où en est le projet : [`ETAT-DU-PROJET.md`](ETAT-DU-PROJET.md)
- Système de design : [`DESIGN.md`](DESIGN.md)
