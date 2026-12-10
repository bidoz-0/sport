'use client';
import Link from 'next/link';
import { Icon } from './Icon';
import { useCoach } from './CoachProvider';

/** Barre du haut : marque, mention « données simulées », synchro (ou lien pour relier intervals.icu), réglages. */
export function TopBar({ title, simulated, synced }: { title?: string; simulated: boolean; synced: boolean }) {
  const coach = useCoach();
  return (
    <>
      <header className="topbar">
        <div className="brand">
          Allure{simulated && <small>données simulées</small>}
        </div>
        {synced ? (
          <button className={'sync' + (coach.syncing ? ' busy' : '') + (coach.syncError ? ' err' : '')} onClick={() => void coach.sync()} disabled={coach.syncing}>
            <Icon name="sync" />
            {coach.syncing ? 'Synchro…' : coach.syncError ? 'Réessayer' : 'Synchroniser'}
          </button>
        ) : (
          <Link className="sync off" href="/reglages" aria-label="Relier intervals.icu">
            <Icon name="sync" />
            Relier
          </Link>
        )}
        <Link className="icon-btn" href="/reglages" aria-label="Réglages">
          <Icon name="gear" />
        </Link>
      </header>
      {title && <h1 className="large">{title}</h1>}
    </>
  );
}
