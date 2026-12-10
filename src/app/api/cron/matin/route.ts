/* Tâche du matin (cron Vercel, une fois par jour sur l'offre gratuite) : forme du jour et adaptation de la séance.
   Pour l'instant elle calcule le verdict sur les données disponibles ; la notification push viendra avec la PWA.
   Elle lit aussi la base, ce qui empêche Supabase (offre gratuite) de mettre le projet en pause après 7 jours sans activité. */
import { NextResponse } from 'next/server';
import { isCronAuthorized } from '@/lib/auth/cron';
import { todayView } from '@/lib/coach/today';
import { readConfig } from '@/lib/config';
import { getCoach } from '@/lib/server/coach';

export const dynamic = 'force-dynamic';

export async function GET(request: Request) {
  if (!isCronAuthorized(request.headers.get('authorization'), readConfig())) {
    return NextResponse.json({ error: 'non autorisé' }, { status: 401 });
  }
  const coach = await getCoach();
  const v = todayView(coach.state.plan, coach.data.days, coach.todayIso);
  return NextResponse.json({
    date: coach.todayIso,
    simulated: coach.data.simulated,
    verdict: v.readiness.verdict,
    seance: v.session?.title ?? null,
    adaptee: !!v.adaptation,
  });
}
