# État du projet

Dernière mise à jour : 11 décembre 2026.

## Où on en est

**Phase actuelle : appli légère (site statique installable sur l'iPhone, GitHub Pages, aucune base ni compte), qui lit intervals.icu depuis le téléphone. Coureur fictif tant que les clés ne sont pas saisies.**

Le prototype est en ligne (privé, visible par l'utilisateur seulement) : https://claude.ai/artifact/7MHZkMj6fv5GFpwKi3n6fK

## Ce qui est fait

1. **Cadrage** (séance de questions/réponses) : la spec complète est dans `SPEC.md`.
2. **Nom** : Allure.
3. **Fiche produit** pour impeccable : `PRODUCT.md`.
4. **Brief UX** des écrans : `docs/brief-prototype.md`.
5. **Univers visuel** : le premier (« la piste de nuit », tirage impeccable en mode réduit faute de réseau) a été **rejeté** par l'utilisateur, jugé trop générique. Le 10 décembre, un environnement cloud « sport » a été créé pour autoriser `impeccable.style`. Un vrai tirage a été fait (Dossard, Feuille de résultats, Billet + tableau des départs, standard). L'utilisateur a choisi **le style standard des applis de sport**, avec pour barre de qualité **Strava et Garmin Connect**.
6. **Prototype** (`prototype/`) :
   - 7 écrans : questionnaire, objectif, Aujourd'hui, Plan, Bilan, Coach, Progression ;
   - un mode séance plein écran et un panneau démo ;
   - le vrai moteur de règles dans `engine.js` : VDOT Daniels, allures, 80/20, phases, garde-fous, forme du jour, adaptation, bilan ;
   - données et textes IA simulés.
7. **Refonte visuelle** (10 décembre) : fond noir, cartes grises, police système iOS. L'orange est réservé à l'effort, à l'action principale et à l'onglet actif. Revue de fin impeccable : une série de 7 corrections, puis verdict « ship ».
7 bis. **Menus modernisés** (retour de l'utilisateur sur iPhone) : contrôles segmentés iOS (distance, séances, durée, ambition…), liste avec coche façon Réglages (blessures, douleur, séance à décaler), 7 pastilles rondes pour les jours. La barre d'étapes du questionnaire passe en blanc. La page ne se dessine plus sous la barre de l'appli Claude.
7 ter. **Épuration** (demande de l'utilisateur : trop de texte) : phrases d'explication retirées ou raccourcies sur tous les écrans, chiffres seuls dans les tuiles de forme, légende du plan repliée, « km faits / prévus » remplacé par « 8,6 / 27 km ». La mention « données simulées » reste visible.
8. **Système de design** : `DESIGN.md` et `.impeccable/design.json` réécrits pour le nouveau style.
9. **Glossaire** (10 décembre) : `CONTEXT.md` fixe le vocabulaire du domaine (coureur, objectif, VDOT, allures, phase, semaine allégée, séance intense, forme du jour, adaptation, bilan, garde-fou…).
10. **Moteur de règles en TypeScript** (10 décembre) : `src/engine/`, sans DOM ni réseau, 84 tests Vitest (`npm test`), vérifiés aussi par GitHub Actions.
    - Allures et temps prédits vérifiés contre les tables publiées de Daniels (VDOT 40, 50, 60).
    - `checkPlan` vérifie un plan contre les garde-fous 1 à 3 et la règle 80/20 : c'est la porte par laquelle devra passer toute proposition de l'IA. Les règles précises sont dans `SPEC.md` §3.8.
    - Un test génère 1 536 plans (4 distances, 3 à 6 séances, jours et volumes variés) et vérifie qu'aucun n'enfreint un garde-fou.
    - **Défauts du moteur du prototype trouvés par ces tests et corrigés dans la version TypeScript** :
      - les garde-fous de volume étaient vérifiés sur une cible théorique, pas sur les séances prescrites : 1 plan sur 2 dépassait +10 % en réel, et des semaines « allégées » ne l'étaient pas (ex. 29,6 km après 30,5 km) ;
      - la règle 80/20 était dépassée dans la plupart des plans (jusqu'à 36 % d'intensité) ;
      - une séance de qualité pouvait tomber la veille de la course, et rien ne vérifiait le passage du dimanche au lundi ;
      - un footing pouvait être plus long que la sortie longue (14,6 km contre 10 km) ou dépasser la durée maximale choisie ;
      - la douleur ne donnait pas le conseil de consulter (garde-fou 4) ; une nuit de 6,999 h s'affichait « 6 h 60 » ; une séance écourtée faisait planter le bilan.
11. **Règles confrontées aux études** (10 décembre, à la demande de l'utilisateur) : `docs/fondements-entrainement.md` donne pour chaque règle les sources et le niveau de preuve. Changements dans le moteur :
    - **garde-fou 6 ajouté** : aucune sortie plus longue de 10 % que la plus longue des 30 derniers jours (Frandsen et al., BJSM 2025, 5 205 coureurs). Le plan a besoin de la plus longue sortie récente du coureur en entrée ;
    - **affûtage** de 2 semaines pour toutes les distances, volume −40 % puis −60 %, intensité et fréquence gardées (Bosquet et al., 2007) ;
    - **HRV** en logarithme, avec la moyenne glissante sur 7 jours (Kiviniemi 2007, recommandations AIS 2023) ;
    - **ratio de charge 7 j / 28 j retiré** du verdict (contesté : Impellizzeri 2020-2021) ;
    - limites de Daniels : seuil ≤ 10 % et fractionné ≤ 8 % du volume de la semaine, sortie longue ≤ 150 min ;
    - la règle des +10 % par semaine est gardée mais présentée comme convention : les études ne montrent pas d'effet net.

12. **Appli légère** (10 décembre, après le retour de l'utilisateur : Vercel + Supabase + connexion Google, trop lourd pour un projet perso). Squelette Next.js conservé, mais exporté en **site statique** :
    - **Supprimé** : mot de passe, session, proxy, Supabase, tâche du matin, `vercel.json`, `.env.example`, `supabase/`.
    - **Hébergement** : GitHub Pages (workflow `pages.yml`, base `/sport`). Installation : Safari > Sur l'écran d'accueil (icônes PNG, manifeste, service worker).
    - **Stockage** : `localStorage` du téléphone (`src/lib/device/`, testé). Clés intervals.icu et Gemini saisies dans les Réglages.
    - **Lecture d'intervals.icu** (`src/lib/data/intervals.ts`, testé avec un faux réseau et vérifié dans un vrai navigateur avec un faux intervals.icu) : activités de course, sommeil, HRV, FC repos, charge ; VDOT depuis la meilleure course d'au moins 3 km. Un plan bâti sur le coureur fictif est refait dès que les vraies données arrivent.
    - **Non vérifié** : le CORS d'intervals.icu depuis un navigateur (réseau de dev bloqué). Le forum dit qu'il est activé sur `/api/v1/`. Sinon : relais Cloudflare Workers gratuit.
    - Défaut du moteur à faible volume : corrigé (voir « Points connus »).
    - Guide : `docs/mise-en-route.md` (3 étapes).

- **Critique design de l'accueil (10/12/2026)** : 22/40, 20 constats (rapport : `.impeccable/critique/`). Corrigés : bouton « Démarrer la séance » + mode séance plein écran, structure de séance par bloc avec allures, textes secondaires à 15 px, légende des codes sur l'accueil, contraste du gris `--text-3` (AA), créneaux de la semaine cliquables vers Plan, pastille « Relier » / « Synchroniser », erreur de synchro en haut avec « Réessayer », date complète, raison toujours affichée, code mort supprimé. Non traités (choix) : carte « Prêt » compactée (F12), avis sous la barre d'onglets (F18, acceptable), km faits de la semaine (F19, donnée absente).

- **11/12/2026 (iPhone)** : barre d'état iOS passée de `black-translucent` à `black` (le haut des écrans n'est plus flou ni recouvert), écran à hauteur pleine sans rebond. Réglages affiche « Version de l'appli » : date et heure (Paris) de la mise en ligne + n° de commit, pour vérifier que l'appli est à jour. À tester : retirer puis ré-ajouter l'appli à l'écran d'accueil (le style de barre d'état est lu à l'installation).

- **11/12/2026 (nettoyage)** : restes des anciennes pistes retirés (variables d'environnement `.env`, script `start`, option serveur inutile, mentions Supabase/Vercel dans les commentaires et le README, consigne « secrets en variables d'environnement » du CLAUDE.md). Gardés exprès : `prototype/` (c'est l'artifact claude.ai publié, référence visuelle ; son `engine.js` est l'ancien moteur), le moteur, la CI et le workflow Pages.

- **11/12/2026 (audit Gemini, bugs corrigés)** : chaque point a été vérifié dans le code avant correction. Tous les bugs étaient réels, sauf le nettoyage doc (déjà fait par la PR #8).
  - Moteur (tests d'abord) : le VDOT du plan atteint maintenant la cible au dernier palier de 4 semaines (avant : 8/12 du gain sur 12 semaines, documenté dans `SPEC.md` et `docs/fondements-entrainement.md`) ; `readiness` refuse une liste vide et ignore une HRV nulle (plus de NaN) ; « Footing + lignes droites » retombe sur un footing simple quand il n'y a pas la place (plus de bloc de durée négative).
  - Lecture d'intervals.icu : sommeil, HRV et FC de repos se replient chacun de leur côté (la FC de repos ne tombe plus à 0) ; mesures datées après aujourd'hui ignorées ; HRV facultative.
  - Appli : lectures concurrentes (la plus récente gagne), date recalculée au réveil de l'appli, dernière lecture réussie gardée sur le téléphone pour ne pas retomber sur le coureur fictif hors ligne, volume du graphique sans la course, plan terminé sans « prochaines semaines », champs Réglages resynchronisés, Gemini facultatif n'est plus en erreur, écrans pré-chargés hors ligne (vérifié dans un vrai navigateur).
  - Pas de course d'au moins 3 km sur 12 mois : l'appli affiche toujours l'erreur et reste sur le coureur fictif. À traiter avec le questionnaire (saisie d'un temps de référence).

- **11/12/2026 (questionnaire et Objectif)** : écran `/objectif` (4 étapes : objectif et date de course, rythme, historique, objectif proposé avec ambition et durée), porté du prototype, logique pure testée dans `src/lib/coach/onboarding.ts`. Le plan de départ reste celui du coureur fictif, marqué **provisoire** (bannière sur Aujourd'hui) jusqu'à ce que le coureur réponde ; « Refaire le questionnaire » dans Réglages. Test : toutes les durées de 6 à 26 semaines × 4 distances × 3 ambitions donnent un plan sans infraction. Non repris du prototype : l'étape « Santé et contexte » (blessures, autres sports, piste, côtes), car le moteur ne s'en sert pas encore. Date de course : le moteur place la course le dimanche de la dernière semaine.

- **11/12/2026 (actions rapides du Coach, sans Gemini)** : écran Coach avec « J'ai mal aujourd'hui » (garde-fou 4 : repos et conseil de consulter, mémorisé pour la journée) et « Décaler une séance » (vers un jour de repos de la semaine, refusé par `canMove` si deux séances intenses se touchent, puis le plan entier repasse par `checkPlan`). Logique testée dans `src/lib/coach/actions.ts`.
- **Prochaine étape** : bilan de séance (`review.ts` : il faut lire les tours de chaque course dans intervals.icu), puis écriture du plan vers intervals.icu, puis Gemini. 

- **11/12/2026 (sans course de 3 km ou plus)** : Réglages permet de saisir une performance de référence (5 km, 10 km ou semi, temps `mm:ss` ou `h:mm:ss`, plausibilité vérifiée). Elle ne sert que si intervals.icu n'a aucune course d'au moins 3 km sur 12 mois ; une vraie course passe toujours avant. Testé (`reference.test.ts`, `intervals.test.ts`).

## Décisions clés (le détail est dans SPEC.md)

- Données : Garmin → intervals.icu → appli. Pas d'accès direct à Garmin ni à Strava.
- Cerveau : un moteur de règles, avec Gemini (API gratuite) par-dessus pour les textes et la discussion.
- Technique : PWA statique sur GitHub Pages, données sur le téléphone, aucun serveur ni compte.
- Synchro : un bouton et une synchro à chaque ouverture (pas de tâche du matin sans serveur).
- Méthode : allures Daniels (VDOT) et répartition 80/20.

## Points connus à reprendre

- **Corrigé le 10/12 (faible volume)** : les planchers de sortie longue (6 km, 4 km) passaient avant les garde-fous : pour un débutant, le plan dépassait +10 % de la plus longue sortie ou ne baissait pas en semaine allégée. Les planchers sont maintenant plafonnés par le garde-fou 6 et par le volume visé. Test : 1 404 points de départ (2 à 40 km/semaine, 4 distances, 3 à 5 séances).

- Le gain de VDOT par semaine qui sert à proposer l'objectif est une estimation sans source : à recaler sur les vraies données du coureur.
- Garde-fou « +10 % de volume max » : comparé à la **dernière semaine de charge** (les semaines allégées ne comptent pas). Décision par défaut prise par le coach, l'utilisateur ne souhaitant pas trancher ce point technique ; modifiable (voir `SPEC.md` §3.8).
- Le prototype (`prototype/engine.js`) garde l'ancien moteur, avec les défauts listés plus haut. À décider : reporter les corrections dans le prototype, ou attendre la vraie appli.
- Avec 3 séances par semaine et peu de volume au départ, les plans montent lentement : le moteur préfère rester sous la cible que dépasser un garde-fou.
- Le prototype garde son état dans le `localStorage` du navigateur. La vraie appli le garde aussi sur le téléphone (`localStorage`).
- Dettes de style relevées par l'auteur du DESIGN.md :
  - les dettes de l'ancien style (`.seg` en double usage, tailles de titres dans `app.js`) ont été réglées par la refonte ;
  - pas de score de forme en anneau : le moteur ne calcule pas de score et le prototype n'invente pas de métrique. À décider pour la vraie appli ;
  - petits écarts notés dans `DESIGN.md` : l'orange sert aussi aux bulles de l'utilisateur dans le Coach ; le gris le plus clair (#6e6e73) manque de contraste sur les tuiles et les onglets inactifs ;
  - pistes relevées par le relecteur, au niveau Strava/Garmin : tours par km dans le Bilan, bloc en cours et temps restant dans le mode séance, jauge de volume dans « Cette semaine ».

## Prochaine étape

1. **Côté utilisateur** : [`docs/mise-en-route.md`](docs/mise-en-route.md) (activer GitHub Pages, installer sur l'iPhone, coller les clés intervals.icu).
2. **Côté code** :
   - vérifier la synchro avec les vraies clés ; sinon ajouter le relais Cloudflare ;
   - écrire les séances dans le calendrier intervals.icu ;
   - porter le questionnaire et l'écran Objectif du prototype (le plan part des réponses du coureur fictif) ;
   - bilan de séance et ressenti (stockés sur le téléphone) ;
   - brancher Gemini (coach, bilans rédigés), toujours derrière les garde-fous ;
   - revue de sécurité (`security-review`).
