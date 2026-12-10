/* Bilan de séance : prévu contre réalisé, bloc par bloc. */
import { formatPace } from './format';
import type { Block, Session } from './sessions';
import { midPace } from './vdot';

export interface ActualBlock { pace: number; hr: number }

export interface ActualRun {
  blocks: ActualBlock[];
  km: number;
  min: number;
  avgPace: number;
  avgHr: number;
  /** Part du temps dans chaque zone cardio, Z1 à Z5. */
  zones: number[];
}

export type BlockStatus = 'ok' | 'fast' | 'slow' | 'missing';

export interface ReviewRow {
  plan: Block;
  act?: ActualBlock;
  /** Allure visée, en min/km. */
  target: number;
  status: BlockStatus;
  /** Écart à l'allure visée, en s/km (négatif = plus vite). */
  diff: number;
}

export interface Review {
  rows: ReviewRow[];
  /** Trois lignes au plus, chiffres d'abord. */
  lines: string[];
  impact: string;
  zones: number[];
}

/** Tolérance autour d'une allure simple : ± 4 s/km. */
const TOLERANCE = 4 / 60;
const WORK_KINDS = ['T', 'I', 'M', 'R'];
const plural = (n: number, w: string) => w + (n > 1 ? 's' : '');

export function review(planned: Session, actual: ActualRun): Review {
  const rows: ReviewRow[] = planned.blocks.map((b, i) => {
    const a = actual.blocks[i];
    const target = midPace(b.pace);
    if (!a) return { plan: b, target, status: 'missing', diff: 0 };
    const [lo, hi] = Array.isArray(b.pace) ? b.pace : [b.pace - TOLERANCE, b.pace + TOLERANCE];
    const status = b.kind === 'RACE' ? 'ok' : a.pace < lo ? 'fast' : a.pace > hi ? 'slow' : 'ok';
    return { plan: b, act: a, target, status, diff: Math.round((a.pace - target) * 60) };
  });

  const done = rows.filter(r => r.act);
  const work = done.filter(r => WORK_KINDS.includes(r.plan.kind));
  const easy = done.filter(r => r.plan.kind === 'E' || r.plan.kind === 'REC');
  const lines: string[] = [];

  if (work.length) {
    const avg = work.reduce((a, r) => a + r.act!.pace, 0) / work.length;
    const tgt = work[0]!.target;
    const d = Math.round((avg - tgt) * 60);
    const verdict = Math.abs(d) <= 4 ? 'dans la fourchette.'
      : Math.abs(d) + ' s/km trop ' + (d < 0 ? 'vite. Vise la régularité, pas la vitesse.' : 'lent. À surveiller sur la prochaine.');
    lines.push((work[0]!.plan.kind === 'T' ? 'Seuil' : 'Fractions') + ' à ' + formatPace(avg) + ' de moyenne pour ' + formatPace(tgt) + ' visé : ' + verdict);
    const drift = work.at(-1)!.act!.hr - work[0]!.act!.hr;
    lines.push('Dérive cardiaque de ' + drift + ' bpm entre la première et la dernière répétition' + (drift > 8 ? ' : fatigue en fin de séance.' : ' : effort tenu.'));
  } else {
    lines.push('Footing tenu à ' + formatPace(actual.avgPace) + ' /km, FC moyenne ' + actual.avgHr + ' bpm.');
  }
  const fastEasy = easy.filter(r => r.status === 'fast').length;
  lines.push(fastEasy
    ? fastEasy + ' ' + plural(fastEasy, 'bloc') + ' ' + plural(fastEasy, 'facile') + ' trop ' + plural(fastEasy, 'rapide') + '. Le facile doit rester facile : c’est 80 % du plan.'
    : 'Parties faciles dans la zone visée.');

  const impact = rows.some(r => r.status === 'slow' && (r.plan.kind === 'T' || r.plan.kind === 'I'))
    ? 'La prochaine séance de qualité garde les mêmes allures.'
    : 'Aucun changement sur le plan.';
  return { rows, lines: lines.slice(0, 3), impact, zones: actual.zones };
}
