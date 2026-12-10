import Link from 'next/link';
import type { CoachContext } from './CoachProvider';
import { Icon } from './Icon';

/** Rappels honnêtes : données simulées, et erreur de lecture d'intervals.icu. */
export function Notices({ coach }: { coach: CoachContext }) {
  return (
    <>
      {coach.syncError && (
        <p className="notice">
          <Icon name="alert" />
          <span><b>Synchro impossible.</b> {coach.syncError} <Link href="/reglages">Réglages</Link></span>
        </p>
      )}
      {coach.data.simulated && (
        <p className="notice">
          <Icon name="flask" />
          <span><b>Coureur fictif.</b> Sommeil, HRV et courses sont simulés tant qu’intervals.icu n’est pas relié. <Link href="/reglages">Réglages</Link></span>
        </p>
      )}
    </>
  );
}
