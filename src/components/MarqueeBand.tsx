import type { Lang } from '../data/artistData';

interface CoordinateItem {
  label: { es: string; en: string };
  value: { es: string; en: string };
}

const COORDINATES: CoordinateItem[] = [
  {
    label: { es: 'Origen', en: 'Origin' },
    value: { es: 'Palma de Mallorca (1993)', en: 'Palma de Mallorca (1993)' },
  },
  {
    label: { es: 'Hito en México', en: 'Mexico milestone' },
    value: { es: 'Foro Sol — 65.000 personas', en: 'Foro Sol — 65,000 fans' },
  },
  {
    label: { es: 'Residencia CDMX', en: 'CDMX residency' },
    value: { es: '6 noches Palacio de los Deportes', en: '6 nights Palacio de los Deportes' },
  },
  {
    label: { es: 'Clausura 2026', en: '2026 finale' },
    value: { es: 'Riyadh Air Metropolitano, Madrid', en: 'Riyadh Air Metropolitano, Madrid' },
  },
];

export function MarqueeBand({ lang = 'es' }: { lang?: Lang }) {
  return (
    <aside
      aria-label={lang === 'es' ? 'Coordenadas clave de Rels B' : 'Key Rels B milestones'}
      className="border-y era-morph"
      style={{
        backgroundColor: 'var(--era-surface)',
        borderColor: 'var(--border-subtle)',
      }}
    >
      <div className="site-container grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 divide-y sm:divide-y-0 sm:divide-x divide-[var(--border-subtle)]">
        {COORDINATES.map((item) => (
          <div key={item.label.es} className="py-5 sm:px-5 first:sm:pl-0 last:sm:pr-0 min-w-0">
            <p className="text-xs font-medium text-[var(--ink-muted)]">
              {item.label[lang]}
            </p>
            <p className="mt-1 font-display text-sm sm:text-base font-bold text-[var(--ink-primary)] tabular-nums">
              {item.value[lang]}
            </p>
          </div>
        ))}
      </div>
    </aside>
  );
}
