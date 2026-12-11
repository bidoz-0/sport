'use client';
import { useRouter } from 'next/navigation';
import { useMemo, useState } from 'react';
import { DISTANCES, formatTime, phasesFor, proposeGoal, toIso, type Ambition, type DistanceId, type Experience } from '@/engine';
import { Icon } from '@/components/Icon';
import { TopBar } from '@/components/TopBar';
import { useCoach } from '@/components/CoachProvider';
import { startingPoint } from '@/lib/coach/start';
import { answersToQuestionnaire, defaultAnswers, MAX_WEEKS, MIN_WEEKS, raceSunday, rhythmProblem, toggleDay, weeksUntil, type Answers } from '@/lib/coach/onboarding';
import { cap, DAY_LETTER, frDate } from '@/lib/ui/format';

const DAYS_FULL = ['lundi', 'mardi', 'mercredi', 'jeudi', 'vendredi', 'samedi', 'dimanche'];
const AMBITIONS: Ambition[] = ['prudent', 'propose', 'ambitieux'];

function Segmented<T extends string | number>({ label, value, options, onChange }: {
  label: string; value: T; options: { value: T; text: string; small?: string }[]; onChange(v: T): void;
}) {
  return (
    <div className="segmented" role="group" aria-label={label} style={{ ['--n' as string]: options.length }}>
      {options.map(o => (
        <button key={String(o.value)} type="button" aria-pressed={o.value === value} onClick={() => onChange(o.value)}>
          {o.text}
          {o.small && <small>{o.small}</small>}
        </button>
      ))}
    </div>
  );
}

const Q = ({ label, hint, children }: { label: string; hint?: string; children: React.ReactNode }) => (
  <div className="q"><span className="ql">{label}</span>{hint && <span className="qh">{hint}</span>}{children}</div>
);

export default function ObjectifPage() {
  const coach = useCoach();
  const router = useRouter();
  const [step, setStep] = useState(1);
  const [a, setA] = useState<Answers>(() => {
    const q = coach.state.questionnaire;
    return coach.state.provisional === false ? { ...defaultAnswers(), ...q, raceDate: '' } : defaultAnswers();
  });
  const [ambition, setAmbition] = useState<Ambition>('propose');
  const [weeksPick, setWeeksPick] = useState<number | null>(null);
  const [error, setError] = useState<string | null>(null);

  const q = useMemo(() => answersToQuestionnaire(a), [a]);
  const start = useMemo(() => startingPoint(coach.data, coach.today), [coach.data, coach.today]);
  const d = DISTANCES[a.distance];
  const weeks = weeksPick ?? weeksUntil(a.raceDate, coach.today) ?? d.weeks;
  const options = AMBITIONS.map(am => proposeGoal(q, start.vdot, weeks, am));
  const goal = options[AMBITIONS.indexOf(ambition)]!;
  const problem = step === 2 ? rhythmProblem(a) : null;
  const set = (patch: Partial<Answers>) => { setA(x => ({ ...x, ...patch })); setWeeksPick(null); };
  const ref = coach.data.reference;

  function create() {
    const err = coach.createPlan(q, ambition, weeks);
    if (err) return setError(err);
    router.push('/');
  }

  return (
    <>
      <TopBar simulated={coach.data.simulated} synced={!coach.data.simulated} />
      <div className="steps" aria-label={'Étape ' + step + ' sur 4'}>
        {[1, 2, 3, 4].map(i => <i key={i} className={i <= step ? 'on' : ''} />)}
      </div>

      {step === 1 && (
        <>
          <h1>Ton objectif</h1>
          <Q label="Sur quelle distance veux-tu progresser ?">
            <Segmented<DistanceId> label="Distance" value={a.distance} onChange={v => set({ distance: v })}
              options={[{ value: '5k', text: '5 km' }, { value: '10k', text: '10 km' }, { value: 'semi', text: 'Semi' }, { value: 'marathon', text: 'Marathon' }]} />
          </Q>
          <Q label="Une course précise en vue ?" hint="Facultatif. Le plan finit la semaine de la course.">
            <div className="rows fields">
              <label>
                <span className="what">Date de la course</span>
                <input type="date" min={toIso(coach.today)} value={a.raceDate} onChange={e => set({ raceDate: e.target.value })} />
              </label>
            </div>
          </Q>
        </>
      )}

      {step === 2 && (
        <>
          <h1>Ton rythme</h1>
          <Q label="Combien de séances par semaine ?">
            <Segmented<number> label="Séances par semaine" value={a.freq} onChange={v => set({ freq: v })}
              options={[3, 4, 5, 6].map(n => ({ value: n, text: String(n) }))} />
          </Q>
          <Q label="Quels jours peux-tu courir ?" hint={problem ?? undefined}>
            <div className="week7" role="group" aria-label="Jours de course">
              {DAY_LETTER.map((l, i) => (
                <button key={i} type="button" aria-pressed={a.days.includes(i)} aria-label={DAYS_FULL[i]} onClick={() => set(toggleDay(a, i))}>{l}</button>
              ))}
            </div>
          </Q>
          {a.days.length > 0 && (
            <Q label="Jour de la sortie longue">
              <Segmented<number> label="Sortie longue" value={a.longDay} onChange={v => set({ longDay: v })}
                options={a.days.map(i => ({ value: i, text: cap(DAYS_FULL[i]!.slice(0, 3)) }))} />
            </Q>
          )}
          <Q label="Temps max par séance">
            <Segmented<number> label="Durée maximale" value={a.maxMin} onChange={v => set({ maxMin: v })}
              options={[{ value: 60, text: '1 h' }, { value: 75, text: '1 h 15' }, { value: 100, text: '1 h 40' }, { value: 130, text: '2 h 10' }]} />
          </Q>
        </>
      )}

      {step === 3 && (
        <>
          <h1>Ton historique</h1>
          <Q label="Depuis quand cours-tu régulièrement ?">
            <Segmented<Experience> label="Ancienneté" value={a.experience} onChange={v => set({ experience: v })}
              options={[{ value: 'debut', text: '< 1 an' }, { value: '1-2', text: '1–2 ans' }, { value: '3-5', text: '3–5 ans' }, { value: '5+', text: '5 ans +' }]} />
          </Q>
          <p className="basis">
            Ton niveau vient de {coach.data.simulated ? 'ton coureur fictif (relie intervals.icu dans Réglages pour utiliser tes vraies courses)' : 'ta meilleure course récente dans intervals.icu'} : {ref.label} en {formatTime(ref.timeMin)}.
          </p>
        </>
      )}

      {step === 4 && (
        <>
          <h1>Ton niveau aujourd’hui</h1>
          <dl className="level">
            <div><dt>VDOT</dt><dd>{start.vdot.toFixed(1).replace('.', ',')}</dd></div>
            <div><dt>{cap(d.label)} estimé</dt><dd>{formatTime(goal.now)}</dd></div>
          </dl>
          <p className="basis">{ref.label} en {formatTime(ref.timeMin)} · {Math.round(start.current.weekKm)} km/sem.{coach.data.simulated ? ' · données simulées' : ''}</p>
          <div className="goalbig">
            <span className="num">{formatTime(goal.time)}</span>
            <p className="what">{cap(d.label)} · {frDate(toIso(raceSunday(coach.today, weeks)), { weekday: 'short', day: 'numeric', month: 'short', year: 'numeric' })}</p>
          </div>
          <p className="basis">{formatTime(goal.now - goal.time)} de mieux en {weeks} semaines</p>
          <Q label="Niveau d’ambition">
            <Segmented<Ambition> label="Ambition" value={ambition} onChange={setAmbition}
              options={AMBITIONS.map((am, i) => ({ value: am, text: am === 'propose' ? 'Proposé' : cap(am), small: formatTime(options[i]!.time) }))} />
          </Q>
          <Q label="Durée de préparation">
            <div className="stepper">
              <button className="icon-btn" type="button" aria-label="Une semaine de moins" disabled={weeks <= MIN_WEEKS} onClick={() => setWeeksPick(weeks - 1)}><Icon name="minus" /></button>
              <output>{weeks} semaines</output>
              <button className="icon-btn" type="button" aria-label="Une semaine de plus" disabled={weeks >= MAX_WEEKS} onClick={() => setWeeksPick(weeks + 1)}><Icon name="plus" /></button>
            </div>
          </Q>
          <div className="phases" style={{ marginTop: 22 }}>
            {phasesFor(weeks, a.distance).map(p => (
              <div key={p.id} style={{ ['--w' as string]: p.weeks }}><div className="bar" style={{ background: 'var(--text-3)' }} /><span>{p.label} · {p.weeks}</span></div>
            ))}
          </div>
          {error && <p className="notice" role="alert">{error}</p>}
        </>
      )}

      <div className="flow-foot">
        {step > 1 && <button className="btn ghost" type="button" onClick={() => setStep(step - 1)}>Retour</button>}
        {step === 1 && coach.state.provisional === false && <button className="btn ghost" type="button" onClick={() => router.push('/reglages')}>Annuler</button>}
        {step < 4
          ? <button className="btn" type="button" disabled={!!problem} onClick={() => setStep(step + 1)}>Continuer</button>
          : <button className="btn" type="button" onClick={create}>Créer le plan</button>}
      </div>
    </>
  );
}
