'use client';
import { useState } from 'react';
import { canMove } from '@/engine';
import { Notices } from '@/components/Notices';
import { TopBar } from '@/components/TopBar';
import { useCoach } from '@/components/CoachProvider';
import { movableSessions } from '@/lib/coach/actions';
import { todayView } from '@/lib/coach/today';
import { cap, frDate, km1 } from '@/lib/ui/format';

export default function CoachPage() {
  const coach = useCoach();
  const { plan } = coach.state;
  const v = todayView(plan, coach.data.days, coach.todayIso, coach.pain);
  const [from, setFrom] = useState<number | null>(null);
  const [message, setMessage] = useState<string | null>(null);
  const wi = v.week?.index ?? null;
  const movable = wi === null ? [] : movableSessions(plan, wi, coach.todayIso);
  const week = wi === null ? null : plan.weeks[wi]!;
  const targets = week && from !== null
    ? week.sessions.filter(s => s.type === 'rest' && s.date >= coach.todayIso).map(s => ({ s, check: canMove(plan, wi!, from, s.day) }))
    : [];

  return (
    <>
      <TopBar title="Coach" simulated={coach.data.simulated} synced={!coach.data.simulated} />

      <section className="section">
        <h2>Douleur</h2>
        <button className={'btn ' + (coach.pain ? 'ghost' : 'quiet')} type="button" aria-pressed={coach.pain} onClick={() => { coach.setPain(!coach.pain); setMessage(null); }}>
          {coach.pain ? 'Retirer la douleur signalée' : 'J’ai mal aujourd’hui'}
        </button>
        {coach.pain && (
          <p className="notice" role="status">
            <span><b>Repos.</b> {v.readiness.reason}</span>
          </p>
        )}
      </section>

      <section className="section">
        <h2>Décaler une séance</h2>
        {movable.length === 0 ? (
          <p className="muted">Aucune séance à décaler cette semaine.</p>
        ) : (
          <>
            <div className="rows">
              {movable.map(s => (
                <button key={s.id} type="button" className="row-btn" aria-pressed={from === s.day} onClick={() => { setFrom(from === s.day ? null : s.day); setMessage(null); }}>
                  <span className="what">{cap(frDate(s.date, { weekday: 'long' }))} · {s.title}</span>
                  <span className="muted">{km1(s.km)} km</span>
                </button>
              ))}
            </div>
            {from !== null && (
              <>
                <p className="qh">Vers quel jour de repos ?</p>
                {targets.length === 0 && <p className="muted">Pas de jour de repos libre cette semaine.</p>}
                <div className="rows">
                  {targets.map(({ s, check }) => (
                    <button key={s.id} type="button" className="row-btn" disabled={!check.ok}
                      onClick={() => {
                        const why = coach.moveSession(wi!, from, s.day);
                        setMessage(why ?? 'Séance décalée au ' + frDate(s.date, { weekday: 'long' }) + '.');
                        if (!why) setFrom(null);
                      }}>
                      <span className="what">{cap(frDate(s.date, { weekday: 'long' }))}</span>
                      <span className="muted">{check.ok ? '' : check.why}</span>
                    </button>
                  ))}
                </div>
              </>
            )}
          </>
        )}
        {message && <p className="notice" role="status"><span>{message}</span></p>}
      </section>

      <section className="card empty">
        <h2>Discussion pas encore branchée</h2>
        <p>
          {coach.settings.geminiKey
            ? 'La clé Gemini est en place. La discussion arrive à une prochaine étape.'
            : 'La discussion demandera une clé Gemini (gratuite, Google AI Studio). Les raccourcis ci-dessus marchent déjà sans elle.'}
        </p>
      </section>
      <Notices coach={coach} />
    </>
  );
}
