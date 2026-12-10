# État du projet

Dernière mise à jour : 10 décembre 2026.

## Où on en est

**Phase actuelle : squelette de la vraie appli (Next.js 16 + Supabase) en place, prêt à déployer sur Vercel. Il tourne sur le coureur fictif tant qu'intervals.icu n'est pas lu.**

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

12. **Squelette de la vraie appli** (10 décembre) : Next.js 16 (App Router, `src/app/`), qui importe `src/engine/` via `@/engine`.
    - **Accès** : mot de passe unique, session signée HMAC dans un cookie `httpOnly` de 30 jours ; vérifiée par le proxy (`src/proxy.ts`) puis revérifiée par chaque page et chaque action. Sans mot de passe configuré, l'accès est fermé.
    - **Écrans** : connexion, Aujourd'hui (séance du jour, forme du jour, adaptation, semaine), Plan (phases, 2 semaines, séances à venir, suite), Progression (temps projeté → objectif, volume, allures), Coach (vide tant que Gemini n'est pas branché), Réglages (état des connexions, refaire le plan, déconnexion). Style repris tel quel du prototype (`src/app/globals.css` = `prototype/app.css` + quelques classes).
    - **Données** : coureur fictif (`src/lib/data/simulated.ts`), affiché comme tel sur chaque écran. Le plan est construit au premier passage puis gardé ; un plan qui enfreint un garde-fou n'est jamais enregistré.
    - **Stockage** : Supabase (une table `coach_state`, une ligne, RLS sans règle, clé secrète côté serveur) ; en mémoire si Supabase n'est pas configuré, avec un avertissement à l'écran.
    - **Tâche du matin** : `/api/cron/matin` (cron Vercel, 1×/jour), protégée par `CRON_SECRET`. Elle calcule la forme du jour ; la notification viendra avec la PWA.
    - Logique testée d'abord (`src/lib/**/*.test.ts`, 42 tests) : session, connexion, configuration, coureur fictif, point de départ (VDOT, volume, plus longue sortie), création du plan, écran Aujourd'hui, stockage, cron, date du jour à l'heure de Paris. 126 tests en tout. La CI lance aussi `next build`.
    - Choix faits sans demander : questionnaire du coureur fictif utilisé tant que le vrai questionnaire n'est pas porté ; date du jour en Europe/Paris ; une seconde d'attente après un mauvais mot de passe plutôt qu'un compteur d'essais (pas de stockage partagé gratuit simple).

## Décisions clés (le détail est dans SPEC.md)

- Données : Garmin → intervals.icu → appli. Pas d'accès direct à Garmin ni à Strava.
- Cerveau : un moteur de règles, avec Gemini (API gratuite) par-dessus pour les textes et la discussion.
- Technique : PWA Next.js sur Vercel, base Supabase, un mot de passe unique.
- Synchro : un bouton, une synchro à l'ouverture et une tâche automatique chaque matin.
- Méthode : allures Daniels (VDOT) et répartition 80/20.

## Points connus à reprendre

- **Corrigé le 10/12 (faible volume)** : les planchers de sortie longue (6 km, 4 km) passaient avant les garde-fous : pour un débutant, le plan dépassait +10 % de la plus longue sortie ou ne baissait pas en semaine allégée. Les planchers sont maintenant plafonnés par le garde-fou 6 et par le volume visé. Test : 1 404 points de départ (2 à 40 km/semaine, 4 distances, 3 à 5 séances).

- Le gain de VDOT par semaine qui sert à proposer l'objectif est une estimation sans source : à recaler sur les vraies données du coureur.
- Garde-fou « +10 % de volume max » : comparé à la **dernière semaine de charge** (les semaines allégées ne comptent pas). Décision par défaut prise par le coach, l'utilisateur ne souhaitant pas trancher ce point technique ; modifiable (voir `SPEC.md` §3.8).
- Le prototype (`prototype/engine.js`) garde l'ancien moteur, avec les défauts listés plus haut. À décider : reporter les corrections dans le prototype, ou attendre la vraie appli.
- Avec 3 séances par semaine et peu de volume au départ, les plans montent lentement : le moteur préfère rester sous la cible que dépasser un garde-fou.
- Le prototype garde son état dans le `localStorage` du navigateur. La vraie appli utilisera Supabase.
- Dettes de style relevées par l'auteur du DESIGN.md :
  - les dettes de l'ancien style (`.seg` en double usage, tailles de titres dans `app.js`) ont été réglées par la refonte ;
  - pas de score de forme en anneau : le moteur ne calcule pas de score et le prototype n'invente pas de métrique. À décider pour la vraie appli ;
  - petits écarts notés dans `DESIGN.md` : l'orange sert aussi aux bulles de l'utilisateur dans le Coach ; le gris le plus clair (#6e6e73) manque de contraste sur les tuiles et les onglets inactifs ;
  - pistes relevées par le relecteur, au niveau Strava/Garmin : tours par km dans le Bilan, bloc en cours et temps restant dans le mode séance, jauge de volume dans « Cette semaine ».

## Prochaine étape

1. **Côté utilisateur** : suivre [`docs/mise-en-route.md`](docs/mise-en-route.md) (mot de passe et secrets, Vercel, Supabase, intervals.icu relié à Garmin, clé Gemini).
2. **Côté code** :
   - ~~squelette Next.js + Supabase~~ (fait) ;
   - lire intervals.icu (activités, sommeil, HRV, FC repos) à la place du coureur fictif, puis écrire les séances dans son calendrier ;
   - porter le questionnaire et l'écran Objectif du prototype (aujourd'hui, le plan part des réponses du coureur fictif) ;
   - bilan de séance et ressenti, enregistrés dans Supabase ;
   - brancher Gemini (coach, bilans rédigés), toujours derrière les garde-fous ;
   - PWA : icône PNG pour l'écran d'accueil iPhone, notifications push ;
   - finir par une revue de sécurité (`security-review`).
