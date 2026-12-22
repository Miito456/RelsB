// Synthesizes warm, musical Mediterranean lo-fi / R&B / Afrobeats / Bossa Nova ambient chords
// using the native Web Audio API so visitors get tactile sonic feedback for each Rels B era
// without relying on fragile external audio URLs.

export type SonicMood = 'bossa' | 'romantic' | 'afro' | 'starlight' | 'boomBap';

interface MoodConfig {
  chords: number[][];
  tempoMs: number;
  filterFreq: number;
  waveform: OscillatorType;
}

const MOOD_PRESETS: Record<SonicMood, MoodConfig> = {
  bossa: {
    // Warm Fmaj9 -> Dm9 -> Gm9 -> C13 inspired Mediterranean sunset harmony
    chords: [
      [174.61, 220.0, 261.63, 329.63, 392.0],
      [146.83, 220.0, 261.63, 329.63, 349.23],
      [196.0, 233.08, 293.66, 349.23, 440.0],
      [130.81, 233.08, 293.66, 329.63, 440.0],
    ],
    tempoMs: 2600,
    filterFreq: 950,
    waveform: 'triangle',
  },
  romantic: {
    // Velvety R&B minor-9th progression
    chords: [
      [164.81, 196.0, 246.94, 293.66, 369.99],
      [130.81, 196.0, 246.94, 293.66, 329.63],
      [146.83, 220.0, 261.63, 329.63, 369.99],
      [123.47, 185.0, 220.0, 293.66, 369.99],
    ],
    tempoMs: 2400,
    filterFreq: 840,
    waveform: 'sine',
  },
  afro: {
    // Sunlit AfroLOVA warm rhythmic chord voicings
    chords: [
      [220.0, 261.63, 329.63, 392.0],
      [196.0, 246.94, 293.66, 369.99],
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 329.63],
    ],
    tempoMs: 1850,
    filterFreq: 1120,
    waveform: 'triangle',
  },
  starlight: {
    // Deep nocturnal arena pad for "a new star (1 9 9 3)"
    chords: [
      [110.0, 164.81, 196.0, 246.94, 329.63],
      [130.81, 196.0, 246.94, 293.66, 392.0],
      [146.83, 220.0, 261.63, 329.63, 440.0],
      [123.47, 185.0, 220.0, 293.66, 369.99],
    ],
    tempoMs: 3000,
    filterFreq: 760,
    waveform: 'sine',
  },
  boomBap: {
    // Dusty 90s jazzy boom-bap chords for early Mallorca classics
    chords: [
      [146.83, 174.61, 220.0, 261.63, 329.63],
      [196.0, 233.08, 293.66, 349.23],
      [130.81, 164.81, 196.0, 246.94, 293.66],
      [110.0, 164.81, 196.0, 261.63],
    ],
    tempoMs: 2150,
    filterFreq: 680,
    waveform: 'triangle',
  },
};

class AmbientMoodEngine {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;
  private analyser: AnalyserNode | null = null;
  private intervalId: number | null = null;
  private chordIndex = 0;
  private currentMood: SonicMood = 'bossa';
  private playing = false;

  private ensureContext(): boolean {
    if (typeof window === 'undefined') return false;
    const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
    if (!AudioCtx) return false;

    if (!this.ctx) {
      this.ctx = new AudioCtx();
      this.masterGain = this.ctx.createGain();
      this.masterGain.gain.setValueAtTime(0.0001, this.ctx.currentTime);

      this.analyser = this.ctx.createAnalyser();
      this.analyser.fftSize = 64;
      this.analyser.smoothingTimeConstant = 0.82;

      this.masterGain.connect(this.analyser);
      this.analyser.connect(this.ctx.destination);
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return true;
  }

  private triggerChord() {
    if (!this.ctx || !this.masterGain || !this.playing) return;
    const preset = MOOD_PRESETS[this.currentMood];
    const notes = preset.chords[this.chordIndex % preset.chords.length];
    this.chordIndex += 1;

    const now = this.ctx.currentTime;
    const duration = preset.tempoMs / 1000;

    const filter = this.ctx.createBiquadFilter();
    filter.type = 'lowpass';
    filter.frequency.setValueAtTime(preset.filterFreq, now);
    filter.Q.setValueAtTime(0.9, now);
    filter.connect(this.masterGain);

    notes.forEach((freq, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const noteGain = this.ctx.createGain();

      osc.type = preset.waveform;
      // Subtle analog detune for warm tape feel
      osc.frequency.setValueAtTime(freq, now);
      osc.detune.setValueAtTime((idx % 2 === 0 ? 1 : -1) * 3.5, now);

      const startOffset = idx * 0.035;
      noteGain.gain.setValueAtTime(0.0001, now + startOffset);
      noteGain.gain.exponentialRampToValueAtTime(0.048 / Math.sqrt(notes.length), now + startOffset + 0.14);
      noteGain.gain.exponentialRampToValueAtTime(0.0001, now + duration + 0.45);

      osc.connect(noteGain);
      noteGain.connect(filter);

      osc.start(now + startOffset);
      osc.stop(now + duration + 0.55);
    });
  }

  public start(mood: SonicMood) {
    if (!this.ensureContext() || !this.ctx || !this.masterGain) return;
    this.currentMood = mood;
    this.playing = true;
    this.chordIndex = 0;

    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
    }

    const now = this.ctx.currentTime;
    this.masterGain.gain.cancelScheduledValues(now);
    this.masterGain.gain.setTargetAtTime(0.65, now, 0.12);

    this.triggerChord();
    const preset = MOOD_PRESETS[mood];
    this.intervalId = window.setInterval(() => {
      this.triggerChord();
    }, preset.tempoMs);
  }

  public setMood(mood: SonicMood) {
    if (this.currentMood === mood && this.playing) return;
    this.currentMood = mood;
    if (this.playing) {
      this.start(mood);
    }
  }

  public stop() {
    this.playing = false;
    if (this.intervalId !== null) {
      window.clearInterval(this.intervalId);
      this.intervalId = null;
    }
    if (this.ctx && this.masterGain) {
      const now = this.ctx.currentTime;
      this.masterGain.gain.cancelScheduledValues(now);
      this.masterGain.gain.setTargetAtTime(0.0001, now, 0.1);
    }
  }

  public getFrequencyData(): Uint8Array {
    if (!this.analyser || !this.playing) {
      return new Uint8Array(16);
    }
    const data = new Uint8Array(this.analyser.frequencyBinCount);
    this.analyser.getByteFrequencyData(data);
    return data;
  }

  public isPlaying(): boolean {
    return this.playing;
  }
}

export const ambientEngine = new AmbientMoodEngine();
