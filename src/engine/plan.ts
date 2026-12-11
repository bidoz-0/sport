import { addDays, mondayOf, toIso } from './dates';
import { DISTANCES } from './distances';
import type { Goal } from './goal';
import { MAX_HARD_SHARE, MAX_SESSION_INCREASE, MAX_VOLUME_INCREASE } from './guardrails';
import { SESSIONS, hardMin, isIntense, qualityTitle, sessionKm, sessionMin, type PhaseId, type Session } from './sessions';
import type { DistanceId, Questionnaire } from './types';
import { midPace, trainingPaces, type TrainingPaces } from './vdot';

export interface Phase { id: PhaseId; label: string; weeks: number }

export interface PlannedSession extends Session {
  id: string;
  date: string;
  /** 0 = lundi … 6 = dimanche. */
  day: number;
  km: number;
  min: number;
  adapted?: boolean;
}

export interface Week {
  index: number;
  phase: PhaseId;
  /** Volume réellement prescrit (somme des séances), en km. */
  km: number;
  /** Volume visé par la progression, en km. */
  plannedKm: number;
  recovery: boolean;
  taper: boolean;
  vdot: number;
  sessions: PlannedSession[];
}

/** Charge du coureur au moment de construire le plan. */
export interface CurrentLoad {
  /** Volume hebdomadaire actuel, en km. */
  weekKm: number;
  /** Plus longue sortie des 30 derniers jours, en km. */
  longestRunKm: number;
}

export interface Plan {
  phases: Phase[];
  weeks: Week[];
  goal: Goal;
  current: CurrentLoad;
  createdAt: string;
}

export function phasesFor(weeks: number, _distance?: DistanceId): Phase[] {
  // Affûtage de 2 semaines : la durée la plus efficace selon la méta-analyse de Bosquet et al. (2007).
  const taper = 2;
  const base = Math.max(2, Math.round((weeks - taper) * 0.45));
  return [
    { id: 'base', label: 'Base', weeks: base },
    { id: 'dev', label: 'Développement', weeks: weeks - taper - base },
    { id: 'taper', label: 'Affûtage', weeks: taper },
  ];
}

export function phaseOfWeek(phases: Phase[], w: number): PhaseId {
  let acc = 0;
  for (const p of phases) {
    acc += p.weeks;
    if (w < acc) return p.id;
  }
  return 'taper';
}

interface VolumeTarget { km: number; recovery: boolean; taper: boolean }

/** Progression du volume : +8 % par semaine de charge jusqu'au pic, une semaine allégée après 3 semaines de charge. */
function weeklyVolumes(startKm: number, weeks: number, phases: Phase[], distance: DistanceId): VolumeTarget[] {
  const peak = Math.max(DISTANCES[distance].peakKm, startKm);
  const vols: VolumeTarget[] = [];
  let load = startKm;
  let sinceRecovery = 0;
  for (let w = 0; w < weeks; w++) {
    if (phaseOfWeek(phases, w) === 'taper') {
      vols.push({ km: Math.round(load * taperShare(weeks - w)), recovery: false, taper: true });
      continue;
    }
    if (sinceRecovery === 3 && w < weeks - 2) {
      vols.push({ km: Math.round(load * RECOVERY_SHARE), recovery: true, taper: false });
      sinceRecovery = 0;
      continue;
    }
    if (w > 0) load = Math.min(load * 1.08, peak);
    vols.push({ km: Math.round(load), recovery: false, taper: false });
    sinceRecovery++;
  }
  return vols;
}

/** Jours des séances de qualité : jamais deux jours de suite, de préférence pas la veille de la sortie longue. */
function placeQuality(days: number[], longDay: number, n: number): number[] {
  const score = (d: number) => (d === (longDay + 6) % 7 ? 10 : 0) + (d === (longDay + 1) % 7 ? 3 : 0);
  const cands = days.filter(d => d !== longDay).sort((a, b) => score(a) - score(b) || a - b);
  const chosen: number[] = [];
  for (const d of cands) {
    if (chosen.length >= n) break;
    if (chosen.some(c => Math.abs(c - d) === 1 || Math.abs(c - d) === 6)) continue;
    chosen.push(d);
  }
  return chosen;
}

/** Retire la dernière répétition d'une séance de qualité (2 au minimum). Rend false s'il n'y avait rien à retirer. */
function dropRep(s: Session): boolean {
  const reps = () => s.blocks.filter(b => b.kind === s.key);
  if (s.type !== 'quality' || reps().length <= 2) return false;
  const i = s.blocks.map(b => b.kind).lastIndexOf(s.key!);
  s.blocks.splice(i - 1, 2);
  const r = reps();
  r.forEach((b, k) => (b.label = k + 1 + '/' + r.length));
  Object.assign(s, qualityTitle(s.key!, r.length, r[0]!.dur));
  return true;
}

/** Ramène une séance de qualité sous capKm : moins de répétitions, échauffement et retour au calme plus courts,
    et en dernier recours un footing. */
function fitQuality(s: Session, capKm: number, p: TrainingPaces): Session {
  while (sessionKm(s) > capKm && dropRep(s));
  if (sessionKm(s) > capKm) {
    const first = s.blocks[0]!, last = s.blocks.at(-1)!;
    first.dur = 10;
    last.dur = 5;
  }
  return sessionKm(s) > capKm ? SESSIONS.easy(p, capKm) : s;
}

/** Limites de Daniels sur une semaine : répétitions au seuil ≤ 10 % du volume, au fractionné ≤ 8 %. */
const DANIELS_LIMITS = { T: 0.1, I: 0.08 } as const;
const repKm = (sessions: Record<number, Session>, kind: 'T' | 'I') =>
  Object.values(sessions).flatMap(s => s.blocks).filter(b => b.kind === kind).reduce((a, b) => a + b.dur / midPace(b.pace), 0);

/** Retire des répétitions (2 au minimum) tant qu'une limite de Daniels est dépassée. Rend true si la semaine a changé. */
function enforceDanielsLimits(sessions: Record<number, Session>, qDays: number[]): boolean {
  let changed = false;
  for (const kind of ['T', 'I'] as const) {
    for (const d of qDays.filter(d => sessions[d]!.key === kind)) {
      const s = sessions[d]!;
      const excess = () => repKm(sessions, kind) - weekKm(sessions) * DANIELS_LIMITS[kind];
      while (excess() > 0 && dropRep(s)) changed = true;
      // Déjà à 2 répétitions : on les raccourcit (2 min au moins chacune).
      const reps = s.blocks.filter(b => b.kind === kind);
      while (excess() > 0 && reps[0]!.dur > 2) {
        for (const b of reps) b.dur -= 1;
        Object.assign(s, qualityTitle(kind, reps.length, reps[0]!.dur));
        changed = true;
      }
    }
  }
  return changed;
}

/** Volume d'entraînement, course exclue. */
const weekKm = (sessions: Record<number, Session>) =>
  Object.values(sessions).reduce((a, s) => a + (s.type === 'race' ? 0 : sessionKm(s)), 0);
const weekHardShare = (sessions: Record<number, Session>) => {
  const all = Object.values(sessions);
  return all.reduce((a, s) => a + hardMin(s), 0) / all.reduce((a, s) => a + sessionMin(s), 0);
};

/** Répartition 80/20 : on retire les lignes droites, puis le bloc à allure marathon de la sortie longue,
    puis des répétitions, puis on change des séances de qualité en footings, jusqu'à repasser sous 20 %.
    Rend true si la semaine a changé. */
function enforce8020(sessions: Record<number, Session>, qDays: number[], p: TrainingPaces, longDay: number): boolean {
  if (Object.values(sessions).some(s => s.type === 'race')) return false; // la course est l'objectif
  const over = () => weekHardShare(sessions) > MAX_HARD_SHARE;
  if (!over()) return false;
  for (const [d, s] of Object.entries(sessions)) if (over() && s.title === 'Footing + lignes droites') sessions[+d] = SESSIONS.easy(p, sessionKm(s));
  const long = sessions[longDay];
  if (over() && long?.type === 'long' && long.blocks.some(b => b.kind === 'M')) sessions[longDay] = SESSIONS.long(p, sessionKm(long), 'base');
  for (const d of qDays.slice().reverse()) while (over() && dropRep(sessions[d]!));
  for (const d of qDays.slice().reverse()) if (over()) sessions[d] = SESSIONS.easy(p, sessionKm(sessions[d]!));
  return true;
}

const RACE_DAY = 6;
/** Volume d'une semaine d'affûtage, en part de la dernière semaine de charge : −40 % puis −60 % (Bosquet 2007 : −41 à −60 %). */
const taperShare = (weeksLeft: number) => (weeksLeft >= 2 ? 0.6 : 0.4);
/** Plus court footing en semaine d'affûtage (déblocage), en km : on garde la fréquence. */
const MIN_TAPER_EASY_KM = 3;
/** Fenêtre de la plus longue sortie récente, en jours (Frandsen et al. 2025). */
const LONGEST_RUN_WINDOW_DAYS = 30;
/** Plus court footing prescrit, en km. */
const MIN_EASY_KM = 4;
/** Plus courte sortie longue prescrite, en km. */
const MIN_LONG_KM = 6;
/** Part de la dernière semaine de charge visée par une semaine allégée. */
const RECOVERY_SHARE = 0.8;
/** Plus longue sortie longue, en minutes (Daniels). */
const MAX_LONG_MIN = 150;

export function buildPlan(q: Questionnaire, goal: Goal, vdotNow: number, current: CurrentLoad, startDate: Date): Plan {
  const startKm = current.weekKm;
  const weeks = goal.weeks;
  const phases = phasesFor(weeks, goal.distance);
  const vols = weeklyVolumes(startKm, weeks, phases, goal.distance);
  const counters: Partial<Record<PhaseId, { T: number; I: number }>> = {};
  const monday = mondayOf(startDate);
  const days = q.days.slice().sort((a, b) => a - b);
  const out: Week[] = [];
  // Garde-fous 1 et 2 : on compte en volume réellement prescrit, à partir du volume actuel du coureur.
  let lastLoadKm = startKm;
  let prevSundayIntense = false;
  /** Distance de chaque jour déjà planifié, course exclue. */
  const dayKm: number[] = [];

  for (let w = 0; w < weeks; w++) {
    const ph = phaseOfWeek(phases, w);
    const counter = (counters[ph] ??= { T: 0, I: 0 });
    const vol = vols[w]!;
    const lastWeek = w === weeks - 1;
    const target = vol.taper ? Math.min(vol.km, lastLoadKm * taperShare(weeks - w))
                 : vol.recovery ? Math.min(vol.km, lastLoadKm * RECOVERY_SHARE)
                 : Math.min(vol.km, lastLoadKm * MAX_VOLUME_INCREASE);
    // Allures : le VDOT monte vers la cible par paliers de 4 semaines (réestimation, Daniels), et atteint la cible au dernier palier.
    const lastStep = Math.floor((weeks - 1) / 4) * 4;
    const vdot = vdotNow + (goal.vdotTarget - vdotNow) * (lastStep ? Math.min(1, (Math.floor(w / 4) * 4) / lastStep) : 0);
    const p = trainingPaces(vdot);
    const nQ = ph === 'taper' || ph === 'base' ? 1 : q.freq >= 4 && !vol.recovery ? 2 : 1;
    // Garde-fou 3 : pas de qualité le lendemain d'une séance intense, ni la veille de la course.
    const blocked = [...(prevSundayIntense ? [0] : []), ...(lastWeek ? [RACE_DAY - 1] : [])];
    const qDays = placeQuality(days.filter(d => !blocked.includes(d)), q.longDay, nQ);
    const sessions: Record<number, Session> = {};
    // Garde-fou 6 : aucune sortie ne dépasse de plus de 10 % la plus longue des 30 derniers jours.
    // Fenêtre des 23 jours qui précèdent la semaine : elle tient dans les 30 jours de chaque jour de la semaine.
    const recent = dayKm.slice(-(LONGEST_RUN_WINDOW_DAYS - 7));
    const longest = Math.max(...recent, w * 7 + 6 < LONGEST_RUN_WINDOW_DAYS ? current.longestRunKm : 0);
    const capKm = longest * MAX_SESSION_INCREASE;

    if (!lastWeek) {
      // Sortie longue : 30 % du volume au plus, et 150 min au plus (Daniels).
      const longKm = Math.min(vol.km * 0.3, Math.min(q.maxMin, MAX_LONG_MIN) / midPace(p.E), capKm);
      sessions[q.longDay] = SESSIONS.long(p, Math.min(Math.max(8, longKm), capKm), ph, goal.distance);
    }
    // Qualité : alterner seuil et fractionné.
    qDays.forEach((d, i) => {
      const useI = ph === 'dev' ? i === 1 || (nQ === 1 && w % 2 === 1) : ph === 'taper' && i === 0 && goal.distance === '5k';
      sessions[d] = useI ? SESSIONS.intervals(p, counter.I++, ph) : SESSIONS.tempo(p, counter.T++, ph);
    });
    if (lastWeek) sessions[RACE_DAY] = SESSIONS.race(p, goal.distance, goal.time);
    for (const d of qDays) sessions[d] = fitQuality(sessions[d]!, capKm, p);

    // Volume visé : si la sortie longue et la qualité le dépassent déjà, on les raccourcit.
    const over = () => weekKm(sessions) - target;
    const long = sessions[q.longDay];
    if (over() > 0 && long?.type === 'long')
      sessions[q.longDay] = SESSIONS.long(p, Math.min(capKm, Math.max(Math.min(MIN_LONG_KM, target), sessionKm(long) - over())), ph, goal.distance);
    for (const d of qDays.slice().reverse()) while (over() > 0 && dropRep(sessions[d]!));
    for (const d of qDays.slice().reverse()) if (over() > 0) delete sessions[d];
    const long2 = sessions[q.longDay];
    if (over() > 0 && long2?.type === 'long')
      sessions[q.longDay] = SESSIONS.long(p, Math.min(capKm, Math.max(Math.min(MIN_EASY_KM, target), sessionKm(long2) - over())), ph, goal.distance);

    // Footings sur les jours restants avec le volume qui reste, puis répartition 80/20.
    // L'allègement 80/20 libère du volume : on remplit à nouveau tant qu'il change quelque chose.
    const free = days.filter(d => !(d in sessions) && !(lastWeek && d === RACE_DAY));
    const minEasyKm = vol.taper ? MIN_TAPER_EASY_KM : MIN_EASY_KM;
    for (let pass = 0; pass < 5; pass++) {
      for (const d of free) delete sessions[d];
      // Un footing ne dépasse ni la sortie longue ni la durée maximale d'une séance.
      const longNow = sessions[q.longDay];
      const maxEasyKm = Math.min(longNow?.type === 'long' ? sessionKm(longNow) : Infinity, q.maxMin / midPace(p.E), capKm);
      let n = free.length;
      while (n > 0 && -over() / n < minEasyKm) n--;
      free.slice(0, n).forEach((d, i) => {
        const km = Math.min(-over() / (n - i), maxEasyKm);
        sessions[d] = i === 0 && ph !== 'taper' ? SESSIONS.strides(p, km) : SESSIONS.easy(p, km);
      });
      const quality = qDays.filter(d => sessions[d]?.type === 'quality');
      const capped = enforceDanielsLimits(sessions, quality);
      if (!enforce8020(sessions, quality, p, q.longDay) && !capped) break;
    }

    const list: PlannedSession[] = [];
    for (let d = 0; d < 7; d++) {
      const base = { id: 'w' + w + 'd' + d, date: toIso(addDays(monday, w * 7 + d)), day: d };
      const s = sessions[d];
      list.push(s ? { ...base, ...s, km: sessionKm(s), min: sessionMin(s) }
                  : { ...base, type: 'rest', title: 'Repos', short: 'Repos', blocks: [], km: 0, min: 0 });
    }
    if (!vol.recovery && !vol.taper) lastLoadKm = weekKm(sessions);
    for (const s of list) dayKm.push(s.type === 'race' ? 0 : s.km);
    prevSundayIntense = isIntense(sessions[6]);
    out.push({ index: w, phase: ph, km: list.reduce((a, s) => a + s.km, 0), plannedKm: vol.km, recovery: vol.recovery, taper: vol.taper, vdot, sessions: list });
  }
  return { phases, weeks: out, goal, current, createdAt: toIso(startDate) };
}
