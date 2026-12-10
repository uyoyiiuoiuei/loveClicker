import { LOFI_PLAYLIST } from './constants';

export type SoundKey = 'click' | 'crit' | 'buyUpg' | 'buyGift' | 'bless' | 'rain' | 'fart' | 'quest';

const SOUND_FILES: Partial<Record<SoundKey, string>> = {
  click: 'resources/sounds/click.mp3',
  crit: 'resources/sounds/crit.mp3',
  buyUpg: 'resources/sounds/buy_upg.mp3',
  buyGift: 'resources/sounds/buy_gift.mp3',
  bless: 'resources/sounds/bless.mp3',
  rain: 'resources/sounds/rain.mp3',
  fart: 'resources/sounds/govno.mp3',
};

class SoundManager {
  private ctx: AudioContext | null = null;
  private audioCache: Partial<Record<SoundKey, HTMLAudioElement>> = {};
  private missingFiles = new Set<SoundKey>();
  private sfxEnabled = true;
  private musicEnabled = false;
  private bgAudio: HTMLAudioElement | null = null;
  private bgMissing = false;
  private currentTrack = 0;
  private synthLoopTimer: number | null = null;
  private chordIndex = 0;

  private getCtx(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const Ctx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      if (Ctx) this.ctx = new Ctx();
    }
    if (this.ctx && this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public setSfxEnabled(enabled: boolean) {
    this.sfxEnabled = enabled;
  }

  public isSfxEnabled() {
    return this.sfxEnabled;
  }

  public isMusicEnabled() {
    return this.musicEnabled;
  }

  public play(key: SoundKey, volume = 0.6) {
    if (!this.sfxEnabled) return;

    const src = SOUND_FILES[key];
    if (src && !this.missingFiles.has(key)) {
      try {
        let el = this.audioCache[key];
        if (!el) {
          el = new Audio(src);
          el.preload = 'auto';
          el.addEventListener('error', () => {
            this.missingFiles.add(key);
          });
          this.audioCache[key] = el;
        }
        el.currentTime = 0;
        el.volume = volume;
        const p = el.play();
        if (p) {
          p.catch(() => {
            this.missingFiles.add(key);
            this.playSynth(key, volume);
          });
        }
        return;
      } catch {
        this.missingFiles.add(key);
      }
    }

    this.playSynth(key, volume);
  }

  public toggleMusic(): boolean {
    if (this.musicEnabled) {
      this.stopMusic();
      return false;
    } else {
      this.startMusic();
      return true;
    }
  }

  public startMusic() {
    if (this.musicEnabled) return;
    this.musicEnabled = true;

    if (!this.bgMissing) {
      if (!this.bgAudio) {
        this.bgAudio = new Audio();
        this.bgAudio.volume = 0.08;
        this.bgAudio.addEventListener('ended', () => {
          if (!this.musicEnabled) return;
          this.currentTrack = (this.currentTrack + 1) % LOFI_PLAYLIST.length;
          this.playCurrentTrack();
        });
        this.bgAudio.addEventListener('error', () => {
          this.bgMissing = true;
          if (this.musicEnabled) this.startSynthLofi();
        });
      }
      this.playCurrentTrack();
    } else {
      this.startSynthLofi();
    }
  }

  private playCurrentTrack() {
    if (!this.bgAudio || !this.musicEnabled) return;
    this.bgAudio.src = LOFI_PLAYLIST[this.currentTrack];
    this.bgAudio.volume = 0.08;
    this.bgAudio.play().catch(() => {
      this.bgMissing = true;
      if (this.musicEnabled) this.startSynthLofi();
    });
  }

  public stopMusic() {
    this.musicEnabled = false;
    if (this.bgAudio) {
      this.bgAudio.pause();
    }
    if (this.synthLoopTimer !== null) {
      window.clearInterval(this.synthLoopTimer);
      this.synthLoopTimer = null;
    }
  }

  private startSynthLofi() {
    if (this.synthLoopTimer !== null) return;
    // Мягкая мечтательная прогрессия lo-fi (Fmaj7 - Em7 - Dm9 - Cmaj7)
    const chords = [
      [174.61, 220.0, 261.63, 329.63],
      [164.81, 196.0, 246.94, 293.66],
      [146.83, 174.61, 220.0, 329.63],
      [130.81, 196.0, 246.94, 329.63],
    ];
    const playChord = () => {
      if (!this.musicEnabled) return;
      const ctx = this.getCtx();
      if (!ctx) return;
      const now = ctx.currentTime;
      const notes = chords[this.chordIndex % chords.length];
      this.chordIndex++;

      const filter = ctx.createBiquadFilter();
      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(680, now);
      filter.connect(ctx.destination);

      notes.forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const gain = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.04);
        gain.gain.setValueAtTime(0.0001, now + i * 0.04);
        gain.gain.exponentialRampToValueAtTime(0.016, now + i * 0.04 + 0.35);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + 3.1);
        osc.connect(gain);
        gain.connect(filter);
        osc.start(now + i * 0.04);
        osc.stop(now + 3.2);
      });
    };

    playChord();
    this.synthLoopTimer = window.setInterval(playChord, 3200);
  }

  private playSynth(key: SoundKey, volume: number) {
    const ctx = this.getCtx();
    if (!ctx) return;
    const now = ctx.currentTime;
    const v = Math.min(1, Math.max(0.05, volume)) * 0.25;

    if (key === 'click') {
      const osc = ctx.createOscillator();
      const g = ctx.createGain();
      osc.type = 'sine';
      const pitch = 440 + Math.random() * 65;
      osc.frequency.setValueAtTime(pitch, now);
      osc.frequency.exponentialRampToValueAtTime(pitch * 1.45, now + 0.055);
      g.gain.setValueAtTime(v * 0.7, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.075);
      osc.connect(g);
      g.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.08);
      return;
    }

    if (key === 'crit') {
      [660, 880, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.025);
        g.gain.setValueAtTime(v * 0.9, now + i * 0.025);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.025 + 0.2);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.025);
        osc.stop(now + i * 0.025 + 0.22);
      });
      return;
    }

    if (key === 'buyUpg') {
      [523.25, 659.25, 783.99].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.045);
        g.gain.setValueAtTime(v * 0.75, now + i * 0.045);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.045 + 0.16);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.045);
        osc.stop(now + i * 0.045 + 0.18);
      });
      return;
    }

    if (key === 'quest') {
      [587.33, 739.99, 880, 1174.66].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.055);
        g.gain.setValueAtTime(v * 0.8, now + i * 0.055);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.055 + 0.24);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.055);
        osc.stop(now + i * 0.055 + 0.26);
      });
      return;
    }

    if (key === 'buyGift') {
      [523.25, 659.25, 783.99, 1046.5, 1318.5].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'triangle';
        osc.frequency.setValueAtTime(freq, now + i * 0.065);
        g.gain.setValueAtTime(v * 0.9, now + i * 0.065);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.065 + 0.35);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.065);
        osc.stop(now + i * 0.065 + 0.38);
      });
      return;
    }

    if (key === 'bless') {
      [440, 554.37, 659.25, 880, 1108.73].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.08);
        g.gain.setValueAtTime(v * 0.65, now + i * 0.08);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.45);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.08);
        osc.stop(now + i * 0.08 + 0.48);
      });
      return;
    }

    if (key === 'rain') {
      [784, 988, 1175, 880, 1046].forEach((freq, i) => {
        const osc = ctx.createOscillator();
        const g = ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(freq, now + i * 0.07);
        g.gain.setValueAtTime(v * 0.55, now + i * 0.07);
        g.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.07 + 0.22);
        osc.connect(g);
        g.connect(ctx.destination);
        osc.start(now + i * 0.07);
        osc.stop(now + i * 0.07 + 0.24);
      });
      return;
    }

    if (key === 'fart') {
      // Комичный синтетический «пук» на случай отсутствия govno.mp3
      const osc = ctx.createOscillator();
      const lfo = ctx.createOscillator();
      const lfoGain = ctx.createGain();
      const filter = ctx.createBiquadFilter();
      const g = ctx.createGain();

      osc.type = 'sawtooth';
      osc.frequency.setValueAtTime(118, now);
      osc.frequency.exponentialRampToValueAtTime(52, now + 0.36);

      lfo.frequency.setValueAtTime(28, now);
      lfoGain.gain.setValueAtTime(22, now);
      lfo.connect(lfoGain);
      lfoGain.connect(osc.frequency);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(340, now);

      g.gain.setValueAtTime(v * 1.1, now);
      g.gain.exponentialRampToValueAtTime(0.0001, now + 0.38);

      osc.connect(filter);
      filter.connect(g);
      g.connect(ctx.destination);

      lfo.start(now);
      osc.start(now);
      lfo.stop(now + 0.39);
      osc.stop(now + 0.39);
    }
  }
}

export const soundManager = new SoundManager();
