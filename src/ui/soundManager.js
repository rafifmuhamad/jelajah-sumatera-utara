export class SoundManager {
  constructor() {
    this.ctx = null;
    this.enabled = true;
    this.intervalId = null;
    this.step = 0;
    this.scale = [261.63, 293.66, 329.63, 392.0, 440.0, 523.25];
  }

  init() {
    if (this.ctx) return;
    const AudioCtx = window.AudioContext || window.webkitAudioContext;
    if (!AudioCtx) return;
    this.ctx = new AudioCtx();
    this.startAmbientLoop();
    document.addEventListener('visibilitychange', this.handleVisibility = () => {
      if (!this.ctx) return;
      if (document.hidden) this.ctx.suspend().catch(() => {});
      else if (this.enabled) this.ctx.resume().catch(() => {});
    });
  }

  toggle() {
    this.enabled = !this.enabled;
    if (this.ctx) {
      const action = this.enabled ? 'resume' : 'suspend';
      this.ctx[action]().catch(() => {});
    }
    return this.enabled;
  }

  startAmbientLoop() {
    if (this.intervalId) clearInterval(this.intervalId);
    this.intervalId = setInterval(() => {
      if (!this.enabled || !this.ctx || this.ctx.state !== 'running') return;
      const freq = this.scale[this.step % this.scale.length];
      this.step += (this.step % 3 === 0 ? 2 : 1);
      this.playPluck(freq, 0.045, 0.65);
    }, 680);
  }

  playPluck(freq, volume = 0.06, duration = 0.5) {
    if (!this.ctx || !this.enabled) return;
    if (this.ctx.state === 'suspended') {
      this.ctx.resume().catch(() => {});
    }
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(freq, now);

    gain.gain.setValueAtTime(0.0001, now);
    gain.gain.exponentialRampToValueAtTime(volume, now + 0.03);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + duration);

    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + duration + 0.02);
  }

  playDiscoverChime() {
    if (!this.ctx || !this.enabled) return;
    this.playPluck(523.25, 0.08, 0.45);
    setTimeout(() => this.playPluck(659.25, 0.08, 0.55), 120);
    setTimeout(() => this.playPluck(783.99, 0.09, 0.7), 240);
  }
}
