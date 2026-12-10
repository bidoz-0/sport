export type DistanceId = '5k' | '10k' | 'semi' | 'marathon';
export type Experience = 'debut' | '1-2' | '3-5' | '5+';
export type Ambition = 'prudent' | 'propose' | 'ambitieux';
/** Jour de la semaine : 0 = lundi … 6 = dimanche. */
export type Weekday = 0 | 1 | 2 | 3 | 4 | 5 | 6;

/** Réponses du questionnaire utiles au moteur. */
export interface Questionnaire {
  distance: DistanceId;
  experience: Experience;
  /** Nombre de séances par semaine (3 à 6). */
  freq: number;
  /** Jours disponibles. */
  days: number[];
  /** Jour de la sortie longue (parmi les jours disponibles). */
  longDay: number;
  /** Durée maximale d'une séance, en minutes. */
  maxMin: number;
}
