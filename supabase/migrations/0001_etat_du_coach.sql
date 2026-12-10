-- Allure : état du coach (questionnaire, objectif, plan). Une seule ligne : l'appli n'a qu'un coureur.
-- À coller dans Supabase > SQL Editor > New query, puis Run.

create table if not exists public.coach_state (
  id text primary key default 'moi' check (id = 'moi'),
  state jsonb not null,
  updated_at timestamptz not null default now()
);

-- RLS activée sans aucune règle : la clé publique (anon / publishable) ne lit ni n'écrit rien.
-- Seul le serveur de l'appli, avec la clé secrète, y accède (elle contourne la RLS).
alter table public.coach_state enable row level security;
