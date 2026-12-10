import type { Metadata } from 'next';
import { redirect } from 'next/navigation';
import { isLoggedIn } from '@/lib/server/session';
import { LoginForm } from './LoginForm';

export const metadata: Metadata = { title: 'Connexion · Allure' };
export const dynamic = 'force-dynamic';

export default async function LoginPage() {
  if (await isLoggedIn()) redirect('/');
  return (
    <main className="login">
      <div className="brand">Allure</div>
      <p className="muted">Coach de course à pied. Accès personnel.</p>
      <LoginForm />
    </main>
  );
}
