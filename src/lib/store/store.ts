/* Où l'appli garde l'état du coach (objectif, plan).
   Supabase si configuré ; sinon en mémoire, perdu à chaque redémarrage du serveur (l'interface le signale). */
import { createClient } from '@supabase/supabase-js';
import type { CoachState } from '../coach/state';
import type { Config } from '../config';

export interface CoachStore {
  kind: 'supabase' | 'memoire';
  persistent: boolean;
  load(): Promise<CoachState | null>;
  save(state: CoachState): Promise<void>;
}

export function memoryStore(): CoachStore {
  let saved: CoachState | null = null;
  return {
    kind: 'memoire',
    persistent: false,
    load: async () => (saved ? structuredClone(saved) : null),
    save: async s => {
      saved = structuredClone(s);
    },
  };
}

/** Une seule ligne : l'appli n'a qu'un coureur. Table créée par supabase/migrations/0001_etat_du_coach.sql. */
const TABLE = 'coach_state';
const ROW_ID = 'moi';

export function supabaseStore(url: string, secretKey: string): CoachStore {
  const db = createClient(url, secretKey, { auth: { persistSession: false, autoRefreshToken: false } });
  return {
    kind: 'supabase',
    persistent: true,
    async load() {
      const { data, error } = await db.from(TABLE).select('state').eq('id', ROW_ID).maybeSingle();
      if (error) throw new Error('Supabase : lecture impossible (' + error.message + ')');
      return (data?.state as CoachState | undefined) ?? null;
    },
    async save(state) {
      const { error } = await db.from(TABLE).upsert({ id: ROW_ID, state, updated_at: new Date().toISOString() });
      if (error) throw new Error('Supabase : écriture impossible (' + error.message + ')');
    },
  };
}

const shared = memoryStore();

export function chooseStore(config: Config): CoachStore {
  return config.supabase ? supabaseStore(config.supabase.url, config.supabase.secretKey) : shared;
}
