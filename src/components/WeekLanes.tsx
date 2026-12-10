import type { PlannedSession, Week } from '@/engine';
import { DAY_LETTER, cap, frDate, slotCode } from '@/lib/ui/format';

/** Calendrier : une ligne par semaine, sept cases. adapted : séance du jour remplacée ce matin. */
export function WeekLanes({ weeks, todayIso, adapted }: { weeks: Week[]; todayIso: string; adapted?: PlannedSession | null }) {
  const first = weeks[0]!;
  const todayCol = first.sessions.findIndex(s => s.date === todayIso);
  return (
    <>
      <div className="days" aria-hidden="true">
        <span />
        {DAY_LETTER.map((l, i) => (
          <span key={i} className={i === todayCol ? 'today' : undefined}>{l}</span>
        ))}
      </div>
      <div className="lanes">
        {weeks.map(w => {
          const maxMin = Math.max(...w.sessions.map(x => x.min), 1);
          return (
            <div className="lane" key={w.index}>
              <span className="no" aria-label={'Semaine ' + (w.index + 1)}>{w.index - first.index + 1}</span>
              {w.sessions.map(s0 => {
                const isAdapted = !!adapted && s0.date === todayIso;
                const s = isAdapted ? adapted! : s0;
                const cls = ['slot', s.type, s.date === todayIso ? 'is-today' : '', isAdapted ? 'adapted' : ''].join(' ');
                return (
                  <div key={s0.id} className={cls} role="img" aria-label={cap(frDate(s.date, { weekday: 'long', day: 'numeric' })) + ' : ' + s.title}>
                    <span className="slotbar" style={{ width: (s.min ? Math.max(30, Math.round((s.min / maxMin) * 100)) : 0) + '%' }} />
                    <b>{slotCode(s) || (isAdapted ? 'R' : '')}</b>
                    <small>{s.km ? Math.round(s.km) : ''}</small>
                  </div>
                );
              })}
            </div>
          );
        })}
      </div>
    </>
  );
}
