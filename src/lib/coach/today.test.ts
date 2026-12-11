import { describe, expect, it } from 'vitest';
import type { DayMetrics } from '@/engine';
import { simulatedRunner } from '../data/simulated';
import { DEMO_QUESTIONNAIRE, createCoachState } from './state';
import { todayView } from './today';

const START = new Date(2026, 12 - 1, 7); // lundi 7 décembre 2026
const data = simulatedRunner(START);
const made = createCoachState(DEMO_QUESTIONNAIRE, data, START);
if (!made.ok) throw new Error('plan refusé');
const { plan } = made.state;
const sessions = plan.weeks.flatMap(w => w.sessions);
const quality = sessions.find(s => s.type === 'quality')!;
const rest = sessions.find(s => s.type === 'rest')!;

/** 28 nuits normales puis la nuit du jour. */
const nights = (last: Partial<DayMetrics>): DayMetrics[] => {
  const out: DayMetrics[] = [];
  for (let i = 0; i < 28; i++) out.push({ date: 'j' + i, sleep: 7.5, hrv: 55 + (i % 3) - 1, rhr: 50 });
  out.push({ date: 'aujourd’hui', sleep: 7.5, hrv: 55, rhr: 50, ...last });
  return out;
};

describe('écran Aujourd’hui', () => {
  it('jour de repos : pas de séance, pas d’adaptation', () => {
    const v = todayView(plan, nights({}), rest.date);
    expect(v.planned?.type).toBe('rest');
    expect(v.adaptation).toBeNull();
    expect(v.week?.index).toBe(plan.weeks.findIndex(w => w.sessions.includes(rest)));
  });

  it('forme normale : la séance de qualité est gardée', () => {
    const v = todayView(plan, nights({}), quality.date);
    expect(v.readiness.verdict).toBe('pret');
    expect(v.session).toEqual(quality);
  });

  it('nuit de 4 h 30 : la séance de qualité devient du repos (garde-fou 5)', () => {
    const v = todayView(plan, nights({ sleep: 4.5 }), quality.date);
    expect(v.readiness.verdict).toBe('repos');
    expect(v.adaptation?.before).toEqual(quality);
    expect(v.session?.type).toBe('rest');
  });

  it('douleur signalée : repos et conseil de consulter (garde-fou 4)', () => {
    const v = todayView(plan, nights({ pain: true }), quality.date);
    expect(v.session?.type).toBe('rest');
    expect(v.adaptation?.reason).toMatch(/consulte/);
  });

  it('hors du plan : aucune séance', () => {
    const v = todayView(plan, nights({}), '2030-01-01');
    expect(v.planned).toBeNull();
    expect(v.session).toBeNull();
    expect(v.week).toBeNull();
  });

  it('allures du jour : celles de la semaine en cours', () => {
    const v = todayView(plan, nights({}), quality.date);
    expect(v.paces.T).toBeGreaterThan(3);
  });

  it('douleur signalée par le coureur : repos et conseil de consulter, même avec une forme parfaite', () => {
    const v = todayView(plan, nights({}), quality.date, true);
    expect(v.readiness.cause).toBe('douleur');
    expect(v.session?.type).toBe('rest');
    expect(v.adaptation?.reason).toMatch(/consulte/i);
  });
});
