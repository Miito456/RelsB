import { ambientEngine, type SonicMood } from './ambientAudio';

export interface ActiveTrackInfo {
  id: string;
  title: string;
  subtitle: string;
  coverImage: string;
  previewUrl?: string;
  mood: SonicMood;
  mode: 'preview' | 'ambient';
}

export type PlayerStatus = 'idle' | 'loading' | 'playing' | 'ambient-fallback' | 'blocked';

type StateListener = (state: PlayerSnapshot) => void;

export interface PlayerSnapshot {
  isPlaying: boolean;
  status: PlayerStatus;
  progress: number; // 0..1
  track: ActiveTrackInfo | null;
}

class OfficialAudioController {
  private audio: HTMLAudioElement | null = null;
  private track: ActiveTrackInfo | null = null;
  private isPlaying = false;
  private status: PlayerStatus = 'idle';
  private progress = 0;
  private listeners = new Set<StateListener>();
  private synthPhase = 0;

  private ensureAudioElement(): HTMLAudioElement | null {
    if (typeof window === 'undefined') return null;
    if (!this.audio) {
      this.audio = new Audio();
      this.audio.preload = 'none';
      this.audio.volume = 0.72;

      this.audio.addEventListener('playing', () => {
        this.isPlaying = true;
        this.status = 'playing';
        this.emit();
      });

      this.audio.addEventListener('waiting', () => {
        if (this.isPlaying && this.track?.mode === 'preview') {
          this.status = 'loading';
          this.emit();
        }
      });

      this.audio.addEventListener('timeupdate', () => {
        if (!this.audio || !this.audio.duration || Number.isNaN(this.audio.duration)) return;
        this.progress = Math.min(1, Math.max(0, this.audio.currentTime / this.audio.duration));
        this.emit();
      });

      this.audio.addEventListener('ended', () => {
        this.isPlaying = false;
        this.status = 'idle';
        this.progress = 0;
        this.emit();
      });

      this.audio.addEventListener('error', () => {
        if (this.track && this.isPlaying) {
          this.track = { ...this.track, mode: 'ambient' };
          this.status = 'ambient-fallback';
          ambientEngine.start(this.track.mood);
          this.emit();
        }
      });
    }
    return this.audio;
  }

  private emit() {
    const snap = this.getSnapshot();
    this.listeners.forEach((fn) => fn(snap));
  }

  public subscribe(listener: StateListener): () => void {
    this.listeners.add(listener);
    listener(this.getSnapshot());
    return () => {
      this.listeners.delete(listener);
    };
  }

  public getSnapshot(): PlayerSnapshot {
    return {
      isPlaying: this.isPlaying,
      status: this.status,
      progress: this.progress,
      track: this.track,
    };
  }

  public playTrack(track: Omit<ActiveTrackInfo, 'mode'>) {
    if (this.isPlaying && this.track?.id === track.id) {
      this.stop();
      return;
    }

    ambientEngine.stop();
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }

    this.progress = 0;

    if (track.previewUrl) {
      const audioEl = this.ensureAudioElement();
      if (audioEl) {
        this.track = { ...track, mode: 'preview' };
        this.isPlaying = true;
        this.status = 'loading';
        audioEl.src = track.previewUrl;
        void audioEl.play().catch(() => {
          if (this.track) {
            this.track = { ...this.track, mode: 'ambient' };
            this.status = 'ambient-fallback';
            ambientEngine.start(this.track.mood);
            this.emit();
          }
        });
        this.emit();
        return;
      }
    }

    this.track = { ...track, mode: 'ambient' };
    this.isPlaying = true;
    this.status = 'playing';
    ambientEngine.start(track.mood);
    this.emit();
  }

  // Used by the 3D Cassette Deck when scrolling into / across Discografía.
  // Never toggles off if already playing the same album; surfaces 'blocked' cleanly if browser
  // autoplay policy requires one initial user tap.
  public playAutoDeckTrack(track: Omit<ActiveTrackInfo, 'mode'>) {
    if (this.isPlaying && this.track?.id === track.id) {
      return;
    }

    ambientEngine.stop();
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }

    this.progress = 0;

    if (track.previewUrl) {
      const audioEl = this.ensureAudioElement();
      if (audioEl) {
        this.track = { ...track, mode: 'preview' };
        this.isPlaying = true;
        this.status = 'loading';
        audioEl.src = track.previewUrl;
        void audioEl.play().catch(() => {
          // Browser blocked unmuted autoplay prior to first user click
          this.isPlaying = false;
          this.status = 'blocked';
          this.emit();
        });
        this.emit();
        return;
      }
    }

    // For Change or Die (2014 EP without Apple Music stream), play warm 90s boom-bap synth
    this.track = { ...track, mode: 'ambient' };
    this.isPlaying = true;
    this.status = 'playing';
    ambientEngine.start(track.mood);
    this.emit();
  }

  public stop() {
    this.isPlaying = false;
    this.status = 'idle';
    this.progress = 0;
    ambientEngine.stop();
    if (this.audio) {
      this.audio.pause();
      this.audio.currentTime = 0;
    }
    this.emit();
  }

  public getVisualizerLevels(barCount: number): number[] {
    if (!this.isPlaying) {
      return Array.from({ length: barCount }, (_, i) => 0.14 + 0.08 * Math.abs(Math.sin(i * 0.5 + 0.5)));
    }

    if (this.track?.mode === 'ambient') {
      const freq = ambientEngine.getFrequencyData();
      this.synthPhase += 0.055;
      return Array.from({ length: barCount }, (_, i) => {
        const bin = Math.min(freq.length - 1, Math.floor((i / barCount) * 18));
        const raw = (freq[bin] ?? 0) / 255;
        return Math.min(1, Math.max(0.16, raw * 1.4 + 0.14 * Math.sin(this.synthPhase + i * 0.45)));
      });
    }

    this.synthPhase += 0.095;
    const t = this.audio?.currentTime ?? this.synthPhase;
    const beatPulse = 0.5 + 0.5 * Math.sin(t * 6.4);
    return Array.from({ length: barCount }, (_, i) => {
      const centerWeight = 1 - Math.abs(i / (barCount - 1) - 0.5) * 0.72;
      const waveA = Math.sin(this.synthPhase * 1.35 + i * 0.52);
      const waveB = Math.cos(this.synthPhase * 0.85 - i * 0.37);
      const combined = 0.34 + 0.42 * centerWeight * beatPulse + 0.24 * (waveA * 0.6 + waveB * 0.4);
      return Math.min(0.98, Math.max(0.16, combined));
    });
  }
}

export const officialAudio = new OfficialAudioController();
