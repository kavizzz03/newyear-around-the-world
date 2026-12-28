import type { RegionFilter } from "@/lib/locations";

export type MusicRegion = Exclude<RegionFilter, "All">;

export interface RegionalTrackInfo {
  title: string;
  subtitle: string;
  bpm: number;
}

export const REGIONAL_TRACKS: Record<MusicRegion, RegionalTrackInfo> = {
  "Sri Lanka & India": {
    title: "Colombo & Delhi Midnight Raga",
    subtitle: "Serene Tanpura, Soft Sitar & Bamboo Flute",
    bpm: 76,
  },
  "Middle East": {
    title: "Arabian Starlight Horizon",
    subtitle: "Calm Hijaz Oud & Warm Velvet Pad",
    bpm: 78,
  },
  "Asia-Pacific": {
    title: "Pacific Lanterns & Chimes",
    subtitle: "Tranquil Hirajoshi Koto & Glass Bells",
    bpm: 74,
  },
  Europe: {
    title: "Viennese Nocturne Waltz",
    subtitle: "Graceful 3/4 Celesta & Warm Strings",
    bpm: 86,
  },
  Africa: {
    title: "Dawn Over the Cape",
    subtitle: "Gentle Warm Kalimba & Ambient Bass",
    bpm: 82,
  },
  Americas: {
    title: "Midnight Skyline Lounge",
    subtitle: "Velvet Rhodes Jazz-7th & Soft Pulse",
    bpm: 80,
  },
};

interface RegionMusicConfig {
  rootFreq: number;
  scaleSemitones: number[];
  pattern: number[]; // indices into scaleSemitones, -1 = calm breath/rest
  bassPattern: number[];
  stepMs: number;
  wave: OscillatorType;
  padChord: number[];
}

// Calm, studio-balanced, atmospheric regional progressions (slow, spacious, soothing)
const REGION_MUSIC_CONFIGS: Record<MusicRegion, RegionMusicConfig> = {
  "Sri Lanka & India": {
    // Raga Yaman (C D E F# G A B) — spacious & meditative
    rootFreq: 261.63,
    scaleSemitones: [0, 2, 4, 6, 7, 9, 11, 12],
    pattern: [0, -1, 2, 4, -1, 6, 7, -1, 6, -1, 4, 2, -1, 4, 2, -1],
    bassPattern: [0, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, -1, -1, -1],
    stepMs: 460,
    wave: "sine",
    padChord: [0, 7, 12],
  },
  "Middle East": {
    // Calm Hijaz (D Eb F# G A Bb C D)
    rootFreq: 293.66,
    scaleSemitones: [0, 1, 4, 5, 7, 8, 10, 12],
    pattern: [0, -1, 1, 4, -1, 5, 7, -1, 5, -1, 4, 1, -1, 0, -1, -1],
    bassPattern: [0, -1, -1, -1, 7, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    stepMs: 450,
    wave: "triangle",
    padChord: [0, 7, 12],
  },
  "Asia-Pacific": {
    // Tranquil Hirajoshi Pentatonic
    rootFreq: 261.63,
    scaleSemitones: [0, 2, 3, 7, 8, 12, 14],
    pattern: [0, -1, 3, -1, 5, 3, 2, -1, 0, -1, 2, 3, -1, 2, 0, -1],
    bassPattern: [0, -1, -1, -1, -1, -1, -1, -1, 7, -1, -1, -1, -1, -1, -1, -1],
    stepMs: 480,
    wave: "sine",
    padChord: [0, 7, 14],
  },
  Europe: {
    // Serene 3/4 Classical Celesta Waltz in F Major
    rootFreq: 349.23,
    scaleSemitones: [0, 2, 4, 5, 7, 9, 11, 12],
    pattern: [0, -1, 4, 7, -1, 4, 5, -1, 9, 7, -1, 4],
    bassPattern: [0, -1, -1, 0, -1, -1, 5, -1, -1, 7, -1, -1],
    stepMs: 420,
    wave: "sine",
    padChord: [0, 4, 7],
  },
  Africa: {
    // Warm Gentle Kalimba Pentatonic
    rootFreq: 329.63,
    scaleSemitones: [0, 2, 4, 7, 9, 12],
    pattern: [0, -1, 2, 4, -1, 4, 2, -1, 3, -1, 4, 2, -1, 0, -1, -1],
    bassPattern: [0, -1, -1, -1, 7, -1, -1, -1, 0, -1, -1, -1, 5, -1, -1, -1],
    stepMs: 430,
    wave: "triangle",
    padChord: [0, 4, 7],
  },
  Americas: {
    // Smooth Warm Rhodes Jazz-7th Lounge
    rootFreq: 311.13,
    scaleSemitones: [0, 2, 4, 7, 9, 11, 12],
    pattern: [0, -1, 4, -1, 7, 5, 4, -1, 2, -1, 4, 6, -1, 4, 2, -1],
    bassPattern: [0, -1, -1, -1, 7, -1, -1, -1, 5, -1, -1, -1, 7, -1, -1, -1],
    stepMs: 440,
    wave: "sine",
    padChord: [0, 4, 7, 11],
  },
};

function semitoneToFreq(root: number, semi: number): number {
  return root * Math.pow(2, semi / 12);
}

/**
 * Calm, Studio-Quality Spatial Web Audio Engine
 * - Warm, serene regional soundtracks with gentle low-pass warmth
 * - Calm, professional resonant 10 -> 1 countdown pulse (zero harsh beeps)
 * - Soft pyrotechnic SFX & midnight bell chimes with StereoPanner fallback
 */
class CelebrationAudioEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = false;
  private musicEnabled = false;
  private currentRegion: MusicRegion = "Sri Lanka & India";
  private noiseBuffer: AudioBuffer | null = null;
  private musicTimer: number | null = null;
  private musicStep = 0;
  private masterMusicGain: GainNode | null = null;
  private padOscs: OscillatorNode[] = [];
  private padGain: GainNode | null = null;

  public isSfxEnabled(): boolean {
    return this.sfxEnabled;
  }

  public isMusicEnabled(): boolean {
    return this.musicEnabled;
  }

  public getCurrentRegion(): MusicRegion {
    return this.currentRegion;
  }

  private ensureContext(): AudioContext | null {
    if (typeof window === "undefined") return null;
    try {
      if (!this.ctx) {
        const AudioCtx =
          window.AudioContext ||
          (window as unknown as { webkitAudioContext?: typeof AudioContext })
            .webkitAudioContext;
        if (!AudioCtx) return null;
        this.ctx = new AudioCtx();
      }
      if (this.ctx.state === "suspended") {
        this.ctx.resume().catch(() => {});
      }
      if (!this.noiseBuffer && this.ctx) {
        const sampleRate = this.ctx.sampleRate;
        const length = sampleRate * 2;
        const buffer = this.ctx.createBuffer(1, length, sampleRate);
        const data = buffer.getChannelData(0);
        for (let i = 0; i < length; i++) {
          data[i] = Math.random() * 2 - 1;
        }
        this.noiseBuffer = buffer;
      }
      if (!this.masterMusicGain && this.ctx) {
        this.masterMusicGain = this.ctx.createGain();
        this.masterMusicGain.gain.value = 0.22;
        this.masterMusicGain.connect(this.ctx.destination);
      }
      return this.ctx;
    } catch {
      return null;
    }
  }

  /** Safely route audio through stereo panner if supported, else directly to destination */
  private connectWithPan(
    ctx: AudioContext,
    node: AudioNode,
    pan: number
  ): void {
    const clamped = Math.max(-1, Math.min(1, pan));
    if (typeof ctx.createStereoPanner === "function") {
      const panner = ctx.createStereoPanner();
      panner.pan.value = clamped;
      node.connect(panner);
      panner.connect(ctx.destination);
    } else {
      node.connect(ctx.destination);
    }
  }

  public setAudioEnabled(next: boolean): boolean {
    this.sfxEnabled = next;
    this.musicEnabled = next;
    if (next) {
      this.ensureContext();
      this.startRegionalMusic(this.currentRegion);
    } else {
      this.stopRegionalMusic();
    }
    return next;
  }

  public setRegion(region: MusicRegion): void {
    const changed = this.currentRegion !== region;
    this.currentRegion = region;
    if (changed && this.musicEnabled) {
      this.startRegionalMusic(region);
    }
  }

  /** Gently duck music volume during the final 10->1 countdown for cinematic focus */
  public setCountdownDucking(active: boolean): void {
    if (!this.masterMusicGain || !this.ctx) return;
    const now = this.ctx.currentTime;
    this.masterMusicGain.gain.cancelScheduledValues(now);
    this.masterMusicGain.gain.setTargetAtTime(active ? 0.1 : 0.22, now, 0.35);
  }

  private stopRegionalMusic(): void {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
    if (this.padGain && this.ctx) {
      const now = this.ctx.currentTime;
      this.padGain.gain.cancelScheduledValues(now);
      this.padGain.gain.setTargetAtTime(0.0001, now, 0.18);
    }
    const oldOscs = this.padOscs;
    this.padOscs = [];
    window.setTimeout(() => {
      oldOscs.forEach((o) => {
        try {
          o.stop();
          o.disconnect();
        } catch {
          // ignore
        }
      });
    }, 450);
  }

  private startRegionalMusic(region: MusicRegion): void {
    const ctx = this.ensureContext();
    if (!ctx || !this.masterMusicGain) return;

    this.stopRegionalMusic();
    const cfg = REGION_MUSIC_CONFIGS[region];
    this.musicStep = 0;

    // 1. Lush warm ambient regional pad chord (silky low-pass)
    const padGain = ctx.createGain();
    padGain.gain.setValueAtTime(0.0001, ctx.currentTime);
    padGain.gain.linearRampToValueAtTime(0.11, ctx.currentTime + 1.6);

    const padFilter = ctx.createBiquadFilter();
    padFilter.type = "lowpass";
    padFilter.frequency.value = 460;
    padGain.connect(padFilter);
    padFilter.connect(this.masterMusicGain);
    this.padGain = padGain;

    cfg.padChord.forEach((semi) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.value = semitoneToFreq(cfg.rootFreq * 0.5, semi);
      osc.connect(padGain);
      osc.start();
      this.padOscs.push(osc);
    });

    // 2. Calm, spacious melodic notes with soft harp/chime envelope
    const playStep = () => {
      if (!this.musicEnabled || !this.ctx || !this.masterMusicGain) return;
      const now = this.ctx.currentTime;
      const idx = this.musicStep % cfg.pattern.length;
      const noteIdx = cfg.pattern[idx];
      const bassSemi = cfg.bassPattern[this.musicStep % cfg.bassPattern.length];
      this.musicStep++;

      if (noteIdx >= 0) {
        const semi = cfg.scaleSemitones[noteIdx % cfg.scaleSemitones.length];
        const freq = semitoneToFreq(cfg.rootFreq, semi);
        const osc = this.ctx.createOscillator();
        osc.type = cfg.wave;
        osc.frequency.setValueAtTime(freq, now);

        const filter = this.ctx.createBiquadFilter();
        filter.type = "lowpass";
        filter.frequency.setValueAtTime(1250, now);
        filter.frequency.exponentialRampToValueAtTime(340, now + 0.85);

        const g = this.ctx.createGain();
        g.gain.setValueAtTime(0.0001, now);
        g.gain.linearRampToValueAtTime(0.11, now + 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, now + 1.05);

        osc.connect(filter);
        filter.connect(g);
        g.connect(this.masterMusicGain);
        osc.start(now);
        osc.stop(now + 1.1);
      }

      if (bassSemi >= 0) {
        const bFreq = semitoneToFreq(cfg.rootFreq * 0.25, bassSemi);
        const bOsc = this.ctx.createOscillator();
        bOsc.type = "sine";
        bOsc.frequency.setValueAtTime(bFreq, now);

        const bGain = this.ctx.createGain();
        bGain.gain.setValueAtTime(0.0001, now);
        bGain.gain.linearRampToValueAtTime(0.13, now + 0.08);
        bGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);

        bOsc.connect(bGain);
        bGain.connect(this.masterMusicGain);
        bOsc.start(now);
        bOsc.stop(now + 1.2);
      }
    };

    playStep();
    this.musicTimer = window.setInterval(playStep, cfg.stepMs);
  }

  /** Calm, majestic orchestral chime + soft deep timpani pulse for 10 -> 1 */
  public playCountdownTick(secondsLeft: number): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const isFinalThree = secondsLeft <= 3;

    // Soft glass/bell harmonic tone (warm & calm, never piercing)
    const baseNote = isFinalThree ? 523.25 : 392.0; // C5 on 3-2-1, G4 on 10-4
    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(baseNote, now);

    const harmonic = ctx.createOscillator();
    harmonic.type = "sine";
    harmonic.frequency.setValueAtTime(baseNote * 2, now);

    const g = ctx.createGain();
    g.gain.setValueAtTime(0.0001, now);
    g.gain.linearRampToValueAtTime(isFinalThree ? 0.14 : 0.09, now + 0.025);
    g.gain.exponentialRampToValueAtTime(0.0001, now + 0.72);

    const hg = ctx.createGain();
    hg.gain.setValueAtTime(0.0001, now);
    hg.gain.linearRampToValueAtTime(isFinalThree ? 0.045 : 0.025, now + 0.02);
    hg.gain.exponentialRampToValueAtTime(0.0001, now + 0.45);

    osc.connect(g);
    harmonic.connect(hg);
    g.connect(ctx.destination);
    hg.connect(ctx.destination);
    osc.start(now);
    harmonic.start(now);
    osc.stop(now + 0.76);
    harmonic.stop(now + 0.5);

    // Gentle deep warm heartbeat timpani
    const sub = ctx.createOscillator();
    sub.type = "sine";
    sub.frequency.setValueAtTime(68, now);
    sub.frequency.exponentialRampToValueAtTime(42, now + 0.28);
    const sg = ctx.createGain();
    sg.gain.setValueAtTime(0.0001, now);
    sg.gain.linearRampToValueAtTime(isFinalThree ? 0.15 : 0.1, now + 0.02);
    sg.gain.exponentialRampToValueAtTime(0.0001, now + 0.42);
    sub.connect(sg);
    sg.connect(ctx.destination);
    sub.start(now);
    sub.stop(now + 0.45);
  }

  /** Warm majestic orchestral chord fanfare at 00:00:00 (2027 arrival!) */
  public playMidnightFanfare(): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const freqs = [261.63, 329.63, 392.0, 523.25, 659.25];
    freqs.forEach((f, idx) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(f, now + idx * 0.06);
      const g = ctx.createGain();
      g.gain.setValueAtTime(0.0001, now + idx * 0.06);
      g.gain.linearRampToValueAtTime(0.095, now + idx * 0.06 + 0.12);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 3.2);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now + idx * 0.06);
      osc.stop(now + 3.3);
    });
  }

  public playLaunch(pan = 0): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const src = ctx.createBufferSource();
    src.buffer = this.noiseBuffer;

    const filter = ctx.createBiquadFilter();
    filter.type = "bandpass";
    filter.frequency.setValueAtTime(520, now);
    filter.frequency.exponentialRampToValueAtTime(1850, now + 0.42);
    filter.Q.value = 3.2;

    const gain = ctx.createGain();
    gain.gain.setValueAtTime(0.001, now);
    gain.gain.exponentialRampToValueAtTime(0.032, now + 0.12);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.48);

    src.connect(filter);
    filter.connect(gain);
    this.connectWithPan(ctx, gain, pan);
    src.start(now);
    src.stop(now + 0.52);
  }

  public playExplosion(pan = 0, intensity = 1, hasCrackle = false): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx || !this.noiseBuffer) return;

    const now = ctx.currentTime;
    const vol = Math.min(1.1, Math.max(0.35, intensity));

    const osc = ctx.createOscillator();
    osc.type = "sine";
    osc.frequency.setValueAtTime(88 + Math.random() * 20, now);
    osc.frequency.exponentialRampToValueAtTime(28, now + 0.36);

    const subGain = ctx.createGain();
    subGain.gain.setValueAtTime(0.14 * vol, now);
    subGain.gain.exponentialRampToValueAtTime(0.0001, now + 0.46);

    osc.connect(subGain);
    this.connectWithPan(ctx, subGain, pan);
    osc.start(now);
    osc.stop(now + 0.5);

    const noise = ctx.createBufferSource();
    noise.buffer = this.noiseBuffer;

    const lp = ctx.createBiquadFilter();
    lp.type = "lowpass";
    lp.frequency.setValueAtTime(760 + Math.random() * 320, now);
    lp.frequency.exponentialRampToValueAtTime(130, now + 1.1);

    const boomGain = ctx.createGain();
    boomGain.gain.setValueAtTime(0.17 * vol, now);
    boomGain.gain.exponentialRampToValueAtTime(0.0001, now + 1.25);

    noise.connect(lp);
    lp.connect(boomGain);
    this.connectWithPan(ctx, boomGain, pan);
    noise.start(now);
    noise.stop(now + 1.3);

    if (hasCrackle) {
      const crackleCount = 3 + Math.floor(Math.random() * 4);
      for (let i = 0; i < crackleCount; i++) {
        const delay = 0.14 + Math.random() * 0.45;
        const cSrc = ctx.createBufferSource();
        cSrc.buffer = this.noiseBuffer;
        const hp = ctx.createBiquadFilter();
        hp.type = "highpass";
        hp.frequency.value = 3400 + Math.random() * 1800;
        const cGain = ctx.createGain();
        cGain.gain.setValueAtTime(0.035 * vol, now + delay);
        cGain.gain.exponentialRampToValueAtTime(0.0001, now + delay + 0.06);
        cSrc.connect(hp);
        hp.connect(cGain);
        this.connectWithPan(ctx, cGain, pan);
        cSrc.start(now + delay);
        cSrc.stop(now + delay + 0.07);
      }
    }
  }

  public playBellChime(baseFreq = 220): void {
    if (!this.sfxEnabled) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime;
    const partials = [
      { mult: 1.0, amp: 0.15, dur: 3.6 },
      { mult: 2.0, amp: 0.08, dur: 2.8 },
      { mult: 2.4, amp: 0.06, dur: 2.2 },
      { mult: 3.0, amp: 0.04, dur: 1.8 },
    ];

    partials.forEach((p) => {
      const osc = ctx.createOscillator();
      osc.type = "sine";
      osc.frequency.setValueAtTime(baseFreq * p.mult, now);
      const gain = ctx.createGain();
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.linearRampToValueAtTime(p.amp, now + 0.02);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + p.dur);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + p.dur + 0.06);
    });
  }
}

export const audioEngine = new CelebrationAudioEngine();
