import { describe, expect, it } from 'vitest';
import { fetchRunnerData, intervalsAuthHeader, IntervalsError } from './intervals';

const today = new Date(2026, 11, 10);
const SETTINGS = { intervalsKey: 'secret', athleteId: 'i123' };

function isoDaysAgo(n: number) {
  const d = new Date(today);
  d.setDate(d.getDate() - n);
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, '0')}-${String(d.getDate()).padStart(2, '0')}`;
}

function fakeFetch(routes: { activities?: unknown; wellness?: unknown; status?: number }) {
  const calls: { url: string; auth: string | null }[] = [];
  const fn = (async (url: string, init?: RequestInit) => {
    calls.push({ url, auth: new Headers(init?.headers).get('authorization') });
    const status = routes.status ?? 200;
    const body = url.includes('/activities') ? routes.activities : routes.wellness;
    return new Response(JSON.stringify(body ?? []), { status });
  }) as typeof fetch;
  return { fn, calls };
}

const wellness = Array.from({ length: 30 }, (_, i) => ({ id: isoDaysAgo(29 - i), sleepSecs: 7.5 * 3600, hrv: 60 + (i % 5), restingHR: 52 }));
const activities = [
  { start_date_local: isoDaysAgo(10) + 'T07:30:00', type: 'Run', name: 'Test', distance: 5000, moving_time: 1440, average_heartrate: 170, icu_training_load: 60 },
  { start_date_local: isoDaysAgo(3) + 'T07:30:00', type: 'Run', name: 'Footing', distance: 8000, moving_time: 2800, average_heartrate: 140, icu_training_load: 40 },
  { start_date_local: isoDaysAgo(2) + 'T18:00:00', type: 'Ride', name: 'Vélo', distance: 30000, moving_time: 3600 },
];

describe('lecture d’intervals.icu', () => {
  it('l’authentification utilise API_KEY comme nom d’utilisateur', () => {
    expect(intervalsAuthHeader('secret')).toBe('Basic ' + btoa('API_KEY:secret'));
  });

  it('transforme activités et bien-être en données du coureur (courses seulement)', async () => {
    const { fn, calls } = fakeFetch({ activities, wellness });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.simulated).toBe(false);
    expect(data.runs).toHaveLength(2);
    expect(data.runs[1]).toMatchObject({ date: isoDaysAgo(3), km: 8, min: 2800 / 60 });
    expect(data.runs[1]!.avgPace).toBeCloseTo(2800 / 60 / 8, 5);
    const last = data.days.at(-1)!;
    expect(last.sleep).toBeCloseTo(7.5);
    expect(data.days.find(d => d.date === isoDaysAgo(3))!.load).toBe(40);
    expect(calls.every(c => c.auth === intervalsAuthHeader('secret'))).toBe(true);
    expect(calls.every(c => c.url.includes('/api/v1/athlete/i123/'))).toBe(true);
  });

  it('référence = la course la plus performante d’au moins 3 km', async () => {
    const { fn } = fakeFetch({ activities, wellness });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.reference).toMatchObject({ distanceM: 5000, timeMin: 24 });
  });

  it('un jour sans mesure reprend la dernière valeur connue', async () => {
    const holes = wellness.map((w, i) => (i === 29 ? { id: w.id } : w));
    const { fn } = fakeFetch({ activities, wellness: holes });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.days.at(-1)!.hrv).toBe(wellness[28]!.hrv);
    expect(data.days).toHaveLength(30);
  });

  it('une FC de repos manquante un jour reprend la valeur de la veille, pas 0', async () => {
    const holes = wellness.map((w, i) => (i === 29 ? { ...w, restingHR: null } : { ...w, restingHR: 50 + (i % 3) }));
    const { fn } = fakeFetch({ activities, wellness: holes });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.days.at(-1)!.rhr).toBe(holes[28]!.restingHR);
    expect(data.days.every(d => d.rhr > 0)).toBe(true);
  });

  it('une HRV manquante ou nulle un jour garde pourtant le sommeil du jour, chaque mesure se repliant séparément', async () => {
    const holes = wellness.map((w, i) => (i === 29 ? { ...w, hrv: 0, sleepSecs: 5 * 3600 } : w));
    const { fn } = fakeFetch({ activities, wellness: holes });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    const last = data.days.at(-1)!;
    expect(last.sleep).toBeCloseTo(5);
    expect(last.hrv).toBe(wellness[28]!.hrv);
  });

  it('un jour avec seulement la HRV garde cette HRV et reprend le sommeil de la veille', async () => {
    const holes = wellness.map((w, i) => (i === 29 ? { id: w.id, hrv: 77 } : w));
    const { fn } = fakeFetch({ activities, wellness: holes });
    const last = (await fetchRunnerData(SETTINGS, today, fn)).days.at(-1)!;
    expect(last.hrv).toBe(77);
    expect(last.sleep).toBeCloseTo(7.5);
  });

  it('ignore les mesures datées après aujourd’hui (décalage de fuseau) au lieu de rendre aucun jour', async () => {
    const future = [...wellness, { id: isoDaysAgo(-1), sleepSecs: 3600, hrv: 1, restingHR: 40 }];
    const { fn } = fakeFetch({ activities, wellness: future });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.days.at(-1)!.date).toBe(isoDaysAgo(0));
    const onlyFuture = [{ id: isoDaysAgo(-1), sleepSecs: 3600, hrv: 60, restingHR: 40 }];
    await expect(fetchRunnerData(SETTINGS, today, fakeFetch({ activities, wellness: onlyFuture }).fn)).rejects.toBeInstanceOf(IntervalsError);
  });

  it('sans HRV du tout, l’appli marche quand même avec le sommeil (HRV à 0 = inconnue)', async () => {
    const noHrv = wellness.map(w => ({ ...w, hrv: null }));
    const { fn } = fakeFetch({ activities, wellness: noHrv });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.days.every(d => d.hrv === 0 && d.sleep > 0)).toBe(true);
  });

  it('clé refusée : erreur claire', async () => {
    const { fn } = fakeFetch({ status: 401 });
    await expect(fetchRunnerData(SETTINGS, today, fn)).rejects.toThrow(/clé/i);
  });

  it('réseau ou CORS bloqué : erreur claire, pas de plantage obscur', async () => {
    const boom = (async () => { throw new TypeError('Failed to fetch'); }) as typeof fetch;
    await expect(fetchRunnerData(SETTINGS, today, boom)).rejects.toBeInstanceOf(IntervalsError);
  });

  it('aucune course de 3 km ou plus : utilise le temps saisi à la main au lieu de bloquer', async () => {
    const shortOnly = [{ start_date_local: isoDaysAgo(3) + 'T07:30:00', type: 'Run', name: 'Court', distance: 2000, moving_time: 700 }];
    const manual = { distanceM: 5000, timeMin: 26, label: '5 km' };
    const { fn } = fakeFetch({ activities: shortOnly, wellness });
    await expect(fetchRunnerData(SETTINGS, today, fn)).rejects.toThrow(/3 km/);
    const data = await fetchRunnerData(SETTINGS, today, fn, manual);
    expect(data.reference).toMatchObject({ distanceM: 5000, timeMin: 26, label: '5 km', date: isoDaysAgo(0) });
    const none = await fetchRunnerData(SETTINGS, today, fakeFetch({ activities: [], wellness }).fn, manual);
    expect(none.runs).toEqual([]);
    expect(none.reference.timeMin).toBe(26);
  });

  it('une vraie course l’emporte sur le temps saisi à la main', async () => {
    const { fn } = fakeFetch({ activities, wellness });
    const data = await fetchRunnerData(SETTINGS, today, fn, { distanceM: 5000, timeMin: 20, label: '5 km' });
    expect(data.reference.timeMin).toBe(24);
  });

  it('pas de HRV ni de course : dit ce qui manque', async () => {
    await expect(fetchRunnerData(SETTINGS, today, fakeFetch({ activities, wellness: [] }).fn)).rejects.toThrow(/HRV|sommeil/i);
    await expect(fetchRunnerData(SETTINGS, today, fakeFetch({ activities: [], wellness }).fn)).rejects.toThrow(/course/i);
  });
});

describe('historique de plus de 8 semaines', () => {
  const oldRuns = [
    { start_date_local: isoDaysAgo(200) + 'T07:00:00', type: 'Run', name: 'Vieux 10 km', distance: 10000, moving_time: 3000 },
    { start_date_local: isoDaysAgo(150) + 'T07:00:00', type: 'Run', name: 'Vieux footing', distance: 6000, moving_time: 2100 },
  ];

  it('demande 12 mois d’activités à intervals.icu', async () => {
    const { fn, calls } = fakeFetch({ activities: oldRuns, wellness });
    await fetchRunnerData(SETTINGS, today, fn);
    expect(calls.find(c => c.url.includes('/activities'))!.url).toContain('oldest=' + isoDaysAgo(365));
  });

  it('sans course récente, garde les vieilles courses et prend la meilleure comme référence', async () => {
    const { fn } = fakeFetch({ activities: oldRuns, wellness });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.runs).toHaveLength(2);
    expect(data.reference).toMatchObject({ distanceM: 10000, timeMin: 50, date: isoDaysAgo(200) });
  });

  it('préfère une course des 8 dernières semaines à une meilleure course plus ancienne', async () => {
    const recent = { start_date_local: isoDaysAgo(20) + 'T07:00:00', type: 'Run', name: 'Récent', distance: 5000, moving_time: 1800 };
    const { fn } = fakeFetch({ activities: [...oldRuns, recent], wellness });
    const data = await fetchRunnerData(SETTINGS, today, fn);
    expect(data.reference.date).toBe(isoDaysAgo(20));
  });
});
