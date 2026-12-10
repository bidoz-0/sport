'use client';
import { useEffect } from 'react';
import type { PlannedSession } from '@/engine';
import { structureRows } from '@/lib/ui/format';

/** Mode séance : plein écran, allures en très gros, à lire dehors avant et pendant la course. */
export function RunMode({ session, onClose }: { session: PlannedSession; onClose: () => void }) {
  useEffect(() => {
    const k = (e: KeyboardEvent) => e.key === 'Escape' && onClose();
    document.addEventListener('keydown', k);
    return () => document.removeEventListener('keydown', k);
  }, [onClose]);
  return (
    <div className="runmode" role="dialog" aria-modal="true" aria-label={session.title}>
      <div className="inner">
        <div className="top">
          <h1>{session.title}</h1>
          <button className="btn quiet" onClick={onClose}>Fermer</button>
        </div>
        <div className="rm-list">
          {structureRows(session).map((r, i) => (
            <div key={i} className={'rm-row' + (r.hard ? ' hard' : '')}>
              <span className="what">{r.what}</span>
              <span className="dur num">{Math.round(r.min)} min</span>
              <span className="pace">{r.pace}<small> /km</small></span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
