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
5. **Univers visuel** choisi par l'utilisateur : « la piste de nuit ». Le tirage d'impeccable n'a pas pu joindre son serveur (réseau bloqué), il a tourné en mode réduit.
6. **Prototype** (`prototype/`) :
   - 7 écrans : questionnaire, objectif, Aujourd'hui, Plan, Bilan, Coach, Progression ;
   - un mode séance plein écran et un panneau démo ;
   - le vrai moteur de règles dans `engine.js` : VDOT Daniels, allures, 80/20, phases, garde-fous, forme du jour, adaptation, bilan ;
   - données et textes IA simulés.
7. **Revue de fin impeccable** : deux séries de corrections appliquées. Le seul point resté ouvert côté relecteur (une capture du bouton de synchro en erreur) a été vérifié à la main : le bouton s'affiche bien en ambre avec « Réessayer ».
8. **Système de design** : `DESIGN.md` et `.impeccable/design.json`.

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
  - la classe `.seg` sert à deux choses (barre de couloir et contrôle segmenté) ;
  - deux règles CSS sont déclarées en double ;
  - des tailles de titres sont écrites dans `app.js` au lieu du CSS.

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
