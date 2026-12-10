/* VDOT de Jack Daniels : formules de Daniels & Gilbert.
   Distances en mètres, durées en minutes, allures en min/km. */

/** Coût en VO2 (ml/kg/min) d'une vitesse v en m/min. */
const vo2AtVelocity = (v: number) => -4.6 + 0.182258 * v + 0.000104 * v * v;

/** Fraction de la VO2max soutenable pendant t minutes. */
const fractionSustainable = (t: number) =>
  0.8 + 0.1894393 * Math.exp(-0.012778 * t) + 0.2989558 * Math.exp(-0.1932605 * t);

/** Vitesse (m/min) qui coûte x ml/kg/min. */
const velocityForVO2 = (x: number) => {
  const a = 0.000104, b = 0.182258, c = -4.6 - x;
  return (-b + Math.sqrt(b * b - 4 * a * c)) / (2 * a);
};

export function vdotFromPerformance(distanceM: number, timeMin: number): number {
  return vo2AtVelocity(distanceM / timeMin) / fractionSustainable(timeMin);
}

/** Temps de course prédit (minutes) pour un VDOT donné. */
export function predictRaceTime(vdot: number, distanceM: number): number {
  let lo = (distanceM / 1000) * 2;
  let hi = (distanceM / 1000) * 14;
  for (let i = 0; i < 60; i++) {
    const mid = (lo + hi) / 2;
    if (vdotFromPerformance(distanceM, mid) > vdot) lo = mid;
    else hi = mid;
  }
  return (lo + hi) / 2;
}

export interface TrainingPaces {
  /** Fourchette facile : [rapide, lente]. */
  E: [number, number];
  M: number;
  T: number;
  I: number;
  R: number;
}

/** Part du VDOT visée par chaque allure. */
const FRACTION = { E_lo: 0.64, E_hi: 0.74, M: 0.815, T: 0.88, I: 0.975, R: 1.06 } as const;

const paceAt = (vdot: number, f: number) => 1000 / velocityForVO2(vdot * f);

export function trainingPaces(vdot: number): TrainingPaces {
  return {
    E: [paceAt(vdot, FRACTION.E_hi), paceAt(vdot, FRACTION.E_lo)],
    M: paceAt(vdot, FRACTION.M),
    T: paceAt(vdot, FRACTION.T),
    I: paceAt(vdot, FRACTION.I),
    R: paceAt(vdot, FRACTION.R),
  };
}

/** Allure moyenne d'une allure simple ou d'une fourchette. */
export const midPace = (p: number | [number, number]) => (Array.isArray(p) ? (p[0] + p[1]) / 2 : p);
