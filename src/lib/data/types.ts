/* Ce que l'appli lit des données du coureur. Aujourd'hui : un coureur fictif.
   Demain : intervals.icu (activités, sommeil, HRV, FC repos), qui reçoit les données de la montre Garmin. */
import type { DayMetrics } from '@/engine';

/** Séance réalisée, telle que la montre l'a enregistrée (résumé). */
export interface PastRun {
  date: string;
  title: string;
  km: number;
  min: number;
  avgPace: number;
  avgHr: number;
}

/** Performance de référence : un temps réalisé sur une distance connue. */
export interface ReferencePerformance {
  distanceM: number;
  timeMin: number;
  label: string;
  date: string;
}

export interface RunnerData {
  /** Vrai tant que les chiffres viennent du coureur fictif : l'interface doit l'afficher. */
  simulated: boolean;
  /** Un jour par date, du plus ancien à aujourd'hui. */
  days: DayMetrics[];
  runs: PastRun[];
  reference: ReferencePerformance;
}
