import { describe, expect, it } from 'vitest';
import { DEMO_QUESTIONNAIRE, createCoachState } from '../coach/state';
import { simulatedRunner } from '../data/simulated';
import { loadManualReference, loadRunnerCache, saveManualReference, loadSettings, loadState, saveRunnerCache, saveSettings, saveState, resetAll, type KeyValueStorage } from './device';

function fakeStorage(): KeyValueStorage & { raw: Map<string, string> } {
  const raw = new Map<string, string>();
  return { raw, getItem: k => raw.get(k) ?? null, setItem: (k, v) => void raw.set(k, v), removeItem: k => void raw.delete(k) };
}

const today = new Date(2026, 11, 10);
const made = createCoachState(DEMO_QUESTIONNAIRE, simulatedRunner(today), today);
if (!made.ok) throw new Error('plan refusé');

describe('données gardées sur le téléphone', () => {
  it('réglages : vides au départ, puis relus tels qu’enregistrés (clés nettoyées des espaces)', () => {
    const s = fakeStorage();
    expect(loadSettings(s)).toEqual({ intervalsKey: '', athleteId: '', geminiKey: '' });
    saveSettings(s, { intervalsKey: '  abc ', athleteId: ' i123 ', geminiKey: '' });
    expect(loadSettings(s)).toEqual({ intervalsKey: 'abc', athleteId: 'i123', geminiKey: '' });
  });

  it('plan : relu tel qu’enregistré', () => {
    const s = fakeStorage();
    expect(loadState(s)).toBeNull();
    saveState(s, made.state);
    expect(loadState(s)).toEqual(made.state);
  });

  it('contenu abîmé ou d’une autre version : ignoré, jamais de plantage', () => {
    const s = fakeStorage();
    s.setItem('allure.etat', '{pas du json');
    expect(loadState(s)).toBeNull();
    s.setItem('allure.etat', JSON.stringify({ version: 99 }));
    expect(loadState(s)).toBeNull();
    s.setItem('allure.reglages', '12');
    expect(loadSettings(s).intervalsKey).toBe('');
  });

  it('tout effacer retire plan et réglages', () => {
    const s = fakeStorage();
    saveState(s, made.state);
    saveSettings(s, { intervalsKey: 'a', athleteId: 'b', geminiKey: 'c' });
    resetAll(s);
    expect(s.raw.size).toBe(0);
  });

  it('dernières données de la montre : relues telles quelles, avec la date de lecture ; jamais les données fictives', () => {
    const s = fakeStorage();
    expect(loadRunnerCache(s)).toBeNull();
    const real = { ...simulatedRunner(today), simulated: false };
    saveRunnerCache(s, real, '2026-12-10T08:00:00.000Z');
    expect(loadRunnerCache(s)).toEqual({ data: real, fetchedAt: '2026-12-10T08:00:00.000Z' });
    const sim = fakeStorage();
    saveRunnerCache(sim, simulatedRunner(today), '2026-12-10T08:00:00.000Z');
    expect(loadRunnerCache(sim)).toBeNull();
    s.raw.set('allure.donnees', '{oups');
    expect(loadRunnerCache(s)).toBeNull();
  });

  it('tout effacer retire aussi les données gardées', () => {
    const s = fakeStorage();
    saveRunnerCache(s, { ...simulatedRunner(today), simulated: false }, 'x');
    resetAll(s);
    expect(loadRunnerCache(s)).toBeNull();
  });

  it('performance de référence saisie : relue telle quelle, effacée par « tout effacer », ignorée si abîmée', () => {
    const s = fakeStorage();
    expect(loadManualReference(s)).toBeNull();
    saveManualReference(s, { distanceM: 5000, timeMin: 24.5, label: '5 km' });
    expect(loadManualReference(s)).toEqual({ distanceM: 5000, timeMin: 24.5, label: '5 km' });
    saveManualReference(s, null);
    expect(loadManualReference(s)).toBeNull();
    s.raw.set('allure.reference', '{"distanceM":"x"}');
    expect(loadManualReference(s)).toBeNull();
    saveManualReference(s, { distanceM: 5000, timeMin: 24.5, label: '5 km' });
    resetAll(s);
    expect(loadManualReference(s)).toBeNull();
  });
});
