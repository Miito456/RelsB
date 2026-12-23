import { AnimatePresence, motion, useReducedMotion } from 'framer-motion';
import { Loader2, Pause, Play } from 'lucide-react';
import type { AlbumItem, Lang } from '../data/artistData';
import type { PlayerSnapshot } from '../utils/audioPlayer';

interface FloatingDockProps {
  lang: Lang;
  visible: boolean;
  activeAlbum: AlbumItem;
  player: PlayerSnapshot;
  onTogglePlay: () => void;
}

export function FloatingDock({
  lang,
  visible,
  activeAlbum,
  player,
  onTogglePlay,
}: FloatingDockProps) {
  const prefersReduced = useReducedMotion();

  const cover = player.track?.coverImage ?? activeAlbum.coverImage;
  const title = player.track?.title ?? activeAlbum.previewTrack ?? activeAlbum.title;
  const statusSubtitle =
    player.status === 'loading'
      ? lang === 'es'
        ? 'Cargando preview oficial...'
        : 'Loading official preview...'
      : player.status === 'ambient-fallback'
        ? lang === 'es'
          ? 'Atmósfera sintetizada (respaldo)'
          : 'Synthesized mood (fallback)'
        : player.track?.subtitle ?? activeAlbum.title;

  return (
    <AnimatePresence>
      {visible && (
        <motion.aside
          aria-label={lang === 'es' ? 'Control rápido de audio' : 'Quick audio dock'}
          initial={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
          animate={{ opacity: 1, y: 0 }}
          exit={prefersReduced ? { opacity: 0 } : { opacity: 0, y: 24 }}
          transition={{ duration: 0.34, ease: [0.16, 1, 0.3, 1] }}
          className="fixed bottom-4 right-4 z-50 max-w-[calc(100%-2rem)] sm:max-w-sm rounded-2xl p-2.5 pr-3 border backdrop-blur-md"
          style={{
            backgroundColor: 'rgba(10, 10, 10, 0.92)',
            borderColor: 'var(--border-strong)',
            boxShadow: '0 20px 48px rgba(0, 0, 0, 0.64)',
          }}
        >
          <div className="flex items-center gap-3">
            <div className="relative w-11 h-11 rounded-xl overflow-hidden shrink-0 border border-white/20">
              <img src={cover} alt="" className="w-full h-full object-cover" />
            </div>

            <div className="min-w-0 flex-1">
              <p className="font-display font-bold text-xs sm:text-sm text-[var(--ink-primary)] truncate">
                {title}
              </p>
              <p className="text-xs text-[var(--ink-secondary)] truncate">{statusSubtitle}</p>

              {/* Progress hairline using scaleX */}
              <div
                className="mt-1.5 h-[2px] w-full rounded-full overflow-hidden"
                style={{ backgroundColor: 'var(--border-subtle)' }}
              >
                <div
                  className="h-full w-full origin-left transition-transform duration-200"
                  style={{
                    transform: `scaleX(${player.isPlaying ? Math.max(0.08, player.progress) : 0})`,
                    backgroundColor: 'var(--ink-primary)',
                  }}
                />
              </div>
            </div>

            <button
              type="button"
              onClick={onTogglePlay}
              aria-label={
                player.isPlaying
                  ? lang === 'es'
                    ? 'Pausar audio'
                    : 'Pause audio'
                  : lang === 'es'
                    ? 'Reproducir preview'
                    : 'Play preview'
              }
              className="w-11 h-11 rounded-full inline-flex items-center justify-center interactive-lift cursor-pointer shrink-0"
              style={{
                backgroundColor: 'var(--ink-primary)',
                color: 'var(--ink-dark)',
              }}
            >
              {player.status === 'loading' ? (
                <Loader2 className="w-4 h-4 animate-spin" />
              ) : player.isPlaying ? (
                <Pause className="w-4 h-4" />
              ) : (
                <Play className="w-4 h-4 ml-0.5" />
              )}
            </button>
          </div>
        </motion.aside>
      )}
    </AnimatePresence>
  );
}
