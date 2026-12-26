import { loadArcadeProgress } from '../games/storage';

class ArcadeSoundEngine {
  private ctx: AudioContext | null = null;

  private getContext(): AudioContext | null {
    if (typeof window === 'undefined') return null;
    if (loadArcadeProgress().soundMuted) return null;
    if (!this.ctx) {
      const AudioCtx =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext?: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtx) return null;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
    return this.ctx;
  }

  private beep(freq: number, durationSec: number, type: OscillatorType = 'square', gainVal = 0.04) {
    const ctx = this.getContext();
    if (!ctx) return;
    try {
      const now = ctx.currentTime;
      const osc = ctx.createOscillator();
      const gain = ctx.createGain();
      osc.type = type;
      osc.frequency.setValueAtTime(freq, now);
      gain.gain.setValueAtTime(gainVal, now);
      gain.gain.exponentialRampToValueAtTime(0.0008, now + durationSec);
      osc.connect(gain);
      gain.connect(ctx.destination);
      osc.start(now);
      osc.stop(now + durationSec + 0.02);
    } catch {
      // Ignore Web Audio errors when restricted
    }
  }

  playClick() {
    this.beep(520, 0.045, 'square', 0.03);
  }

  playPickup() {
    this.beep(660, 0.06, 'triangle', 0.05);
    window.setTimeout(() => this.beep(880, 0.07, 'triangle', 0.045), 45);
  }

  playHit() {
    this.beep(190, 0.14, 'sawtooth', 0.055);
  }

  playSuccess() {
    this.beep(523.25, 0.08, 'triangle', 0.05);
    window.setTimeout(() => this.beep(659.25, 0.08, 'triangle', 0.05), 75);
    window.setTimeout(() => this.beep(783.99, 0.14, 'triangle', 0.05), 150);
  }

  playFail() {
    this.beep(260, 0.1, 'sawtooth', 0.05);
    window.setTimeout(() => this.beep(180, 0.18, 'sawtooth', 0.05), 95);
  }
}

export const arcadeAudio = new ArcadeSoundEngine();
