import { describe, expect, it } from 'vitest';
import { answersToQuestionnaire, defaultAnswers, MAX_WEEKS, MIN_WEEKS, rhythmProblem, toggleDay, weeksUntil } from './onboarding';

const monday = new Date(2026, 11, 7); // lundi 7 décembre 2026

describe('questionnaire : rythme', () => {
  it('par défaut, le rythme est valide', () => {
    expect(rhythmProblem(defaultAnswers())).toBeNull();
  });
  it('demande autant de jours que de séances', () => {
    expect(rhythmProblem({ ...defaultAnswers(), freq: 5 })).toMatch(/5 jours/);
  });
  it('la sortie longue doit tomber un jour choisi', () => {
    expect(rhythmProblem({ ...defaultAnswers(), days: [0, 2, 4, 5], longDay: 6 })).toMatch(/sortie longue/i);
  });
  it('toggleDay ajoute, retire et garde le jour de sortie longue valide', () => {
    const a = defaultAnswers();
    const without = toggleDay(a, a.longDay);
    expect(without.days).not.toContain(a.longDay);
    expect(without.days).toContain(without.longDay);
    expect(toggleDay(without, a.longDay).days).toContain(a.longDay);
  });
  it('retire le dernier jour : garde au moins le jour restant', () => {
    expect(toggleDay({ ...defaultAnswers(), days: [2], longDay: 2 }, 2).days).toEqual([]);
  });
});

describe('questionnaire : réponses vers le moteur', () => {
  it('trie les jours et ne garde que ce que le moteur utilise', () => {
    const q = answersToQuestionnaire({ ...defaultAnswers(), days: [6, 1, 3, 5] });
    expect(q.days).toEqual([1, 3, 5, 6]);
    expect(Object.keys(q).sort()).toEqual(['days', 'distance', 'experience', 'freq', 'longDay', 'maxMin']);
  });
});

describe('date de course', () => {
  it('une course cette semaine donne le minimum de semaines, pas moins', () => {
    expect(weeksUntil('2026-12-13', monday)).toBe(MIN_WEEKS);
  });
  it('compte la semaine de la course : 12 semaines, course le dimanche de la 12e', () => {
    expect(weeksUntil('2027-02-28', monday)).toBe(12);
  });
  it('plafonne à la durée maximale', () => {
    expect(weeksUntil('2030-01-01', monday)).toBe(MAX_WEEKS);
  });
  it('date vide, absurde ou passée : pas de date', () => {
    expect(weeksUntil('', monday)).toBeNull();
    expect(weeksUntil('pas une date', monday)).toBeNull();
    expect(weeksUntil('2026-11-01', monday)).toBeNull();
  });
});
