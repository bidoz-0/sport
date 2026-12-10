import { TopBar } from '@/components/TopBar';
import { getCoach } from '@/lib/server/coach';
import { logout } from '../../connexion/actions';
import { rebuildPlan } from './actions';

type State = 'on' | 'todo' | 'bad';
const Row = ({ what, state, label, why }: { what: string; state: State; label: string; why?: string }) => (
  <div>
    <span className="what">{what}</span>
    <span className={'state ' + state}><i />{label}</span>
    {why && <span className="why">{why}</span>}
  </div>
);

export default async function SettingsPage() {
  const coach = await getCoach();
  const c = coach.config;
  return (
    <>
      <TopBar title="Réglages" simulated={coach.data.simulated} synced={!coach.data.simulated} />

      <h2 className="group-title">Connexions</h2>
      <div className="rows">
        <Row what="Connexion Google" state="on" label="Active" why={'Seul le compte ' + c.auth?.allowedEmails.join(', ') + ' entre.'} />
        <Row what="Montre (intervals.icu)" state={c.intervals ? 'todo' : 'bad'} label={c.intervals ? 'Clé reçue' : 'Non relié'}
          why={c.intervals ? 'La lecture des activités, du sommeil et de l’HRV reste à coder : données simulées en attendant.' : 'Il manque INTERVALS_API_KEY et INTERVALS_ATHLETE_ID.'} />
        <Row what="Coach IA (Gemini)" state={c.gemini ? 'todo' : 'bad'} label={c.gemini ? 'Clé reçue' : 'Non relié'}
          why={c.gemini ? 'La discussion reste à coder.' : 'Il manque GEMINI_API_KEY.'} />
        <Row what="Base de données (Supabase)" state={c.supabase ? 'on' : 'bad'} label={c.supabase ? 'Branchée' : 'En mémoire'}
          why={c.supabase ? undefined : 'Il manque SUPABASE_URL et SUPABASE_SECRET_KEY : rien n’est gardé entre deux redémarrages.'} />
        <Row what="Tâche du matin" state={c.cronSecret ? 'on' : 'bad'} label={c.cronSecret ? 'Active' : 'Inactive'}
          why={c.cronSecret ? undefined : 'Il manque CRON_SECRET.'} />
      </div>
      {c.problems.length > 0 && (
        <div className="rows">
          {c.problems.map(p => <Row key={p} what={p} state="bad" label="À corriger" />)}
        </div>
      )}

      <h2 className="group-title">Plan</h2>
      <div className="rows">
        <Row what="Données du plan" state={coach.state.simulated ? 'todo' : 'on'} label={coach.state.simulated ? 'Coureur fictif' : 'Tes données'}
          why={'Plan créé le ' + coach.state.createdAt.split('-').reverse().join('/') + '.'} />
      </div>

      <div className="actions">
        <form action={rebuildPlan}><button className="btn quiet" type="submit">Refaire le plan à partir d’aujourd’hui</button></form>
        <form action={logout}><button className="btn quiet" type="submit">Se déconnecter</button></form>
      </div>
    </>
  );
}
