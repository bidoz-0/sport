'use client';
import { addDays, DISTANCES, formatPace, formatTime, predictRaceTime, toIso, trainingKm, trainingPaces } from '@/engine';
import { Icon } from '@/components/Icon';
import { Notices } from '@/components/Notices';
import { TopBar } from '@/components/TopBar';
import { startingPoint } from '@/lib/coach/start';
import { useCoach } from '@/components/CoachProvider';
import { paceText } from '@/lib/ui/format';

export default function ProgressionPage() {
  const coach = useCoach();
  const { goal, plan } = coach.state;
  const start = startingPoint(coach.data, coach.today);
  const d = DISTANCES[goal.distance];
  const now = predictRaceTime(start.vdot, d.m);
  const p = trainingPaces(start.vdot);

  const pastKm: number[] = [];
  for (let i = 8; i >= 1; i--) {
    const a = toIso(addDays(coach.today, -i * 7));
    const b = toIso(addDays(coach.today, -(i - 1) * 7));
    pastKm.push(coach.data.runs.filter(r => r.date >= a && r.date < b).reduce((x, r) => x + r.km, 0));
  }
  const wi = plan.weeks.findIndex(w => w.sessions.some(s => s.date === coach.todayIso));
  // Plan terminé (aujourd'hui après la dernière séance) : plus rien à venir. Avant le début : on part de la semaine 1.
  const finished = wi === -1 && coach.todayIso > plan.weeks.at(-1)!.sessions.at(-1)!.date;
  // Volume d'entraînement : la course elle-même ne compte pas (sinon la semaine de course gonfle le graphique d'affûtage).
  const planKm = finished ? [] : plan.weeks.slice(Math.max(0, wi), Math.max(0, wi) + 6).map(trainingKm);
  const all = [...pastKm, ...planKm];
  const max = Math.max(...all, 1);

  const rows: [string, string][] = [
    ['Facile', paceText(p.E)],
    ['Marathon', formatPace(p.M)],
    ['Seuil', formatPace(p.T)],
    ['VMA', formatPace(p.I)],
    ['Vite', formatPace(p.R)],
  ];

  return (
    <>
      <TopBar title="Progression" simulated={coach.data.simulated} synced={!coach.data.simulated} />

      <section className="card">
        <div className="finding">
          <span className="num">{formatTime(now)}</span>
          <span className="arrow"><Icon name="arrow" /></span>
          <span className="num goal">{formatTime(goal.time)}</span>
        </div>
        <p className="finding-note">Projeté aujourd’hui, puis objectif sur {d.label} · VDOT {start.vdot.toFixed(1).replace('.', ',')}</p>
      </section>

      <section className="section">
        <h2>Volume hebdo</h2>
        <div className="vols" style={{ ['--n' as string]: all.length }} role="img"
          aria-label={'Volume des 8 dernières semaines puis des ' + planKm.length + ' prochaines'}>
          {all.map((k, i) => (
            <div key={i} className={i >= pastKm.length ? (i === pastKm.length ? 'now' : 'plan') : ''}
              style={{ ['--h' as string]: Math.round((k / max) * 100) + '%' }}>
              {i === pastKm.length && <span className="vk">{Math.round(k)}</span>}
            </div>
          ))}
        </div>
        <div className="keyline">
          <span><i className="box" />réalisé</span>
          <span><i className="boxd" />prévu (km)</span>
        </div>
      </section>

      <section className="section">
        <h2>Tes allures</h2>
        <table>
          <thead><tr><th>Allure</th><th className="r">min/km</th></tr></thead>
          <tbody>
            {rows.map(([name, pace]) => (
              <tr key={name}><td><b>{name}</b></td><td className="r">{pace}</td></tr>
            ))}
          </tbody>
        </table>
      </section>

      <Notices coach={coach} />
    </>
  );
}
