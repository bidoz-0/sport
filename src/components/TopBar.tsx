import Link from 'next/link';
import { Icon } from './Icon';

/** Barre du haut : marque, mention « données simulées », état de la synchro, réglages. */
export function TopBar({ title, simulated, synced }: { title?: string; simulated: boolean; synced: boolean }) {
  return (
    <>
      <header className="topbar">
        <div className="brand">
          Allure{simulated && <small>données simulées</small>}
        </div>
        {!synced && (
          <Link className="sync off" href="/reglages" aria-label="intervals.icu n’est pas relié : voir les réglages">
            <Icon name="sync" />
            Non relié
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
