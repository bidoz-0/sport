/* Questionnaire de départ : réponses du coureur, validation et passage vers le moteur (logique pure, testée). */
import { addDays, mondayOf, toIso, type DistanceId, type Experience, type Questionnaire } from '@/engine';

export interface Answers {
  distance: DistanceId;
  experience: Experience;
  freq: number;
  days: number[];
  longDay: number;
  maxMin: number;
  /** Date de course visée (AAAA-MM-JJ), vide si aucune. */
  raceDate: string;
}

/** Durée de préparation possible, en semaines. */
export const MIN_WEEKS = 6;
export const MAX_WEEKS = 26;

export const defaultAnswers = (): Answers => ({ distance: '10k', experience: '1-2', freq: 4, days: [1, 3, 5, 6], longDay: 6, maxMin: 100, raceDate: '' });

/** Rend le problème du rythme choisi (en français), ou null s'il est valide. */
export function rhythmProblem(a: Answers): string | null {
  if (a.days.length !== a.freq) return 'Choisis ' + a.freq + ' jours (' + a.days.length + ' sélectionnés).';
  if (!a.days.includes(a.longDay)) return 'Choisis la sortie longue parmi tes jours de course.';
  return null;
}

/** Coche ou décoche un jour ; si le jour de la sortie longue disparaît, elle passe au dernier jour restant. */
export function toggleDay(a: Answers, day: number): Answers {
  const days = a.days.includes(day) ? a.days.filter(d => d !== day) : [...a.days, day].sort((x, y) => x - y);
  return { ...a, days, longDay: days.includes(a.longDay) ? a.longDay : days.at(-1) ?? a.longDay };
}

export const answersToQuestionnaire = (a: Answers): Questionnaire => ({
  distance: a.distance, experience: a.experience, freq: a.freq, days: a.days.slice().sort((x, y) => x - y), longDay: a.longDay, maxMin: a.maxMin,
});

/** Nombre de semaines de préparation pour une course à cette date : la semaine de la course est la dernière du plan.
    Rend null si la date est vide, invalide ou passée. */
export function weeksUntil(raceDate: string, today: Date): number | null {
  if (!/^\d{4}-\d{2}-\d{2}$/.test(raceDate)) return null;
  const race = new Date(raceDate.replace(/-/g, '/'));
  if (Number.isNaN(race.getTime()) || toIso(race) !== raceDate) return null;
  const monday = mondayOf(today);
  if (race < monday) return null;
  const weeks = Math.floor(Math.round((race.getTime() - monday.getTime()) / 864e5) / 7) + 1;
  return Math.max(MIN_WEEKS, Math.min(MAX_WEEKS, weeks));
}

/** Dimanche de la dernière semaine d'un plan de `weeks` semaines : le jour où le moteur place la course. */
export const raceSunday = (today: Date, weeks: number): Date => addDays(mondayOf(today), weeks * 7 - 1);
