/* Accès réservé au coureur : seul un compte dont l'e-mail (vérifié) figure dans ALLOWED_EMAIL entre. */
import type { Config } from '../config';

export interface AuthUser {
  email?: string | null;
  /** Vrai quand le fournisseur (Google) garantit que l'e-mail appartient bien au compte. */
  email_verified?: boolean;
}

export function isAllowed(user: AuthUser | null | undefined, config: Config): boolean {
  if (!user?.email || !config.auth || user.email_verified !== true) return false;
  return config.auth.allowedEmails.includes(user.email.trim().toLowerCase());
}
