/* Icônes du prototype : SVG tracés à la main, trait 1,9 px. */
const PATHS: Record<string, React.ReactNode> = {
  sync: <path d="M20 11a8 8 0 0 0-14.3-4.9L4 8M4 4v4h4M4 13a8 8 0 0 0 14.3 4.9L20 16M20 20v-4h-4" />,
  today: (<><circle cx="12" cy="12" r="8.5" /><path d="M12 7.5V12l3 2" /></>),
  plan: (<><path d="M3 6.5h18M3 12h18M3 17.5h18" /><path d="M7 4v16" /></>),
  coach: <path d="M4 5.5h16v10H9.5L5 19.5v-4H4z" />,
  prog: (<><path d="M3.5 19.5h17" /><path d="M5 15.5l4.5-4.5 3.5 3 6-7" /><path d="M15 7h4v4" /></>),
  arrow: <path d="M5 12h14M13 6l6 6-6 6" />,
  flask: (<><path d="M9.5 3.5h5M10.5 3.5v6L5 19a1.2 1.2 0 0 0 1 1.5h12a1.2 1.2 0 0 0 1-1.5l-5.5-9.5v-6" /><path d="M7.5 15h9" /></>),
  gear: (<><path d="M4 7h10M18 7h2M4 17h2M10 17h10" /><circle cx="16" cy="7" r="2" /><circle cx="8" cy="17" r="2" /></>),
  alert: (<><path d="M12 3.5l9.5 16.5h-19z" /><path d="M12 10v4.5M12 17.2v.3" /></>),
  minus: <path d="M5 12h14" />,
  plus: <path d="M12 5v14M5 12h14" />,
  lock: (<><rect x="5" y="10.5" width="14" height="10" rx="2" /><path d="M8 10.5V7.5a4 4 0 0 1 8 0v3" /></>),
};

export function Icon({ name, className }: { name: keyof typeof PATHS; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" className={className} aria-hidden="true">
      {PATHS[name]}
    </svg>
  );
}
