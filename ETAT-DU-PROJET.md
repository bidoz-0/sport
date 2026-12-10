# État du projet

Dernière mise à jour : 10 décembre 2026.

## Où on en est

**Phase actuelle : prototype terminé. La vraie appli n'est pas commencée.**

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

## Décisions clés (le détail est dans SPEC.md)

- Données : Garmin → intervals.icu → appli. Pas d'accès direct à Garmin ni à Strava.
- Cerveau : un moteur de règles, avec Gemini (API gratuite) par-dessus pour les textes et la discussion.
- Technique : PWA Next.js sur Vercel, base Supabase, un mot de passe unique.
- Synchro : un bouton, une synchro à l'ouverture et une tâche automatique chaque matin.
- Méthode : allures Daniels (VDOT) et répartition 80/20.

## Points connus à reprendre

- Garde-fou « +10 % de volume max » : le moteur le compte par rapport à la **dernière semaine de charge**. Les semaines allégées ne comptent pas, donc la semaine qui suit une semaine allégée remonte au niveau d'avant. C'est à faire valider par l'utilisateur.
- Le moteur n'a pas encore de tests automatisés. Seul un script manuel a servi à le vérifier.
- Le prototype garde son état dans le `localStorage` du navigateur. La vraie appli utilisera Supabase.
- Dettes de style relevées par l'auteur du DESIGN.md :
  - les dettes de l'ancien style (`.seg` en double usage, tailles de titres dans `app.js`) ont été réglées par la refonte ;
  - pas de score de forme en anneau : le moteur ne calcule pas de score et le prototype n'invente pas de métrique. À décider pour la vraie appli ;
  - petits écarts notés dans `DESIGN.md` : l'orange sert aussi aux bulles de l'utilisateur dans le Coach ; le gris le plus clair (#6e6e73) manque de contraste sur les tuiles et les onglets inactifs ;
  - pistes relevées par le relecteur, au niveau Strava/Garmin : tours par km dans le Bilan, bloc en cours et temps restant dans le mode séance, jauge de volume dans « Cette semaine ».

## Prochaine étape

1. **Côté utilisateur** :
   - créer un compte intervals.icu et le relier à Garmin Connect ;
   - activer l'envoi des séances planifiées vers Garmin ;
   - générer une clé API intervals.icu ;
   - générer une clé API Gemini gratuite sur Google AI Studio.
2. **Côté code** :
   - `domain-modeling` : écrire `CONTEXT.md` (séance, phase, VDOT, garde-fou…) ;
   - porter `engine.js` en TypeScript avec des tests (`tdd`) ;
   - créer le squelette Next.js + Supabase ;
   - brancher intervals.icu, puis Gemini ;
   - finir par une revue de sécurité (`security-review`).
