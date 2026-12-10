/* Petits formats d'affichage (français, km, min/km). */
import { formatPace, parseIso, type PlannedSession } from '@/engine';

export const km1 = (n: number) => (Math.round(n * 10) / 10).toFixed(1).replace('.', ',');
export const cap = (s: string) => s.charAt(0).toUpperCase() + s.slice(1);
export const frDate = (iso: string, opts: Intl.DateTimeFormatOptions = { weekday: 'long', day: 'numeric', month: 'long' }) =>
  parseIso(iso).toLocaleDateString('fr-FR', opts);
export const paceText = (p: number | [number, number]) => (Array.isArray(p) ? formatPace(p[0]) + '–' + formatPace(p[1]) : formatPace(p));
export const DAY_LETTER = ['L', 'M', 'M', 'J', 'V', 'S', 'D'];

/** Code court d'une séance dans le calendrier : F, LD, S, V, SL, C. */
export function slotCode(s: PlannedSession): string {
  if (s.type === 'rest') return '';
  if (s.type === 'race') return 'C';
  if (s.type === 'long') return 'SL';
  if (s.type === 'quality') return s.key === 'I' ? 'V' : 'S';
  return /LD/.test(s.short) ? 'LD' : 'F';
}

/** Allure clé d'une séance : celle des répétitions ou de la course, sinon la fourchette facile (les lignes droites ne comptent pas). */
export function keyPace(s: PlannedSession): { text: string; hard: boolean } {
  const order = ['RACE', 'I', 'T', 'M'];
  for (const k of order) {
    const b = s.blocks.find(x => x.kind === k);
    if (b) return { text: paceText(b.pace), hard: true };
  }
  const e = s.blocks.find(x => x.kind === 'E');
  return { text: e ? paceText(e.pace) : '—', hard: false };
}
