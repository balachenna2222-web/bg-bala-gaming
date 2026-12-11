type SoundEffect =
  | 'click'
  | 'move'
  | 'flip'
  | 'match'
  | 'score'
  | 'six'
  | 'bat'
  | 'boost'
  | 'crash'
  | 'win'
  | 'gameover';

class SoundEngine {
  private ctx: AudioContext | null = null;
  private sfxEnabled = true;
  private musicEnabled = false;
  private volume = 0.6;
  private musicTimer: number | null = null;
  private musicStep = 0;

  private ensureContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext }).webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    return this.ctx;
  }

  public configure(opts: { sfxEnabled: boolean; musicEnabled: boolean; volume: number }) {
    const prevMusic = this.musicEnabled;
    this.sfxEnabled = opts.sfxEnabled;
    this.musicEnabled = opts.musicEnabled;
    this.volume = Math.max(0, Math.min(1, opts.volume));

    if (this.musicEnabled && !prevMusic) {
      this.startMusicLoop();
    } else if (!this.musicEnabled && prevMusic) {
      this.stopMusicLoop();
    }
  }

  public unlockAndSyncMusic() {
    this.ensureContext();
    if (this.musicEnabled && this.musicTimer === null) {
      this.startMusicLoop();
    }
  }

  private playTone(
    freq: number,
    duration: number,
    type: OscillatorType = 'sine',
    gainScale = 0.16,
    slideTo?: number,
    delay = 0
  ) {
    if (!this.sfxEnabled || this.volume <= 0.01) return;
    const ctx = this.ensureContext();
    if (!ctx) return;

    const now = ctx.currentTime + delay;
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.setValueAtTime(freq, now);
    if (slideTo) {
      osc.frequency.exponentialRampToValueAtTime(Math.max(20, slideTo), now + duration);
    }

    const peak = Math.max(0.001, this.volume * gainScale);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  public play(effect: SoundEffect) {
    switch (effect) {
      case 'click':
        this.playTone(540, 0.055, 'triangle', 0.12, 420);
        break;
      case 'move':
        this.playTone(360, 0.06, 'sine', 0.1, 440);
        break;
      case 'flip':
        this.playTone(460, 0.08, 'triangle', 0.12, 680);
        break;
      case 'match':
        this.playTone(523.25, 0.12, 'triangle', 0.16);
        this.playTone(659.25, 0.14, 'triangle', 0.16, undefined, 0.07);
        break;
      case 'score':
        this.playTone(587.33, 0.09, 'sine', 0.15);
        this.playTone(880, 0.14, 'sine', 0.16, undefined, 0.06);
        break;
      case 'bat':
        this.playTone(220, 0.07, 'square', 0.16, 110);
        this.playTone(440, 0.08, 'triangle', 0.14, 620, 0.02);
        break;
      case 'six':
        this.playTone(523.25, 0.11, 'triangle', 0.18);
        this.playTone(659.25, 0.11, 'triangle', 0.18, undefined, 0.08);
        this.playTone(783.99, 0.14, 'triangle', 0.18, undefined, 0.16);
        this.playTone(1046.5, 0.24, 'sine', 0.2, undefined, 0.24);
        break;
      case 'boost':
        this.playTone(260, 0.22, 'sawtooth', 0.1, 780);
        break;
      case 'crash':
        this.playTone(150, 0.28, 'sawtooth', 0.22, 45);
        this.playTone(95, 0.32, 'square', 0.14, 38, 0.03);
        break;
      case 'win':
        this.playTone(523.25, 0.12, 'triangle', 0.18);
        this.playTone(659.25, 0.12, 'triangle', 0.18, undefined, 0.09);
        this.playTone(783.99, 0.14, 'triangle', 0.18, undefined, 0.18);
        this.playTone(1046.5, 0.28, 'triangle', 0.2, undefined, 0.27);
        break;
      case 'gameover':
        this.playTone(392, 0.16, 'triangle', 0.16, 330);
        this.playTone(311.13, 0.18, 'triangle', 0.16, 261.63, 0.14);
        this.playTone(220, 0.32, 'sine', 0.18, 165, 0.28);
        break;
    }
  }

  private startMusicLoop() {
    if (this.musicTimer !== null || typeof window === 'undefined') return;
    // Ambient futuristic synthwave arpeggio (D minor / F major / C major / A minor)
    const progression = [
      [146.83, 220.0, 293.66, 349.23],
      [174.61, 261.63, 349.23, 440.0],
      [130.81, 196.0, 261.63, 329.63],
      [110.0, 164.81, 220.0, 261.63],
    ];

    const playStep = () => {
      if (!this.musicEnabled) return;
      const ctx = this.ctx;
      if (!ctx || ctx.state !== 'running' || this.volume <= 0.01) return;

      const chordIndex = Math.floor(this.musicStep / 4) % progression.length;
      const noteIndex = this.musicStep % 4;
      const freq = progression[chordIndex][noteIndex];
      this.musicStep++;

      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const filter = ctx.createBiquadFilter();
      const gain = ctx.createGain();

      osc.type = 'triangle';
      osc.frequency.setValueAtTime(freq, now);

      filter.type = 'lowpass';
      filter.frequency.setValueAtTime(720, now);

      const level = Math.max(0.001, this.volume * 0.045);
      gain.gain.setValueAtTime(0.0001, now);
      gain.gain.exponentialRampToValueAtTime(level, now + 0.06);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.52);

      osc.connect(filter);
      filter.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + 0.55);
    };

    this.musicTimer = window.setInterval(playStep, 520);
  }

  private stopMusicLoop() {
    if (this.musicTimer !== null) {
      window.clearInterval(this.musicTimer);
      this.musicTimer = null;
    }
  }
}

export const soundEngine = new SoundEngine();
