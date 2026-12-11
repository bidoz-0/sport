'use client';
import Link from 'next/link';
import { useState } from 'react';
import { formatHours } from '@/engine';
import { Icon } from '@/components/Icon';
import { LaneLegend } from '@/components/LaneLegend';
import { ProvisionalPlan, SyncError } from '@/components/Notices';
import { RunMode } from '@/components/RunMode';
import { SessionTrack, StructureList } from '@/components/SessionTrack';
import { TopBar } from '@/components/TopBar';
import { WeekLanes } from '@/components/WeekLanes';
import { todayView } from '@/lib/coach/today';
import { useCoach } from '@/components/CoachProvider';
import { cap, frDate, keyPace, km1 } from '@/lib/ui/format';

const VERDICT = { pret: 'Prêt', prudence: 'Prudence', repos: 'Repos' } as const;

export default function TodayPage() {
  const coach = useCoach();
  const [running, setRunning] = useState(false);
  const { plan } = coach.state;
  const v = todayView(plan, coach.data.days, coach.todayIso, coach.pain);
  const r = v.readiness;
  const s = v.session;
  const next = plan.weeks.flatMap(w => w.sessions).find(x => x.date > coach.todayIso && x.type !== 'rest');
  const nights = coach.data.days.slice(-29, -1);
  const normSleep = nights.reduce((a, d) => a + d.sleep, 0) / Math.max(1, nights.length);
  const dS = r.sleep - normSleep;
  const dH = r.hrv - r.hrvMean;

  return (
    <>
      <TopBar title="Aujourd’hui" simulated={coach.data.simulated} synced={!coach.data.simulated} />
      <SyncError coach={coach} />
      <ProvisionalPlan coach={coach} />

      {v.adaptation && (
        <div className="changed">
          <h3>Séance modifiée ce matin</h3>
          <div className="swap">
            <s>{v.adaptation.before.title}</s>
            <Icon name="arrow" />
            <span>{v.adaptation.after.title}</span>
          </div>
          <p>{v.adaptation.reason}</p>
        </div>
      )}

      <section className="card" aria-label="Séance du jour">
        <p className="today-head">{cap(frDate(coach.todayIso, { weekday: 'long', day: 'numeric', month: 'long' }))}</p>
        {!s || s.type === 'rest' ? (
          <>
            <h2 className="session-title">Repos</h2>
            {next && (
              <p className="pace-caption">
                Prochaine séance {frDate(next.date, { weekday: 'long' })} : {next.title}, <b className="num">{keyPace(next).text}</b> /km.
              </p>
            )}
          </>
        ) : (
          <>
            <h2 className="session-title">{s.title}</h2>
            <div className={'pace-hero' + (keyPace(s).hard ? ' intense' : '')}>
              <span className="num">{keyPace(s).text}</span>
              <span className="unit">/km</span>
            </div>
            <SessionTrack session={s} draw />
            <StructureList session={s} />
            <div className="facts">
              <div><span>Distance</span><b className="num">{km1(s.km)}<small> km</small></b></div>
              <div><span>Durée</span><b className="num">{Math.round(s.min)}<small> min</small></b></div>
            </div>
            <button className="btn block cta" onClick={() => setRunning(true)}>Démarrer la séance</button>
            <Link className="btn quiet block cta-2" href="/coach">Décaler ou signaler une douleur</Link>
          </>
        )}
      </section>

      {running && s && <RunMode session={s} onClose={() => setRunning(false)} />}

      <section className="card" aria-label="Forme du jour">
        <div className={'verdict v-' + r.verdict}>
          <span className="dot" />
          <b>{VERDICT[r.verdict]}</b>
        </div>
        {!v.adaptation && <p className="verdict-reason">{r.reason}</p>}
        <dl className="readiness">
          <div>
            <dt>Sommeil</dt>
            <dd className="num">{formatHours(r.sleep)}</dd>
            <span className={'delta' + (dS < -0.7 ? ' bad' : '')}>{(dS >= 0 ? '+' : '−') + formatHours(Math.abs(dS)) + ' vs moy.'}</span>
          </div>
          <div>
            <dt>HRV</dt>
            <dd className="num">{Math.round(r.hrv)}<small> ms</small></dd>
            <span className={'delta' + (r.hrvZ < -1 ? ' bad' : '')}>
              {Number.isNaN(dH) ? 'normale en cours' : (dH >= 0 ? '+' : '−') + Math.abs(Math.round(dH)) + ' ms vs moy.'}
            </span>
          </div>
          <div>
            <dt>Charge 7 j</dt>
            <dd className="num">×{r.ratio.toFixed(2).replace('.', ',')}</dd>
            <span className={'delta' + (r.ratio > 1.3 ? ' bad' : '')}>{r.ratio > 1.3 ? 'élevée' : r.ratio < 0.8 ? 'basse' : 'normale'}</span>
          </div>
        </dl>
      </section>

      {v.week && (
        <section className="section">
          <div className="card-head">
            <h2>Cette semaine</h2>
            <span className="num"><b>{Math.round(v.week.km)}</b> km prévus</span>
          </div>
          <WeekLanes weeks={[v.week]} todayIso={coach.todayIso} adapted={v.adaptation?.after} linkTo="/plan" hideNumbers />
          <LaneLegend />
        </section>
      )}
    </>
  );
}
