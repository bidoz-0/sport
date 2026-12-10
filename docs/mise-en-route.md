# Mise en route de la vraie appli

Ce que **toi seul** peux faire, dans l'ordre. Tout est gratuit. Compte environ 30 minutes.
L'appli marche dès l'étape 2 (avec le coureur fictif) ; chaque étape suivante branche une vraie donnée.

## 1. Choisir ton mot de passe et générer les secrets

- Un mot de passe de **12 caractères au moins** (une phrase de 3-4 mots, par exemple).
- Deux secrets aléatoires. Sur Mac ou Linux, dans un terminal : `openssl rand -base64 32` (une fois pour `ALLURE_SESSION_SECRET`, une fois pour `CRON_SECRET`). Sinon, n'importe quel générateur de mots de passe, 40 caractères.

Garde-les dans ton gestionnaire de mots de passe. Ne les écris jamais dans le repo (il est public).

## 2. Déployer sur Vercel (offre Hobby, gratuite)

1. Va sur [vercel.com](https://vercel.com), connecte-toi avec GitHub.
2. **Add New… > Project**, choisis le repo `bidoz-0/sport`. Vercel reconnaît Next.js tout seul : ne change rien aux réglages de build.
3. Avant **Deploy**, ouvre **Environment Variables** et ajoute :
   - `ALLURE_PASSWORD` : ton mot de passe ;
   - `ALLURE_SESSION_SECRET` : le premier secret ;
   - `CRON_SECRET` : le second secret.
4. **Deploy**. Ouvre l'adresse donnée (`…vercel.app`) sur ton iPhone, entre ton mot de passe.
5. Dans Safari : **Partager > Sur l'écran d'accueil** pour l'installer comme une appli.

À ce stade, tout est **simulé** (coureur fictif) et **rien n'est enregistré** : l'appli le dit à l'écran.

La tâche du matin tourne seule une fois par jour, entre 5 h 30 et 6 h 30 (heure de Paris, l'hiver) : l'offre gratuite de Vercel ne garantit que l'heure, pas la minute.

## 3. Créer la base Supabase (offre Free)

1. Va sur [supabase.com](https://supabase.com), **New project**. Région : **Europe (Paris ou Francfort)**. Note le mot de passe de la base quelque part (l'appli n'en a pas besoin).
2. Une fois le projet prêt : **SQL Editor > New query**, colle le contenu de [`supabase/migrations/0001_etat_du_coach.sql`](../supabase/migrations/0001_etat_du_coach.sql), **Run**.
3. Récupère :
   - **Project Settings > Data API** : l'URL du projet (`https://xxxx.supabase.co`) → `SUPABASE_URL` ;
   - **Project Settings > API Keys** : une **clé secrète** (`sb_secret_…`, bouton « Create new secret key » si besoin) → `SUPABASE_SECRET_KEY`. À défaut, l'ancienne clé `service_role` marche aussi.
4. Dans Vercel : **Settings > Environment Variables**, ajoute les deux, puis **Deployments > … > Redeploy**.

Dans l'appli, **Réglages** doit afficher « Base de données : Branchée ».

L'offre gratuite de Supabase met un projet en pause après une semaine sans activité. La tâche du matin lit la base chaque jour, ce qui l'en empêche.

## 4. Relier ta montre : intervals.icu

1. Crée un compte sur [intervals.icu](https://intervals.icu) et relie-le à **Garmin Connect** (Settings > Connections > Garmin). Il importe tes activités, ton sommeil, ton HRV et ta FC de repos.
2. Dans les réglages de la connexion Garmin, active l'envoi des **séances planifiées** vers la montre (« Upload planned workouts »).
3. **Settings > Developer Settings** : génère une **API Key** et note ton **Athlete ID** (de la forme `i123456`).
4. Dans Vercel : `INTERVALS_API_KEY` et `INTERVALS_ATHLETE_ID`, puis Redeploy.

L'appli affiche alors « Clé reçue ». La lecture des données est la prochaine étape de code : d'ici là, les données restent simulées.

## 5. Clé Gemini (coach IA)

1. Va sur [Google AI Studio](https://aistudio.google.com), **Get API key > Create API key**. L'offre gratuite suffit. Rappel : sur l'offre gratuite, Google peut utiliser les textes envoyés pour améliorer ses modèles.
2. Dans Vercel : `GEMINI_API_KEY`, puis Redeploy.

## Lancer l'appli sur ton ordinateur (facultatif)

```bash
npm install
cp .env.example .env.local   # puis remplis au moins ALLURE_PASSWORD et ALLURE_SESSION_SECRET
npm run dev                  # http://localhost:3000
```
