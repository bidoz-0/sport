# Brief — prototype Allure (shape)

Mode : **Operate** (l'utilisateur fait une tâche : savoir quoi courir, à quelle allure, et rendre compte).
> **Univers remplacé en décembre 2026** : l'utilisateur a rejeté « la piste de nuit » (trop générique). Nouveau style : le standard des applis de sport (voir `DESIGN.md` et `.impeccable/surfaces/prototype-index-html.md`). Les parties « univers » ci-dessous sont historiques ; les écrans, états et interactions restent valables.

Univers d'origine : **La piste de nuit**. Tirage impeccable en mode réduit (seed:cdc5cfc97fbe2846, sans challengers) ; choix de l'utilisateur = la proposition d'impeccable, pas la piste tirée au sort (le dossard).

## 1. Job et public
Le propriétaire seul, sur iPhone. Deux moments clés : **le matin** (lumière intérieure, il veut savoir ce qu'il court aujourd'hui et pourquoi) et **juste avant de courir** (dehors, en plein jour, téléphone à bout de bras : il veut la structure et les allures).

## 2. Résultat attendu
- En un regard : verdict de forme + séance du jour + allure cible.
- Comprendre pourquoi le plan a bougé (avant → après + raison chiffrée).
- Après une course : lire le bilan et donner son ressenti en 2 taps.
- Toutes les données et tous les textes « IA » sont simulés et **affichés comme tels**.

## 3. Direction
- **Univers** : piste d'athlétisme la nuit sous les projecteurs. Fond nuit profond, **rouge brique de la piste = couleur d'effort**, blanc des lignes de couloir pour la structure, blanc froid des projecteurs pour le texte principal.
- **Typo** : chiffres façon numéros de couloir (sans condensé, chiffres tabulaires) pour les allures et les temps ; une sans robuste pour toute l'interface.
- **Geste signature** : **le plan dessiné en couloirs**. Chaque semaine est un couloir, les séances sont des segments le long du couloir, la séance du jour est en couloir 1. Sur Aujourd'hui, la séance est une **bande de piste** où la longueur de chaque bloc = sa durée et la couleur = son intensité (facile en blanc de ligne, intensité en rouge brique).
- L'univers n'apporte que la palette, la typo, la densité et ce geste. La navigation et les contrôles restent ceux d'une appli iPhone standard.

## 4. Périmètre
- Une page HTML unique publiée sur claude.ai, optimisée iPhone (375–430 px).
- Parcours de premier lancement : **Questionnaire → Objectif proposé**.
- Barre d'onglets à 4 onglets : **Aujourd'hui · Plan · Coach · Progression**.
- **Bilan** : s'ouvre depuis la carte « nouvelle course » sur Aujourd'hui, ou depuis une séance passée dans le Plan.
- **Mode séance** plein écran depuis Aujourd'hui.
- **Panneau démo** (bouton discret) : simuler une course qui arrive, une mauvaise nuit, une douleur, ou repartir de zéro.
- Vrai moteur de règles en JS (VDOT, allures Daniels, 80/20, garde-fous, adaptation).
- **À éviter** : anneaux de progression, néon lumineux, badges ou gamification, textes motivants, faux témoignages. Pas de costume de stade (pas de tableau d'affichage ni de cadre de chrono).

## 5. États et ordres de grandeur
- **États** :
  - premier lancement sans profil
  - verdict **Prêt / Prudence / Repos**
  - séance modifiée le matin (avant → après + raison)
  - jour de repos
  - course arrivée, ressenti en attente
  - synchro en cours / terminée / en échec (simulée)
  - douleur signalée
  - objectif révisé
- **Ordres de grandeur** :
  - allures de 3:30 à 7:30 /km
  - 15 à 60 km par semaine
  - 3 à 6 séances par semaine
  - plans de 8 à 24 semaines
  - séances de 30 à 150 min

## 6. Interaction et mise en page
- **Aujourd'hui** :
  - en-tête : nom de l'appli, bouton Synchroniser + heure de la dernière synchro
  - verdict en un mot + phrase d'explication
  - titre de la séance + **allure cible en très gros**
  - bande de piste de la structure
  - bouton « Mode séance »
  - en dessous : sommeil, HRV, fatigue, chacun avec son écart à ta normale
- **Plan** : phases jusqu'à l'objectif (base / développement / affûtage) en haut, puis 2 semaines en couloirs. Les séances passées sont cochées, et un tap ouvre le bilan.
- **Bilan** :
  - prévu vs réalisé superposés sur la bande de piste
  - répartition des zones cardio
  - 3 lignes du coach
  - ressenti 1–10 + commentaire
- **Coach** : discussion + raccourcis (douleur, absence, décaler une séance). Une réponse peut modifier le plan, et la modification est visible.
- **Progression** :
  - VDOT et allures estimées dans le temps
  - volume hebdo
  - temps projeté sur l'objectif vs cible
- **Mouvement** : transitions courtes (150–250 ms), uniquement pour signaler un changement d'état. Désactivées si l'iPhone demande de réduire les animations.

## 7. Contraintes et décisions ouvertes
- Français, km, min/km. Tutoiement, ton technique et neutre.
- Zones tactiles de 44 px minimum, safe areas iPhone, chiffres d'allure au contraste maximal pour la lecture en extérieur.
- Une page claude.ai ne peut joindre ni intervals.icu ni Gemini : tout est simulé dans le prototype.
- Valeurs exactes de couleurs et polices : fixées à la construction, consignées ensuite dans DESIGN.md.
