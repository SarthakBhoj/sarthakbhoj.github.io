/**
 * Lightweight zero-asset Web Audio cues for the Engineering World.
 * Starts strictly after explicit user interaction and respects mute toggle.
 */
class WorldAudioEngine {
  private ctx: AudioContext | null = null;
  private ambienceGain: GainNode | null = null;
  private muted = false;

  unlock() {
    if (typeof window === 'undefined') return;
    if (!this.ctx) {
      const AudioCtor =
        window.AudioContext ||
        (window as unknown as { webkitAudioContext: typeof AudioContext })
          .webkitAudioContext;
      if (!AudioCtor) return;
      this.ctx = new AudioCtor();

      // Ultra-soft architectural room tone (low filtered hum)
      const osc = this.ctx.createOscillator();
      const filter = this.ctx.createBiquadFilter();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.value = 54;
      filter.type = 'lowpass';
      filter.frequency.value = 110;
      gain.gain.value = this.muted ? 0 : 0.014;
      osc.connect(filter);
      filter.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start();
      this.ambienceGain = gain;
    }

    if (this.ctx.state === 'suspended') {
      void this.ctx.resume();
    }
  }

  setMuted(muted: boolean) {
    this.muted = muted;
    if (this.ambienceGain && this.ctx) {
      this.ambienceGain.gain.setTargetAtTime(
        muted ? 0 : 0.014,
        this.ctx.currentTime,
        0.15
      );
    }
  }

  playTone(freq: number, duration = 0.14, peak = 0.04) {
    if (this.muted || !this.ctx || this.ctx.state !== 'running') return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);
    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(peak, now + 0.015);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDiscover() {
    if (this.muted || !this.ctx || typeof window === 'undefined') return;
    this.playTone(440, 0.22, 0.035);
    window.setTimeout(() => this.playTone(660, 0.28, 0.035), 95);
  }

  playInteract() {
    this.playTone(520, 0.09, 0.03);
  }

  playTravel() {
    if (this.muted || !this.ctx || typeof window === 'undefined') return;
    this.playTone(220, 0.28, 0.03);
    window.setTimeout(() => this.playTone(330, 0.24, 0.025), 110);
  }
}

export const worldAudio = new WorldAudioEngine();
