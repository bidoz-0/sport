import { hardMin, type Session } from '@/engine';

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
