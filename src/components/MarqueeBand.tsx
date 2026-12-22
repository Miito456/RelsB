import { Disc } from 'lucide-react';
import { MARQUEE_ITEMS } from '../data/artistData';

export function MarqueeBand() {
  const repeated = [...MARQUEE_ITEMS, ...MARQUEE_ITEMS];

  return (
    <div
      aria-label="Hitos y proyectos de Rels B"
      className="relative py-5 border-y overflow-hidden select-none era-morph"
      style={{
        backgroundColor: 'var(--era-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="marquee-track flex items-center gap-10">
        {repeated.map((label, idx) => (
          <div key={`${label}-${idx}`} className="flex items-center gap-10 shrink-0">
            <span className="font-display text-lg sm:text-xl font-bold tracking-[-0.02em] text-[var(--ink-primary)]/90">
              {label}
            </span>
            <Disc
              aria-hidden="true"
              className="w-4 h-4 shrink-0 era-morph"
              style={{ color: 'var(--era-accent)' }}
            />
          </div>
        ))}
      </div>
    </div>
  );
}
