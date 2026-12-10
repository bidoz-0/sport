'use client';
import { useActionState } from 'react';
import { login, type LoginState } from './actions';

export function LoginForm() {
  const [state, action, pending] = useActionState<LoginState, FormData>(login, null);
  return (
    <form action={action}>
      <label htmlFor="password">Mot de passe</label>
      <input id="password" name="password" type="password" autoComplete="current-password" required autoFocus
        aria-invalid={!!state?.error} aria-describedby={state?.error ? 'login-error' : undefined} />
      {state?.error && <p id="login-error" className="err" role="alert">{state.error}</p>}
      <button className="btn block" type="submit" disabled={pending}>{pending ? 'Vérification…' : 'Entrer'}</button>
    </form>
  );
}
