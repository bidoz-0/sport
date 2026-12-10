import { hardMin, type PlannedSession, type Session } from '@/engine';
import { structureRows } from '@/lib/ui/format';

/** Barre de séance : un segment par bloc, longueur proportionnelle à la durée. */
export function SessionTrack({ session, small, draw }: { session: Session; small?: boolean; draw?: boolean }) {
  return (
    <div className={['track', small ? 'small' : '', draw ? 'draw' : ''].join(' ')} aria-hidden="true">
      {session.blocks.map((b, i) => (
        <span key={i} className={'b ' + b.kind} style={{ ['--g' as string]: b.dur }} />
      ))}
    </div>
  );
}

export function SessionLegend({ session }: { session: Session }) {
  const hard = hardMin(session) > 0;
  return (
    <div className="legend">
      <span><i />facile</span>
      {hard && <span><i className="hard" />intense</span>}
    </div>
  );
}

/** Structure de la séance, une ligne par bloc : ce qu'on court et à quelle allure. */
export function StructureList({ session }: { session: PlannedSession }) {
  return (
    <ul className="struct">
      {structureRows(session).map((r, i) => (
        <li key={i} className={r.hard ? 'hard' : undefined}>
          <span className="what">{r.what}</span>
          <span className="pace num">{r.pace}<small> /km</small></span>
        </li>
      ))}
    </ul>
  );
}
