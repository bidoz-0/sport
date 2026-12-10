# Mise en route de la vraie appli

Ce que **toi seul** peux faire, dans l'ordre. Tout est gratuit. Compte environ 40 minutes.
Tu te connectes avec **ton compte Google** : pas de mot de passe à retenir, et l'appli reste connectée sur ton iPhone. Seule ton adresse Google peut entrer.

> « Se connecter avec Apple » n'est pas proposé : Apple l'impose avec un compte développeur à 99 $ par an. On reste à 0 €.

À la fin, tu auras créé ces 6 variables dans Vercel (étape 4) :
`SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_SECRET_KEY`, `ALLOWED_EMAIL`, `CRON_SECRET`, et plus tard `INTERVALS_API_KEY` + `INTERVALS_ATHLETE_ID` et `GEMINI_API_KEY`.

## 1. Créer la base Supabase (offre Free)

1. Va sur [supabase.com](https://supabase.com), connecte-toi, **New project**. Région : **Europe (Paris ou Francfort)**. Note le mot de passe de la base dans ton gestionnaire (l'appli n'en a pas besoin).
2. Quand le projet est prêt : menu **SQL Editor > New query**, colle le contenu de [`supabase/migrations/0001_etat_du_coach.sql`](../supabase/migrations/0001_etat_du_coach.sql), clique **Run**.
3. Note ces trois valeurs (tu les colleras dans Vercel à l'étape 4) :
   - **Project Settings > Data API** : l'URL du projet (`https://xxxx.supabase.co`) → `SUPABASE_URL` ;
   - **Project Settings > API Keys** : la clé **publiable** (`sb_publishable_…`) → `SUPABASE_PUBLISHABLE_KEY` ;
   - même page : crée une clé **secrète** (`sb_secret_…`) → `SUPABASE_SECRET_KEY`. Elle ne s'affiche qu'une fois : copie-la tout de suite.

L'offre gratuite de Supabase met un projet en pause après une semaine sans activité. La tâche du matin lit la base chaque jour, ce qui l'en empêche.

## 2. Créer l'accès Google (Google Cloud, gratuit)

C'est le plus long, mais on ne le fait qu'une fois.

1. Va sur [console.cloud.google.com](https://console.cloud.google.com) avec ton compte Google. En haut, **Sélectionner un projet > Nouveau projet**, nom `Allure`, **Créer**, puis sélectionne-le.
2. Menu **API et services > Écran de consentement OAuth** (ou « Google Auth Platform ») > **Commencer** :
   - Nom de l'appli : `Allure` ; e-mail d'assistance : le tien ;
   - Audience : **Externe** ; e-mail de contact : le tien ; accepte les conditions ; **Créer**.
3. Dans cet écran, rubrique **Audience** : laisse le statut **Test** et, sous **Utilisateurs test**, **Add users** : ajoute **ton adresse Google**. Enregistre.
4. Rubrique **Clients** (ou **Identifiants > Créer des identifiants > ID client OAuth**) > **Créer un client** :
   - Type d'application : **Application Web** ; nom : `Allure` ;
   - **URI de redirection autorisés > Ajouter un URI** : colle l'adresse que Supabase te donne à l'étape 3 ci-dessous (elle se termine par `/auth/v1/callback`) ;
   - **Créer**. Google affiche un **ID client** et un **code secret** : garde-les ouverts pour l'étape suivante.

## 3. Brancher Google dans Supabase

1. Dans Supabase : **Authentication > Sign In / Providers > Google**. Active-le.
2. Sur cette même page, copie l'**URL de rappel (Callback URL)**, de la forme `https://xxxx.supabase.co/auth/v1/callback`, et colle-la dans Google Cloud à l'étape 2.4 si ce n'est pas déjà fait.
3. Colle l'**ID client** et le **code secret** de Google. **Save**.
4. **Authentication > URL Configuration** :
   - **Site URL** : l'adresse de ton appli Vercel (`https://….vercel.app`, étape 4) ;
   - **Redirect URLs** : ajoute `https://….vercel.app/auth/callback`, et `http://localhost:3000/auth/callback` si tu veux la lancer chez toi. **Save**.

## 4. Déployer sur Vercel (offre Hobby, gratuite)

1. Va sur [vercel.com](https://vercel.com), connecte-toi avec GitHub, **Add New… > Project**, choisis le repo `bidoz-0/sport`. Ne change aucun réglage de build.
2. Ouvre **Environment Variables** et ajoute (type **Secret**, environnement **Production**) :

| Clé | Valeur |
|---|---|
| `SUPABASE_URL` | l'URL du projet (étape 1) |
| `SUPABASE_PUBLISHABLE_KEY` | la clé `sb_publishable_…` (étape 1) |
| `SUPABASE_SECRET_KEY` | la clé `sb_secret_…` (étape 1) |
| `ALLOWED_EMAIL` | ton adresse Google, par exemple `prenom.nom@gmail.com` |
| `CRON_SECRET` | une suite au hasard d'au moins 16 caractères. Sur Mac : Terminal, `openssl rand -base64 32`. Sans Mac : un mot de passe généré par ton iPhone |

3. **Deploy**. Note l'adresse obtenue et reviens finir l'étape 3.4 (Site URL et Redirect URLs).
4. Ouvre l'adresse sur ton iPhone, touche **Continuer avec Google**, choisis ton compte. Tu arrives sur Aujourd'hui.
5. Safari : **Partager > Sur l'écran d'accueil**. Ouvre l'appli depuis l'icône et connecte-toi une fois : elle s'en souvient ensuite.

Si tu as changé une variable après le déploiement : **Deployments > … > Redeploy**, sinon elle n'est pas prise en compte.

Dans l'appli, **Réglages** doit afficher « Base de données : Branchée ». Tant que ce n'est pas le cas, l'appli n'enregistre rien et le dit à l'écran.

La tâche du matin tourne seule une fois par jour, entre 5 h 30 et 6 h 30 (heure de Paris, l'hiver) : l'offre gratuite de Vercel ne garantit que l'heure.

## 5. Relier ta montre : intervals.icu

1. Crée un compte sur [intervals.icu](https://intervals.icu) et relie-le à **Garmin Connect** (Settings > Connections > Garmin). Il importe activités, sommeil, HRV et FC de repos.
2. Dans les réglages de la connexion Garmin, active l'envoi des **séances planifiées** vers la montre (« Upload planned workouts »).
3. **Settings > Developer Settings** : génère une **API Key** et note ton **Athlete ID** (de la forme `i123456`).
4. Dans Vercel : `INTERVALS_API_KEY` et `INTERVALS_ATHLETE_ID`, puis Redeploy.

L'appli affiche alors « Clé reçue ». La lecture des données est la prochaine étape de code : d'ici là, tout reste simulé.

## 6. Clé Gemini (coach IA)

1. [Google AI Studio](https://aistudio.google.com) > **Get API key > Create API key** (offre gratuite). Sur l'offre gratuite, Google peut utiliser les textes envoyés pour améliorer ses modèles.
2. Dans Vercel : `GEMINI_API_KEY`, puis Redeploy.

## Lancer l'appli sur ton ordinateur (facultatif)

```bash
npm install
cp .env.example .env.local   # remplis les variables de l'étape 4
npm run dev                  # http://localhost:3000
```
