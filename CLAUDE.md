# Allure — coach course à pied perso

Appli pour un seul utilisateur : elle lit les données de sa montre Garmin (via intervals.icu), propose un objectif chiffré, construit et adapte un plan, et fait le bilan de chaque course.

## Au début de chaque session

Lis **`ETAT-DU-PROJET.md`** : où on en est, ce qui est décidé, la prochaine étape. Reprends à partir de là.

## À la fin de chaque session

Mets à jour `ETAT-DU-PROJET.md` : ce qui a été fait, les décisions prises, la prochaine étape. Commit et push.

## Où trouver quoi

- `SPEC.md` : la spec validée. **Source de vérité fonctionnelle** : toute nouvelle fonctionnalité doit y être ajoutée.
- `PRODUCT.md` : la fiche produit lue par le skill impeccable (utilisateur, ton, contraintes).
- `DESIGN.md` et `.impeccable/design.json` : le système visuel : le style standard des applis de sport, au niveau de Strava et Garmin Connect (tokens, règles, composants).
- `docs/brief-prototype.md` : le brief UX des écrans.
- `CONTEXT.md` : le glossaire du domaine (séance, phase, VDOT, garde-fou…). Les noms dans le code et les tests suivent ce vocabulaire.
- `src/engine/` : le moteur de règles en TypeScript, sans DOM ni réseau, avec ses tests (`npm test`). **C'est la référence** pour la vraie appli.
- `src/app/` : la vraie appli (Next.js exporté en site statique, installable sur l'iPhone) ; `src/lib/` : sa logique (données, stockage sur le téléphone, lecture d'intervals.icu), testée.
- `docs/mise-en-route.md` : ce que l'utilisateur doit faire pour déployer (GitHub Pages, installation sur l'iPhone, intervals.icu, Gemini). Pas de serveur ni de variables d'environnement : les clés se saisissent dans les Réglages de l'appli et restent sur le téléphone.
- `prototype/` : le prototype publié sur claude.ai. Son `engine.js` est l'ancienne version du moteur ; le moteur TypeScript l'a corrigé sur plusieurs garde-fous (voir `ETAT-DU-PROJET.md`).

## Règles du projet

- **Langue** : on parle français avec l'utilisateur. Interface en français, km, min/km, tutoiement. Le ton du coach est technique et neutre : chiffres d'abord, pas de flatterie.
- **Budget 0 €** : uniquement des offres gratuites (GitHub Pages, API Gemini gratuite, intervals.icu).
- **Les garde-fous gagnent toujours.** Toute proposition de l'IA passe par le moteur de règles avant d'être appliquée. Les 6 garde-fous sont listés dans `SPEC.md` §3.8.
- **Règles d'entraînement fondées sur les études** : toute règle du moteur est confrontée à la littérature dans `docs/fondements-entrainement.md`, avec son niveau de preuve. Une nouvelle règle y est ajoutée avec ses sources. L'utilisateur n'est pas coach : on décide sur la base des études et on documente, sans lui demander de trancher.
- **Interface** : tout travail visuel passe par le skill `impeccable`. L'orange est réservé à l'effort, à l'action principale de l'écran et à l'onglet actif (voir `DESIGN.md`).
- **Moteur de règles** : on le code et on le modifie tests d'abord (skill `tdd`). Une erreur dans les allures ou les garde-fous fait mal courir l'utilisateur.
- **Données** : dans le prototype, tout est simulé et doit être affiché comme tel. Ne jamais inventer de résultats ni de témoignages.
- **Secrets** : clés intervals.icu et Gemini saisies dans les Réglages de l'appli, stockées sur le téléphone, jamais dans le repo (il est public).

## Republier le prototype

L'artifact claude.ai « Allure » a le slug `336bea69-09c8-4224-8e77-2e89f189a2aa`. Republie-le avec `publish_files` (les fichiers de `prototype/`) plutôt que d'en créer un nouveau, pour garder le même lien.
