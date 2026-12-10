import { TopBar } from '@/components/TopBar';
import { getCoach } from '@/lib/server/coach';

export default async function CoachPage() {
  const coach = await getCoach();
  return (
    <>
      <TopBar title="Coach" simulated={coach.data.simulated} synced={!coach.data.simulated} />
      <section className="card empty">
        <h2>Discussion pas encore branchée</h2>
        <p>
          {coach.config.gemini
            ? 'La clé Gemini est en place. La discussion et les raccourcis douleur, absence et décaler une séance arrivent à la prochaine étape.'
            : 'Il faut d’abord une clé Gemini (gratuite, Google AI Studio). Ensuite viendront la discussion et les raccourcis douleur, absence et décaler une séance.'}
        </p>
      </section>
    </>
  );
}
