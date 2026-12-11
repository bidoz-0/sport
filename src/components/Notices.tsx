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

/** Tant que le coureur n'a pas répondu au questionnaire, le plan est celui du coureur fictif : on le dit et on propose de répondre. */
export function ProvisionalPlan({ coach }: { coach: CoachContext }) {
  if (coach.state.provisional === false) return null;
  return (
    <p className="notice">
      <Icon name="alert" />
      <span><b>Plan provisoire.</b> Il vient de réponses types, pas des tiennes. <Link href="/objectif">Répondre au questionnaire</Link></span>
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
