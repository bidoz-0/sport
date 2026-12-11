'use client';
import { DISTANCES, formatTime, trainingKm } from '@/engine';
import { Notices } from '@/components/Notices';
import { SessionLegend, SessionTrack } from '@/components/SessionTrack';
import { LaneLegend } from '@/components/LaneLegend';
import { TopBar } from '@/components/TopBar';
import { WeekLanes } from '@/components/WeekLanes';
import { todayView } from '@/lib/coach/today';
import { useCoach } from '@/components/CoachProvider';
import { cap, frDate, km1 } from '@/lib/ui/format';

export default function PlanPage() {
  const coach = useCoach();
  const { plan, goal } = coach.state;
  const v = todayView(plan, coach.data.days, coach.todayIso, coach.pain);
  const wi = v.week?.index ?? (coach.todayIso < plan.weeks[0]!.sessions[0]!.date ? 0 : plan.weeks.length - 1);
  const raceDay = plan.weeks.at(-1)!.sessions.find(s => s.type === 'race') ?? plan.weeks.at(-1)!.sessions[6]!;
  const two = plan.weeks.slice(wi, wi + 2);
  const rest = plan.weeks.slice(wi + 2);
  const max = Math.max(...plan.weeks.map(trainingKm), 1);
  const upcoming = two.flatMap(w => w.sessions).filter(s => s.date >= coach.todayIso && s.type !== 'rest');
  let acc = 0;

  return (
    <>
      <TopBar title="Plan" simulated={coach.data.simulated} synced={!coach.data.simulated} />

      <section className="card">
        <div className="goalline">
          <span className="num">{formatTime(goal.time)}</span>{' '}
          <span className="muted">sur {DISTANCES[goal.distance].label}, {frDate(raceDay.date, { weekday: 'long', day: 'numeric', month: 'short' })}</span>
        </div>
        <div className="phases">
          {plan.phases.map(p => {
            const st = wi >= acc + p.weeks ? 'done' : wi >= acc ? 'on' : '';
            acc += p.weeks;
            return (
              <div key={p.id} className={st} style={{ ['--w' as string]: p.weeks }}>
                <div className="bar" />
                <span>{p.label} · {p.weeks}</span>
              </div>
            );
          })}
        </div>
        <p className="here">Semaine {wi + 1} sur {plan.weeks.length}</p>
      </section>

      <section className="section">
        <h2>Les deux semaines à venir</h2>
        <WeekLanes weeks={two} todayIso={coach.todayIso} adapted={v.adaptation?.after} />
        <LaneLegend />
      </section>

      {upcoming.length > 0 && (
        <section className="section">
          <h2>Séances à venir</h2>
          {upcoming.slice(0, 6).map(s => (
            <div key={s.id} className="detail">
              <h3 className="detail-title">{s.title}</h3>
              <p className="muted small">{cap(frDate(s.date))} · {km1(s.km)} km · {Math.round(s.min)} min</p>
              <SessionTrack session={s} small />
              <SessionLegend session={s} />
            </div>
          ))}
        </section>
      )}

      {rest.length > 0 && (
        <section className="section">
          <h2>Ensuite</h2>
          <div className="future">
            {rest.map(w => {
              const race = w.sessions.some(s => s.type === 'race');
              return (
                <div className="fweek" key={w.index}>
                  <span className="n">{w.index + 1}</span>
                  <span>
                    <span className={'vol ' + (race ? 'race' : w.recovery ? 'rec' : w.taper ? 'tap' : '')}
                      style={{ display: 'block', width: Math.round((trainingKm(w) / max) * 100) + '%' }} />
                  </span>
                  <span className="km">{Math.round(trainingKm(w))} <small>km{w.recovery ? ' · allégée' : race ? ' · course' : ''}</small></span>
                </div>
              );
            })}
          </div>
        </section>
      )}

      <Notices coach={coach} />
    </>
  );
}
