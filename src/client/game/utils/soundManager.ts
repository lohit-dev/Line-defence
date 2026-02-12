// Simple synth-based sound manager
class SoundManager {
  private ctx: AudioContext | null = null;
  private masterGain: GainNode | null = null;

  constructor() {
    this.init();
  }

  init() {
    if (typeof window !== 'undefined' && !this.ctx) {
      try {
        const AudioContextClass = window.AudioContext || (window as any).webkitAudioContext;
        this.ctx = new AudioContextClass();
        this.masterGain = this.ctx.createGain();
        this.masterGain.gain.value = 0.3; // Master volume
        this.masterGain.connect(this.ctx.destination);
      } catch (e) {
        console.error('AudioContext not supported', e);
      }
    }
  }

  playTone(freq: number, type: OscillatorType, duration: number, vol = 1) {
    if (!this.ctx || !this.masterGain) return;

    // Resume context if suspended (browser policy)
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }

    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();

    osc.type = type;
    osc.frequency.setValueAtTime(freq, this.ctx.currentTime);

    gain.gain.setValueAtTime(vol, this.ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.01, this.ctx.currentTime + duration);

    osc.connect(gain);
    gain.connect(this.masterGain);

    osc.start();
    osc.stop(this.ctx.currentTime + duration);
  }

  vibrate(pattern: number | number[]) {
    if (typeof navigator !== 'undefined' && navigator.vibrate) {
      navigator.vibrate(pattern);
    }
  }

  // FX Presets
  playShoot() {
    this.playTone(800, 'square', 0.1, 0.5);
    setTimeout(() => this.playTone(600, 'square', 0.1, 0.3), 50);
    this.vibrate(10);
  }

  playHit() {
    this.playTone(200, 'sawtooth', 0.1, 0.8);
    this.vibrate(200);
  }

  playExplosion() {
    // Noise is hard with basic osc, fake it with low saw
    this.playTone(100, 'sawtooth', 0.3, 1);
    this.playTone(50, 'square', 0.4, 0.8);
    this.vibrate(500);
  }

  playPowerUp() {
    this.playTone(400, 'sine', 0.1, 0.5);
    setTimeout(() => this.playTone(600, 'sine', 0.1, 0.5), 100);
    setTimeout(() => this.playTone(1000, 'sine', 0.2, 0.5), 200);
    this.vibrate([50, 50, 50]);
  }

  playStart() {
    this.playTone(300, 'triangle', 0.1);
    setTimeout(() => this.playTone(400, 'triangle', 0.1), 100);
    setTimeout(() => this.playTone(600, 'triangle', 0.4), 200);
    this.vibrate(200);
  }

  playVictory() {
    this.playTone(400, 'triangle', 0.1);
    setTimeout(() => this.playTone(600, 'triangle', 0.1), 200);
    setTimeout(() => this.playTone(800, 'triangle', 0.4), 400);
    this.vibrate([100, 50, 100, 50, 400]);
  }
}

export const soundManager = new SoundManager();
