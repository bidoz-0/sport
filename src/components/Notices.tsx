import Link from 'next/link';
import type { CoachContext } from '@/lib/server/coach';
import { Icon } from './Icon';

/** Rappels honnêtes : données simulées, rien d'enregistré tant que Supabase n'est pas branché. */
export function Notices({ coach }: { coach: CoachContext }) {
  return (
    <>
      {coach.data.simulated && (
        <p className="notice">
          <Icon name="flask" />
          <span><b>Coureur fictif.</b> Sommeil, HRV et courses sont simulés tant qu’intervals.icu n’est pas relié. <Link href="/reglages">Réglages</Link></span>
        </p>
      )}
      {!coach.store.persistent && (
        <p className="notice">
          <Icon name="alert" />
          <span><b>Rien n’est enregistré.</b> Sans base Supabase, le plan est refait à chaque redémarrage du serveur.</span>
        </p>
      )}
    </>
  );
}
