# Allure — coach course à pied perso — Spec

Spec validée le 2026-12-09 (session de cadrage).

## 1. But

Une appli pour **un seul utilisateur** (moi), **course à pied uniquement** pour l'instant.
Elle joue le rôle d'un coach : elle me questionne, détermine un objectif chiffré et une date,
construit le plan, l'adapte au quotidien et fait le bilan de chaque séance.

## 2. Données

- Chaîne : **montre Garmin → Garmin Connect → intervals.icu → l'appli** (API intervals.icu, clé API perso).
  - Garmin n'a pas d'API ouverte aux particuliers ; Strava ne fournit ni sommeil ni HRV. intervals.icu couvre activités, sommeil, HRV, FC repos, poids.
- **Séances planifiées → montre** : l'appli écrit les séances dans le calendrier intervals.icu, qui les pousse sur Garmin.
- Synchronisation :
  - bouton **« Synchroniser »** dans l'appli ;
  - synchro automatique **à l'ouverture** ;
  - pas de tâche automatique le matin : l'appli n'a pas de serveur, l'ajustement du jour se calcule à chaque ouverture.

## 3. Fonctionnement du coach

### 3.1 Questionnaire de départ
- fréquence d'entraînement souhaitée
- jours disponibles + jour de la sortie longue
- temps max par séance
- historique (ancienneté, records éventuels)
- blessures passées / actuelles
- autres sports, activité physique au travail
- accès piste / côtes
- envie / objectif (même vague)

### 3.2 Objectif
- L'utilisateur donne une envie (ex. « progresser sur 10 km »).
- L'appli analyse le niveau actuel (allures récentes, VO2max Garmin, volume) et **propose un objectif chiffré + une date** (ex. « 10 km en 47:00 d'ici 14 semaines »).
- L'utilisateur accepte ou ajuste. Option : caler sur une vraie course datée.

### 3.3 Méthode
- Allures **Daniels (VDOT)** calculées depuis les performances.
- **Paliers de VDOT dans le plan** : les allures d'entraînement montent par paliers de 4 semaines, du VDOT actuel au VDOT de l'objectif, qu'elles atteignent au **dernier palier** (ex. plan de 12 semaines : semaines 1-4 au VDOT actuel, 5-8 à mi-chemin, 9-12 au VDOT cible). Cela imite la réestimation du VDOT toutes les 4 à 6 semaines après une course ou un test (Daniels). Décision du 11/12/2026 : l'ancienne formule s'arrêtait à 8/12 du gain et la cible n'était jamais utilisée à l'entraînement. Sous 5 semaines de plan, pas de palier : allures au VDOT actuel.
- Répartition **80/20** (80 % facile, 20 % intensité).

### 3.4 Plan
- **Phases** visibles jusqu'à l'objectif (base → développement → affûtage).
- **2 semaines détaillées** séance par séance.
- Réestimation du niveau toutes les ~4 semaines ; l'objectif ou la date peuvent être révisés.

### 3.5 Adaptation
- **Chaque matin** : ajustement selon sommeil, HRV, fatigue → notification si la séance du jour change.
- **Chaque semaine** : replanification des 2 semaines à venir.

### 3.6 Bilan après séance (automatique dès que la course est synchronisée)
- prévu vs réalisé, allures, zones cardio
- points positifs, à corriger, impact sur la suite
- demande du **ressenti** : note d'effort 1–10 + commentaire libre (alimente l'adaptation)

### 3.7 Discussion avec le coach
- chat libre (« j'ai mal au mollet », « je pars 10 jours »…)
- raccourcis : **douleur**, **absence**, **décaler une séance**

### 3.8 Garde-fous (règles que l'IA ne peut jamais enfreindre)
1. Volume hebdo : **+10 % max** d'une semaine à l'autre.
2. Une **semaine allégée toutes les 3–4 semaines**.
3. **Jamais deux séances intenses d'affilée.**
4. Douleur signalée → séance remplacée par repos ou footing facile ; conseil de consulter si ça persiste.
5. HRV ou sommeil très mauvais → intensité du jour annulée.
6. **Aucune sortie plus longue de +10 %** que la plus longue des 30 derniers jours (ajouté le 10/12/2026 : c'est la règle la mieux appuyée par les études pour limiter les blessures).

Chaque règle est confrontée aux études dans [`docs/fondements-entrainement.md`](docs/fondements-entrainement.md), avec son niveau de preuve (bien établie, soutenue en partie, convention).

Règles précises, appliquées par le moteur (`src/engine/`, tests dans `guardrails.test.ts`, `readiness.test.ts`, `adapt.test.ts`) :
- Les volumes se comptent sur les **séances réellement prescrites** (somme des km), pas sur une cible théorique. La course de l'objectif n'est pas comptée.
- Règle 1 : chaque semaine de charge fait au plus +10 % de la **dernière semaine de charge** ; la première semaine se compare au volume actuel du coureur. Décision par défaut (10/12/2026), modifiable : la semaine qui suit une semaine allégée peut donc remonter au niveau d'avant l'allègement, comme le font les plans classiques. Convention de prudence : les études ne montrent pas d'effet net de cette règle.
- Règle 2 : au plus 3 semaines de charge d'affilée ; une semaine allégée fait au plus 90 % de la dernière semaine de charge (le moteur vise 80 %) ; une semaine d'affûtage n'en dépasse jamais le volume.
- Règle 3 : jamais deux séances intenses (qualité ou course) deux jours de suite, y compris du dimanche au lundi suivant. Vaut aussi quand le coureur déplace une séance.
- Règle 4 : douleur → repos, avec le conseil de consulter si elle dure. Plus prudent que ce que les études imposent pour certaines douleurs (tendinopathie), voulu puisque l'appli ne pose pas de diagnostic.
- Règle 5 : l'HRV se compare en logarithme (lnRMSSD) à la normale des 28 jours précédents, à partir de 7 jours d'historique. Nuit à plus de 2 écarts-types sous la normale, ou nuit de moins de 5 h → repos. Nuit à plus de 1 écart-type sous la normale (Kiviniemi 2007), moyenne des 7 derniers jours à plus de 0,5 écart-type sous la normale (AIS 2023), ou nuit de moins de 6 h 20 → plus aucune minute d'intensité. La charge des 7 derniers jours rapportée aux 28 derniers est affichée mais ne change pas le verdict (ratio contesté).
- Règle 6 : chaque sortie fait au plus 110 % de la plus longue des 30 jours qui précèdent ; au départ, on se compare à la plus longue sortie récente du coureur. La course de l'objectif est exclue (Frandsen et al. 2025).
- 80/20 : au plus 20 % du temps de course d'une semaine au-dessus de l'allure facile (semaine de course exceptée).
- Affûtage : 2 semaines pour toutes les distances, volume à 60 % puis 40 % de la dernière semaine de charge, une séance de qualité chaque semaine, même nombre de jours de course (Bosquet et al. 2007).
- Limites de Daniels : répétitions au seuil ≤ 10 % du volume de la semaine, au fractionné ≤ 8 % ; sortie longue ≤ 30 % du volume et ≤ 150 min.
- Un footing ne dépasse ni la sortie longue de la semaine ni la durée maximale d'une séance.

## 4. Cerveau

- **Moteur de règles** = cœur, fonctionne seul (plan, allures, adaptations, garde-fous, bilans chiffrés).
- **Gemini API (offre gratuite, clé Google AI Studio)** par-dessus : bilans rédigés, discussion, nuances.
  - Toute proposition de l'IA passe par les garde-fous avant d'être appliquée.
  - Si quota dépassé / IA indisponible → bascule sur les règles, sans planter.
  - Fournisseur interchangeable (Claude possible plus tard).
  - NB : l'abonnement Gemini (offre étudiant) ne donne pas d'accès API ; l'offre gratuite de l'API est séparée. Sur l'offre gratuite, Google peut utiliser les données envoyées pour améliorer ses modèles.

## 5. Technique (budget 0 €)

- **PWA statique** installée sur iPhone (ajout à l'écran d'accueil). Next.js exporté en fichiers statiques (`output: 'export'`), hébergé gratuitement sur **GitHub Pages** (workflow `.github/workflows/pages.yml`, adresse `https://bidoz-0.github.io/sport/`).
- **Aucun serveur, aucune base, aucun compte** (décision du 10/12/2026 : Vercel + Supabase + connexion Google jugés trop lourds pour un projet perso). Tout est gardé **sur le téléphone** (`localStorage` : réglages, clés, plan, module `src/lib/device/`). Les données sont perdues si Safari efface le site : les clés se recollent, le plan se refait.
- **Clés** (intervals.icu, Gemini) saisies une fois dans les Réglages, jamais dans le repo (public). Elles ne sont envoyées qu'à intervals.icu et à Google. Le site est public : sans compte, l'adresse n'ouvre que le coureur fictif tant qu'aucune clé n'est saisie.
- **intervals.icu appelé depuis le navigateur** (`src/lib/data/intervals.ts`, auth Basic `API_KEY:clé`). Le forum indique que le CORS est activé sur `/api/v1/` ; non vérifié par nous (réseau de dev bloqué). Si le navigateur bloque, contournement prévu : un relais Cloudflare Workers gratuit. Sommeil ou HRV manquant un jour : on reprend la dernière valeur connue. Courses lues sur 12 mois. Niveau (VDOT) : meilleure course d'au moins 3 km des 8 dernières semaines ; à défaut, la meilleure des 12 mois (borne haute après une pause). Pas de mode « reprise après blessure » pour l'instant (écarté par l'utilisateur le 10/12/2026).
- Tant qu'intervals.icu n'est pas relié, l'appli tourne sur le coureur fictif et l'affiche (« données simulées »). Si la lecture échoue, retour au coureur fictif avec le message d'erreur.
- Service worker (`public/sw.js`) : l'appli s'ouvre sans réseau.
- Pas de tâche du matin ni de notification push : impossibles sans serveur.
- La date du jour suit le fuseau de l'appareil.
- Français, km, min/km.
- Code sur **GitHub** (`bidoz-0/sport`). Étapes côté utilisateur : [`docs/mise-en-route.md`](docs/mise-en-route.md).

## 6. Écrans

1. **Questionnaire** de départ
2. **Objectif** proposé (accepter / ajuster)
3. **Aujourd'hui** : séance du jour, état de forme (sommeil, HRV, fatigue), bouton Synchroniser
4. **Plan** : phases + 2 semaines détaillées
5. **Bilan** de séance : prévu vs réalisé, zones, conseil, ressenti
6. **Coach** : discussion + raccourcis
7. **Progression** : allures estimées, volume, trajectoire vers l'objectif
8. *(vraie appli seulement)* **Réglages** : état des connexions (intervals.icu, Gemini), saisie des clés, synchroniser, refaire le plan, tout effacer.

## 7. Style

- **Sombre et sportif**, façon écran de montre, contrasté, une couleur vive pour l'effort.
- Interface conçue avec le skill **impeccable**.

## 8. Prototype (cette session)

- Page web mobile publiée sur claude.ai, ouvrable sur iPhone sans installation.
- **Coureur fictif** avec 8 semaines d'historique simulé (courses, sommeil, HRV).
- **Vrai moteur de règles** en JS : questionnaire → allures Daniels → objectif + date → plan.
- Textes « IA » simulés (une page claude.ai ne peut pas appeler Gemini ni intervals.icu).
- Les 7 écrans ci-dessus.

## 9. À faire côté utilisateur (vraie appli, pas le proto)

- Créer un compte **intervals.icu** et le relier à Garmin Connect ; activer l'envoi des séances planifiées vers Garmin ; récupérer la clé API.
- Générer une clé **Gemini API** gratuite sur Google AI Studio.
- Créer un repo GitHub.

## 10. Ordre de travail

1. Spec (ce document)
2. `/impeccable:impeccable init` → PRODUCT.md
3. `shape` des écrans → construction du prototype
4. `critique` → `polish` → publication
5. Vraie appli : `domain-modeling`, moteur de règles en `tdd`, intégrations, `security-review`
