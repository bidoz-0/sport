'use client';
import Link from 'next/link';
import { usePathname } from 'next/navigation';
import { Icon } from './Icon';

const TABS = [
  { href: '/', label: 'Aujourd’hui', icon: 'today' },
  { href: '/plan', label: 'Plan', icon: 'plan' },
  { href: '/coach', label: 'Coach', icon: 'coach' },
  { href: '/progression', label: 'Progression', icon: 'prog' },
] as const;

export function TabBar() {
  const path = (usePathname() ?? '/').replace(/(.)\/$/, '$1');
  return (
    <nav className="tabbar" aria-label="Navigation">
      {TABS.map(t => (
        <Link key={t.href} href={t.href} aria-current={path === t.href ? 'page' : undefined}>
          <Icon name={t.icon} />
          {t.label}
        </Link>
      ))}
    </nav>
  );
}
