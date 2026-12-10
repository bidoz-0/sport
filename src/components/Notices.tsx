import Link from 'next/link';
import type { CoachContext } from './CoachProvider';
import { Icon } from './Icon';

/** Erreur de lecture d'intervals.icu, à placer en haut de l'écran, avec la reprise. */
export function SyncError({ coach }: { coach: CoachContext }) {
  if (!coach.syncError) return null;
  return (
    <p className="notice warn" role="alert">
      <Icon name="alert" />
      <span>
        <b>Synchro impossible.</b> {coach.syncError}{' '}
        <button className="linklike" onClick={() => void coach.sync()}>Réessayer</button> · <Link href="/reglages">Réglages</Link>
      </span>
    </p>
  );
}

/** Rappel honnête : données simulées tant qu'intervals.icu n'est pas relié. */
export function Notices({ coach, skipSyncError }: { coach: CoachContext; skipSyncError?: boolean }) {
  return (
    <>
      {!skipSyncError && <SyncError coach={coach} />}
      {coach.data.simulated && (
        <p className="notice">
          <Icon name="flask" />
          <span><b>Coureur fictif.</b> Sommeil, HRV et courses sont simulés tant qu’intervals.icu n’est pas relié. <Link href="/reglages">Réglages</Link></span>
        </p>
      )}
    </>
  );
}
