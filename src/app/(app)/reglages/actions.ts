'use server';
import { revalidatePath } from 'next/cache';
import { createCoachState, DEMO_QUESTIONNAIRE } from '@/lib/coach/state';
import { getCoach } from '@/lib/server/coach';
import { requireSession } from '@/lib/server/session';

/** Refait objectif et plan à partir d'aujourd'hui (questionnaire du coureur fictif tant que le vrai n'existe pas). */
export async function rebuildPlan(): Promise<void> {
  await requireSession();
  const coach = await getCoach();
  const made = createCoachState(coach.state.questionnaire ?? DEMO_QUESTIONNAIRE, coach.data, coach.today, coach.state.ambition);
  if (!made.ok) throw new Error('Plan refusé par les garde-fous.');
  await coach.store.save(made.state);
  revalidatePath('/', 'layout');
}
