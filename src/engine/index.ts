/* Allure — moteur de règles. Pur TypeScript, sans DOM ni réseau.
   Vocabulaire : CONTEXT.md. Règles : SPEC.md §3 (garde-fous §3.8). */
export * from './types';
export { DISTANCES, type DistanceInfo } from './distances';
export { vdotFromPerformance, predictRaceTime, trainingPaces, midPace, type TrainingPaces } from './vdot';
export { formatPace, formatTime, formatHours } from './format';
export { mondayOf, addDays, toIso, parseIso } from './dates';
export { proposeGoal, type Goal } from './goal';
export { SESSIONS, sessionKm, sessionMin, hardMin, isIntense, type Block, type BlockKind, type Session, type SessionType, type PhaseId } from './sessions';
export { buildPlan, phasesFor, phaseOfWeek, type Plan, type Phase, type Week, type PlannedSession } from './plan';
export { checkPlan, hardShare, trainingKm, type Violation, type PlanRule } from './guardrails';
export { readiness, type DayMetrics, type Readiness, type Verdict, type Cause } from './readiness';
export { adaptSession, canMove, type Adaptation, type MoveCheck } from './adapt';
export { review, type ActualRun, type ActualBlock, type Review, type ReviewRow, type BlockStatus } from './review';
