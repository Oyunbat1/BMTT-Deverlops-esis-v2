// Line icons, 1.75 stroke, drawn on the 24px grid to match the circuit-ring mark.
const PATHS: Record<string, React.ReactNode> = {
  school: <path d="M3 9l9-5 9 5-9 5-9-5zm4 2.5V16c0 1.5 2.5 3 5 3s5-1.5 5-3v-4.5M21 9v5" />,
  kid: <><circle cx="12" cy="7" r="3" /><path d="M6 21v-2a6 6 0 0112 0v2" /></>,
  heart: <path d="M12 20s-7-4.4-7-10a4 4 0 017-2.6A4 4 0 0119 10c0 5.6-7 10-7 10zM8.5 11h2l1-2 1.5 4 1-2h1.5" />,
  book: <path d="M4 5a2 2 0 012-2h13v16H6a2 2 0 00-2 2V5zm0 14a2 2 0 012-2h13M8 7h7" />,
  bowl: <path d="M3 11h18a9 9 0 01-18 0zm5-3c0-1 1-1.5 1-2.5M12 8c0-1 1-1.5 1-2.5M16 8c0-1 1-1.5 1-2.5" />,
  badge: <><circle cx="12" cy="9" r="5" /><path d="M9 13.5L8 21l4-2 4 2-1-7.5" /></>,
  bank: <path d="M3 10l9-6 9 6M5 10v8m4.5-8v8m5-8v8M19 10v8M3 20h18" />,
  building: <path d="M4 21V5a1 1 0 011-1h9a1 1 0 011 1v16M15 9h4a1 1 0 011 1v11M8 8h3m-3 4h3m-3 4h3M3 21h18" />,
  bell: <path d="M6 16V11a6 6 0 0112 0v5l1.5 2h-15L6 16zm4 4a2 2 0 004 0" />,
  globe: <><circle cx="12" cy="12" r="9" /><path d="M3 12h18M12 3c2.5 2.7 3.8 5.7 3.8 9S14.5 18.3 12 21c-2.5-2.7-3.8-5.7-3.8-9S9.5 5.7 12 3z" /></>,
  // UI glyphs (replace unicode → ✓ ! ×)
  arrow: <path d="M5 12h14m-5-5l5 5-5 5" />,
  check: <path d="M5 12.5l4.5 4.5L19 7.5" />,
  alert: <><circle cx="12" cy="12" r="9" /><path d="M12 7.5v5.5m0 3.2v.3" /></>,
  copy: <><rect x="8" y="8" width="12" height="12" rx="2" /><path d="M16 8V6a2 2 0 00-2-2H6a2 2 0 00-2 2v8a2 2 0 002 2h2" /></>,
  search: <><circle cx="11" cy="11" r="7" /><path d="M20 20l-3.5-3.5" /></>,
  key: <><circle cx="8" cy="15" r="4" /><path d="M11 12l9-9m-4 4l3 3m-6 0l2 2" /></>,
  x: <path d="M6 6l12 12M18 6L6 18" />,
};

export function DomainIcon({ name, className = "size-5" }: { name: string; className?: string }) {
  return (
    <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth={1.75} strokeLinecap="round" strokeLinejoin="round" className={className} aria-hidden>
      {PATHS[name] ?? PATHS.globe}
    </svg>
  );
}

export const Icon = DomainIcon;
