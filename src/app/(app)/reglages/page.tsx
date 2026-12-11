'use client';
import Link from 'next/link';
import { useState } from 'react';
import { useCoach } from '@/components/CoachProvider';
import { TopBar } from '@/components/TopBar';
import type { DistanceId } from '@/engine';
import { referenceFromInput } from '@/lib/data/reference';
import { formatTime } from '@/engine';

type State = 'on' | 'todo' | 'bad';
const Row = ({ what, state, label, why }: { what: string; state: State; label: string; why?: string }) => (
  <div>
    <span className="what">{what}</span>
    <span className={'state ' + state}><i />{label}</span>
    {why && <span className="why">{why}</span>}
  </div>
);

/** Date et heure (Paris) de la mise en ligne de cette version. */
function buildLabel() {
  const t = process.env.NEXT_PUBLIC_BUILD_TIME;
  if (!t) return 'inconnue';
  const d = new Date(t).toLocaleString('fr-FR', { timeZone: 'Europe/Paris', day: '2-digit', month: '2-digit', year: 'numeric', hour: '2-digit', minute: '2-digit' }).replace(' ', ' à ');
  const sha = process.env.NEXT_PUBLIC_BUILD_SHA;
  return d + (sha ? ' · ' + sha : '');
}

export default function SettingsPage() {
  const coach = useCoach();
  const s = coach.settings;
  const [key, setKey] = useState(s.intervalsKey);
  const [athlete, setAthlete] = useState(s.athleteId);
  const [gemini, setGemini] = useState(s.geminiKey);
  const [refDist, setRefDist] = useState<DistanceId>('5k');
  const [refTime, setRefTime] = useState('');
  const [refError, setRefError] = useState<string | null>(null);
  const manual = coach.manualReference;
  const linked = !coach.data.simulated;
  const dirty = key !== s.intervalsKey || athlete !== s.athleteId || gemini !== s.geminiKey;

  return (
    <>
      <TopBar title="Réglages" simulated={coach.data.simulated} synced={linked} />

      <h2 className="group-title">Connexions</h2>
      <div className="rows">
        <Row what="Montre (intervals.icu)" state={linked ? 'on' : coach.syncError ? 'bad' : 'todo'}
          label={linked ? 'Reliée' : coach.syncError ? 'Erreur' : 'Non relié'}
          why={coach.syncError ?? (linked ? undefined : 'Colle ta clé API et ton Athlete ID ci-dessous.')} />
        <Row what="Coach IA (Gemini)" state="todo" label={s.geminiKey ? 'Clé reçue' : 'Non relié'}
          why={s.geminiKey ? 'La discussion reste à coder.' : 'Facultatif pour l’instant.'} />
      </div>

      <h2 className="group-title">Tes clés</h2>
      <form
        className="rows fields"
        onSubmit={e => {
          e.preventDefault();
          // On remet les champs à ce qui est réellement gardé (espaces retirés), sinon « Enregistrer » resterait actif.
          const clean = coach.updateSettings({ intervalsKey: key, athleteId: athlete, geminiKey: gemini });
          setKey(clean.intervalsKey);
          setAthlete(clean.athleteId);
          setGemini(clean.geminiKey);
        }}
      >
        <label>
          <span className="what">intervals.icu : clé API</span>
          <input type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} value={key} onChange={e => setKey(e.target.value)} />
        </label>
        <label>
          <span className="what">intervals.icu : Athlete ID (i123456)</span>
          <input type="text" autoComplete="off" autoCapitalize="off" spellCheck={false} value={athlete} onChange={e => setAthlete(e.target.value)} />
        </label>
        <label>
          <span className="what">Gemini : clé API (facultatif)</span>
          <input type="password" autoComplete="off" autoCapitalize="off" spellCheck={false} value={gemini} onChange={e => setGemini(e.target.value)} />
        </label>
        <p className="why">Les clés restent sur ce téléphone. Elles ne sont envoyées qu’à intervals.icu et à Google, jamais ailleurs.</p>
        <button className="btn" type="submit" disabled={!dirty}>Enregistrer et synchroniser</button>
      </form>

      <h2 className="group-title">Ta performance de référence</h2>
      <form
        className="rows fields"
        onSubmit={e => {
          e.preventDefault();
          const ref = referenceFromInput(refDist, refTime);
          if (!ref) return setRefError('Temps invalide : écris par exemple 24:30 (minutes:secondes) ou 1:45:00.');
          setRefError(null);
          coach.setManualReference(ref);
        }}
      >
        <p className="why">
          Sert seulement si intervals.icu n’a aucune course d’au moins 3 km sur 12 mois. Une vraie course passe toujours avant.
          {manual && ' Enregistré : ' + manual.label + ' en ' + formatTime(manual.timeMin) + '.'}
        </p>
        <label>
          <span className="what">Distance</span>
          <select value={refDist} onChange={e => setRefDist(e.target.value as DistanceId)}>
            <option value="5k">5 km</option>
            <option value="10k">10 km</option>
            <option value="semi">Semi-marathon</option>
          </select>
        </label>
        <label>
          <span className="what">Temps (24:30 ou 1:45:00)</span>
          <input type="text" inputMode="numeric" autoComplete="off" value={refTime} onChange={e => setRefTime(e.target.value)} />
        </label>
        {refError && <p className="why" role="alert">{refError}</p>}
        <button className="btn" type="submit" disabled={!refTime.trim()}>Enregistrer</button>
        {manual && <button className="btn quiet" type="button" onClick={() => coach.setManualReference(null)}>Retirer</button>}
      </form>

      <h2 className="group-title">Plan</h2>
      <div className="rows">
        <Row what="Données du plan" state={coach.state.simulated ? 'todo' : 'on'} label={coach.state.simulated ? 'Coureur fictif' : 'Tes données'}
          why={'Plan créé le ' + coach.state.createdAt.split('-').reverse().join('/') + '.'} />
      </div>

      <h2 className="group-title">Version de l’appli</h2>
      <div className="rows">
        <Row what="Mise en ligne" state="on" label={buildLabel()}
          why="Si cette date n’est pas la dernière attendue, ferme complètement l’appli et rouvre-la." />
      </div>

      <div className="actions">
        <button className="btn quiet" type="button" onClick={coach.sync} disabled={coach.syncing}>{coach.syncing ? 'Synchronisation…' : 'Synchroniser maintenant'}</button>
        <Link className="btn quiet" href="/objectif">Refaire le questionnaire et l’objectif</Link>
        <button className="btn quiet" type="button" onClick={coach.rebuildPlan}>Refaire le plan à partir d’aujourd’hui</button>
        <button className="btn quiet" type="button" onClick={() => { if (confirm('Effacer le plan et les clés de ce téléphone ?')) coach.eraseAll(); }}>Tout effacer</button>
      </div>
    </>
  );
}
