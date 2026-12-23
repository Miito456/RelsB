import { useEffect, useMemo, useRef } from 'react';
import { Compass } from 'lucide-react';
import type { Lang } from '../data/artistData';

export interface AtlasStop {
  id: string;
  lon: number; // Real longitude (-180..180)
  lat: number; // Real latitude (-90..90)
  coordsLabel: string;
  shortLabel: { es: string; en: string };
  venueLabel: string;
  locationLabel: string;
}

interface MonochromeTourAtlasProps {
  stops: AtlasStop[];
  activeStopId: string;
  onSelectStop: (id: string) => void;
  lang: Lang;
  prefersReducedMotion: boolean;
}

// Transatlantic framing covering California, Mexico, South America, Spain, Palma de Mallorca & Western Europe
const LON_MIN = -126;
const LON_MAX = 24;
const LAT_MIN = -56;
const LAT_MAX = 60;

// Palma de Mallorca home origin coordinates
const PALMA = { lon: 2.65, lat: 39.57 };

// Accurate real-world (lon, lat) continental polygons sampled into a fine Swiss dotted halftone matrix
const LAND_POLYGONS: [number, number][][] = [
  // North America & Central America (including Baja California, Mexico, Yucatan, Florida, US & Canada)
  [
    [-125, 58], [-115, 59], [-98, 59], [-82, 56], [-66, 56], [-56, 51],
    [-61, 45], [-67, 44], [-70, 42], [-75, 39], [-76, 35], [-81, 31],
    [-80, 25], [-82, 26], [-83, 29], [-89, 29], [-95, 29], [-97, 26],
    [-97, 22], [-95, 18.5], [-91, 18.5], [-90, 21.3], [-87, 21.4], [-88, 18],
    [-88.5, 15.8], [-83.5, 15], [-83.5, 11], [-80, 9], [-77.5, 8.2],
    [-78.5, 7.6], [-82.5, 8.5], [-85.5, 10.5], [-88, 13.3], [-92.3, 14.5],
    [-96, 15.8], [-100, 16.8], [-104.5, 19], [-105.5, 21.5], [-108, 24.5],
    [-112, 29], [-114.5, 31.5], [-110.5, 24], [-110, 23], [-112.5, 26.5],
    [-117.2, 32.5], [-120.6, 34.5], [-122.5, 37.8], [-124.4, 42.5],
    [-124.6, 48.4], [-126, 53],
  ],
  // Cuba
  [
    [-84.9, 21.9], [-82, 23.1], [-78, 22.1], [-74.2, 20.2], [-77.2, 19.9],
    [-80.5, 21.5], [-83.5, 21.8],
  ],
  // Hispaniola
  [
    [-74.4, 18.4], [-71.8, 19.9], [-68.4, 18.5], [-71.5, 17.8],
  ],
  // South America (Colombia, Venezuela, Brazil, Uruguay, Argentina, Patagonia, Chile, Peru, Ecuador)
  [
    [-78.5, 8.5], [-75.5, 10.8], [-71.5, 12], [-67, 10.6], [-62, 10.5],
    [-56, 6], [-50, 1.5], [-43, -2.5], [-35.2, -5.8], [-34.8, -8.5],
    [-38.5, -13], [-40.5, -21], [-43, -23], [-48.5, -26], [-53.5, -34],
    [-58, -38.5], [-63, -40.5], [-65, -43], [-67.5, -47], [-68.5, -52.5],
    [-67, -55], [-71.5, -54.8], [-74.8, -51], [-74, -45], [-73.5, -38],
    [-71.6, -33], [-71, -26], [-70.4, -18.5], [-75.5, -15], [-78.5, -9],
    [-81.3, -4.7], [-80, -1], [-79, 2.5], [-77.8, 5.5],
  ],
  // Continental Western & Central Europe (Iberian Peninsula, France, Italy, Alps, Benelux, Germany)
  [
    [-9.4, 38.7], [-9.2, 41.9], [-9.1, 43.2], [-5, 43.5], [-1.8, 43.4],
    [-1.2, 45.8], [-4.6, 48.4], [-1.6, 49.7], [2, 51], [4.8, 53],
    [8.5, 54], [9.5, 57], [11.5, 55.5], [14, 54], [20, 55], [24, 58],
    [24, 42], [20, 39], [18, 40.5], [16, 38], [13.5, 41.2], [11, 43.5],
    [8.8, 44.4], [5.5, 43.3], [3.2, 42.4], [1.2, 41.1], [-0.4, 39.4],
    [-0.7, 37.8], [-2.5, 36.8], [-5.6, 36.0], [-7.4, 37.2], [-8.9, 37.1],
  ],
  // Great Britain
  [
    [-5.5, 50.1], [-3, 51.3], [-4.8, 53.3], [-5.2, 56], [-5.5, 58.5],
    [-2, 57.6], [-1.5, 55], [0.2, 53], [1.7, 52.5], [1.4, 51.1], [-2, 50.6],
  ],
  // Ireland
  [
    [-10.2, 51.8], [-9.5, 54.3], [-6.1, 55.2], [-6.2, 52.2], [-8.5, 51.5],
  ],
  // Scandinavia (Southern Norway & Sweden)
  [
    [5.2, 59.8], [8, 58], [11.5, 58.8], [13, 55.5], [16.5, 56.5],
    [19, 59.8], [24, 59.8], [24, 60], [5, 60],
  ],
  // North & West Africa (Morocco across Gibraltar, Algeria, Tunisia, West Africa, Gulf of Guinea)
  [
    [-5.8, 35.8], [-1.8, 35.1], [3, 36.8], [9.5, 37.3], [11.2, 33.2],
    [15, 32.2], [20, 32.8], [24, 31.5], [24, 4], [10, 4], [9, 4.5],
    [3, 6.3], [-4, 5.2], [-8, 4.5], [-13.5, 9], [-16.5, 13.5],
    [-17.4, 14.7], [-16.5, 20.5], [-13.5, 27.5], [-9.8, 30.5], [-7.5, 33.6],
  ],
];

// Mercator-weighted Y projection for aesthetically balanced transatlantic proportions
function projectPoint(lon: number, lat: number): { nx: number; ny: number } {
  const nx = (lon - LON_MIN) / (LON_MAX - LON_MIN);
  const toMercY = (deg: number) => {
    const rad = (deg * Math.PI) / 180;
    return Math.log(Math.tan(Math.PI / 4 + rad / 2));
  };
  const yMax = toMercY(LAT_MAX);
  const yMin = toMercY(LAT_MIN);
  const ny = (yMax - toMercY(lat)) / (yMax - yMin);
  return { nx, ny };
}

function pointInPolygon(x: number, y: number, poly: [number, number][]): boolean {
  let inside = false;
  for (let i = 0, j = poly.length - 1; i < poly.length; j = i++) {
    const xi = poly[i][0];
    const yi = poly[i][1];
    const xj = poly[j][0];
    const yj = poly[j][1];
    const intersect =
      yi > y !== yj > y && x < ((xj - xi) * (y - yi)) / (yj - yi + 1e-9) + xi;
    if (intersect) inside = !inside;
  }
  return inside;
}

function isLand(lon: number, lat: number): boolean {
  // Include Mallorca / Balearic islands explicitly so Palma de Mallorca shines as a crisp dot cluster
  if (lon >= 1.2 && lon <= 4.3 && lat >= 38.6 && lat <= 40.3) return true;
  for (let i = 0; i < LAND_POLYGONS.length; i += 1) {
    if (pointInPolygon(lon, lat, LAND_POLYGONS[i])) return true;
  }
  return false;
}

// Real Haversine great-circle distance in km from Palma de Mallorca
function distanceKmFromPalma(lon: number, lat: number): number {
  const R = 6371;
  const dLat = ((lat - PALMA.lat) * Math.PI) / 180;
  const dLon = ((lon - PALMA.lon) * Math.PI) / 180;
  const a =
    Math.sin(dLat / 2) ** 2 +
    Math.cos((PALMA.lat * Math.PI) / 180) *
      Math.cos((lat * Math.PI) / 180) *
      Math.sin(dLon / 2) ** 2;
  return Math.round(R * 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a)));
}

export function MonochromeTourAtlas({
  stops,
  activeStopId,
  onSelectStop,
  lang,
  prefersReducedMotion,
}: MonochromeTourAtlasProps) {
  const canvasRef = useRef<HTMLCanvasElement | null>(null);
  const wrapperRef = useRef<HTMLDivElement | null>(null);

  const activeStop = useMemo(
    () => stops.find((s) => s.id === activeStopId) ?? stops[0],
    [stops, activeStopId]
  );

  // Pre-compute normalized dot coordinates once for crisp 60fps rendering
  const landDots = useMemo(() => {
    const dots: { nx: number; ny: number }[] = [];
    const lonSteps = 84;
    const latSteps = 54;
    for (let gx = 0; gx <= lonSteps; gx += 1) {
      const lon = LON_MIN + (gx / lonSteps) * (LON_MAX - LON_MIN);
      for (let gy = 0; gy <= latSteps; gy += 1) {
        const lat = LAT_MIN + (gy / latSteps) * (LAT_MAX - LAT_MIN);
        if (isLand(lon, lat)) {
          dots.push(projectPoint(lon, lat));
        }
      }
    }
    return dots;
  }, []);

  const palmaNorm = useMemo(() => projectPoint(PALMA.lon, PALMA.lat), []);

  const projectedStops = useMemo(
    () =>
      stops.map((stop) => ({
        stop,
        ...projectPoint(stop.lon, stop.lat),
      })),
    [stops]
  );

  const distanceKm = useMemo(
    () => (activeStop ? distanceKmFromPalma(activeStop.lon, activeStop.lat) : 0),
    [activeStop]
  );

  useEffect(() => {
    const canvas = canvasRef.current;
    const wrapper = wrapperRef.current;
    if (!canvas || !wrapper) return;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    let rafId: number | null = null;
    let startTime = performance.now();

    const draw = (now: number) => {
      const rect = wrapper.getBoundingClientRect();
      const cssW = Math.max(280, Math.round(rect.width));
      const cssH = Math.max(190, Math.round(rect.height));
      const dpr = Math.min(window.devicePixelRatio || 1, 2);

      if (canvas.width !== Math.round(cssW * dpr) || canvas.height !== Math.round(cssH * dpr)) {
        canvas.width = Math.round(cssW * dpr);
        canvas.height = Math.round(cssH * dpr);
      }

      ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      ctx.clearRect(0, 0, cssW, cssH);

      // Read live global monochrome theme variable so canvas always matches --page-ink cleanly
      const rootStyle = getComputedStyle(document.documentElement);
      const lightMix = parseFloat(rootStyle.getPropertyValue('--ambient-light-mix') || '1');
      const isLight = Number.isNaN(lightMix) ? true : lightMix >= 0.5;
      const inkRgb = isLight ? '5, 5, 5' : '255, 255, 255';

      const padX = cssW * 0.04;
      const padY = cssH * 0.07;
      const plotW = cssW - padX * 2;
      const plotH = cssH - padY * 2;
      const toX = (nx: number) => padX + nx * plotW;
      const toY = (ny: number) => padY + ny * plotH;

      // 1. Subtle Swiss cartographic hairline graticule (parallels & meridians)
      ctx.strokeStyle = `rgba(${inkRgb}, 0.065)`;
      ctx.lineWidth = 1;
      for (let i = 1; i <= 3; i += 1) {
        const y = padY + (plotH * i) / 4;
        ctx.beginPath();
        ctx.moveTo(padX, y);
        ctx.lineTo(cssW - padX, y);
        ctx.stroke();
      }
      for (let i = 1; i <= 4; i += 1) {
        const x = padX + (plotW * i) / 5;
        ctx.beginPath();
        ctx.moveTo(x, padY);
        ctx.lineTo(x, cssH - padY);
        ctx.stroke();
      }

      // 2. Dotted Halftone Continents (accurate geography rendered as fine architectural micro-dots)
      const dotRadius = cssW < 420 ? 1.1 : 1.35;
      ctx.fillStyle = `rgba(${inkRgb}, 0.24)`;
      for (let i = 0; i < landDots.length; i += 1) {
        const pt = landDots[i];
        const x = toX(pt.nx);
        const y = toY(pt.ny);
        ctx.beginPath();
        ctx.arc(x, y, dotRadius, 0, Math.PI * 2);
        ctx.fill();
      }

      const px = toX(palmaNorm.nx);
      const py = toY(palmaNorm.ny);
      const elapsed = (now - startTime) / 1000;

      // 3. Curved Geodesic Flight Arcs from Palma de Mallorca to every stop
      projectedStops.forEach(({ stop, nx, ny }) => {
        const sx = toX(nx);
        const sy = toY(ny);
        const dx = sx - px;
        const dy = sy - py;
        const dist = Math.hypot(dx, dy);
        if (dist < 4) return;

        const mx = (px + sx) / 2;
        const my = (py + sy) / 2 - Math.min(plotH * 0.34, dist * 0.28);
        const isActive = stop.id === activeStop?.id;

        ctx.save();
        ctx.beginPath();
        ctx.moveTo(px, py);
        ctx.quadraticCurveTo(mx, my, sx, sy);

        if (isActive) {
          ctx.strokeStyle = `rgba(${inkRgb}, 0.88)`;
          ctx.lineWidth = 1.75;
          ctx.stroke();

          // Live traveling pulse along the active flight arc
          if (!prefersReducedMotion) {
            const t = (elapsed * 0.48) % 1;
            const omt = 1 - t;
            const bx = omt * omt * px + 2 * omt * t * mx + t * t * sx;
            const by = omt * omt * py + 2 * omt * t * my + t * t * sy;

            ctx.beginPath();
            ctx.arc(bx, by, 3.2, 0, Math.PI * 2);
            ctx.fillStyle = `rgba(${inkRgb}, 0.95)`;
            ctx.fill();
          }
        } else {
          ctx.setLineDash([2.5, 4.5]);
          ctx.strokeStyle = `rgba(${inkRgb}, 0.2)`;
          ctx.lineWidth = 1;
          ctx.stroke();
        }
        ctx.restore();
      });

      // 4. Precision crosshair ticks centered on the active concert stop
      const activeProj = projectedStops.find((p) => p.stop.id === activeStop?.id);
      if (activeProj) {
        const ax = toX(activeProj.nx);
        const ay = toY(activeProj.ny);

        ctx.save();
        ctx.strokeStyle = `rgba(${inkRgb}, 0.14)`;
        ctx.setLineDash([2, 4]);
        ctx.lineWidth = 1;
        ctx.beginPath();
        ctx.moveTo(ax, padY);
        ctx.lineTo(ax, cssH - padY);
        ctx.moveTo(padX, ay);
        ctx.lineTo(cssW - padX, ay);
        ctx.stroke();
        ctx.restore();

        // Concentric breathing beacon ring on active pin
        const pulse = prefersReducedMotion ? 0.5 : (elapsed * 0.7) % 1;
        const ringR = 6 + pulse * 14;
        const ringAlpha = Math.max(0, (1 - pulse) * 0.42);
        ctx.beginPath();
        ctx.arc(ax, ay, ringR, 0, Math.PI * 2);
        ctx.strokeStyle = `rgba(${inkRgb}, ${ringAlpha.toFixed(3)})`;
        ctx.lineWidth = 1.2;
        ctx.stroke();
      }

      // 5. Palma de Mallorca origin marker
      ctx.beginPath();
      ctx.arc(px, py, 3.2, 0, Math.PI * 2);
      ctx.fillStyle = `rgba(${inkRgb}, 0.9)`;
      ctx.fill();

      if (!prefersReducedMotion) {
        rafId = window.requestAnimationFrame(draw);
      }
    };

    startTime = performance.now();
    draw(startTime);

    const resizeObserver = new ResizeObserver(() => {
      if (prefersReducedMotion) draw(performance.now());
    });
    resizeObserver.observe(wrapper);

    return () => {
      if (rafId !== null) window.cancelAnimationFrame(rafId);
      resizeObserver.disconnect();
    };
  }, [landDots, palmaNorm, projectedStops, activeStop, prefersReducedMotion]);

  if (!activeStop) return null;

  return (
    <div className="relative border-y border-[var(--page-border-strong)] bg-[var(--page-surface)]/70">
      {/* Top Swiss Cartographic Telemetry Bar */}
      <div className="flex flex-wrap items-center justify-between gap-3 px-4 py-3 border-b border-[var(--page-border)] text-xs">
        <span className="inline-flex items-center gap-2 font-semibold text-[var(--page-ink)]">
          <Compass className="w-3.5 h-3.5 shrink-0" aria-hidden="true" />
          <span>{activeStop.shortLabel[lang]}</span>
        </span>

        <div className="flex items-center gap-4 tabular-nums text-[var(--page-ink-muted)]">
          <span>
            {distanceKm === 0
              ? lang === 'es'
                ? 'Origen — Palma'
                : 'Origin — Palma'
              : `${distanceKm.toLocaleString(lang === 'es' ? 'es-ES' : 'en-US')} km ${
                  lang === 'es' ? 'desde Palma' : 'from Palma'
                }`}
          </span>
          <span className="hidden sm:inline text-[var(--page-ink-secondary)]">
            {activeStop.coordsLabel}
          </span>
        </div>
      </div>

      {/* Interactive HiDPI Dotted Halftone World Map Canvas + Accessible Coordinate Pins */}
      <div
        ref={wrapperRef}
        className="relative w-full aspect-[16/9] min-h-[220px] select-none overflow-hidden"
      >
        <canvas
          ref={canvasRef}
          aria-hidden="true"
          className="absolute inset-0 w-full h-full block"
        />

        {/* Accessible Interactive Pin Buttons Over Exact Real-World Projected Coordinates */}
        {projectedStops.map(({ stop, nx, ny }) => {
          const isSelected = stop.id === activeStop.id;
          // Match exact canvas padding (4% X, 7% Y) for sub-pixel alignment across all viewports
          const leftPct = 4 + nx * 92;
          const topPct = 7 + ny * 86;
          const labelOnLeft = leftPct > 68;

          return (
            <button
              key={stop.id}
              type="button"
              onClick={() => onSelectStop(stop.id)}
              onMouseEnter={() => onSelectStop(stop.id)}
              onFocus={() => onSelectStop(stop.id)}
              aria-pressed={isSelected}
              aria-label={`${stop.venueLabel} — ${stop.locationLabel}`}
              style={{
                left: `${leftPct}%`,
                top: `${topPct}%`,
              }}
              className="group absolute -translate-x-1/2 -translate-y-1/2 w-8 h-8 inline-flex items-center justify-center cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--page-ink)]"
            >
              <span
                className={`block rounded-full border transition-transform duration-200 ${
                  isSelected
                    ? 'w-3 h-3 bg-[var(--page-ink)] border-[var(--page-bg)] scale-110'
                    : 'w-2 h-2 bg-[var(--page-bg)] border-[var(--page-ink)] group-hover:scale-125'
                }`}
              />

              {isSelected && (
                <span
                  className={`pointer-events-none absolute whitespace-nowrap px-2 py-0.5 text-[11px] font-semibold tracking-[-0.01em] bg-[var(--page-ink)] text-[var(--page-bg)] rounded-[2px] ${
                    labelOnLeft ? 'right-6' : 'left-6'
                  }`}
                >
                  {stop.shortLabel[lang]}
                </span>
              )}
            </button>
          );
        })}

        {/* Subtle Bottom-Left Compass Legend */}
        <div className="pointer-events-none absolute bottom-2.5 left-4 flex items-center gap-3 text-[11px] text-[var(--page-ink-muted)] tabular-nums">
          <span>39.57° N, 2.65° E</span>
          <span>Palma de Mallorca</span>
        </div>
      </div>
    </div>
  );
}
