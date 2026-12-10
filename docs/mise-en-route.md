# Mise en route

Trois étapes, toutes gratuites, environ 10 minutes. Il n'y a ni serveur, ni base de données, ni compte à créer chez nous : l'appli est un site statique et tout ce qu'elle garde (clés, plan) reste **sur ton iPhone**.

## 1. Publier l'appli (une seule fois, sur ton ordinateur ou ton téléphone)

1. Sur GitHub, ouvre le repo `bidoz-0/sport` > **Settings > Pages**.
2. Dans **Build and deployment > Source**, choisis **GitHub Actions**.
3. Une fois la PR fusionnée, l'onglet **Actions** publie l'appli tout seul (1 à 2 minutes, et à chaque mise à jour).

L'adresse est `https://bidoz-0.github.io/sport/`.

## 2. Installer sur l'iPhone

1. Ouvre l'adresse ci-dessus **dans Safari**.
2. **Partager > Sur l'écran d'accueil**.

L'icône Allure apparaît. À ce stade l'appli tourne sur un **coureur fictif**, et le dit à l'écran.

## 3. Relier ta montre (une seule fois)

1. Crée un compte sur [intervals.icu](https://intervals.icu) et relie-le à **Garmin Connect** (Settings > Connections > Garmin). Il importe tes activités, ton sommeil, ton HRV et ta FC de repos.
2. Dans intervals.icu : **Settings > Developer Settings** : génère une **API Key** et note ton **Athlete ID** (de la forme `i123456`).
3. Dans l'appli : **Réglages**, colle les deux, **Enregistrer et synchroniser**.

Facultatif : une clé Gemini ([Google AI Studio](https://aistudio.google.com), Get API key) à coller au même endroit. Le coach discuté n'est pas encore codé. Sur l'offre gratuite, Google peut utiliser les textes envoyés pour améliorer ses modèles.

## À savoir

- **Les clés restent sur le téléphone** (stockage de Safari). Elles ne partent qu'à intervals.icu et à Google. Le repo est public : n'y écris jamais de clé.
- **Les données sont locales** : si tu réinstalles l'appli ou effaces les données de Safari, il faut recoller les clés. Le plan se refait en un bouton.
- **Pas de tâche du matin** : sans serveur, rien ne tourne quand l'appli est fermée. La synchro se fait à chaque ouverture et avec « Synchroniser maintenant ». Les notifications du matin ne sont pas possibles dans ce montage.
- Si la synchro affiche « intervals.icu est injoignable » alors que ta connexion marche, c'est que intervals.icu refuse les appels depuis un navigateur (CORS). Le plus petit contournement est un mini-relais gratuit (Cloudflare Workers) ; dis-le et je l'ajoute.

## Lancer l'appli sur ton ordinateur (facultatif)

```bash
npm install
npm run dev      # http://localhost:3000
```
