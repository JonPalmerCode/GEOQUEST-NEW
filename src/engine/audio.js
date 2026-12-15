// Tiny procedural ambience: wind, sea (louder near the coast), footsteps, gulls. No audio files.
export class Ambience {
  constructor() { this.ctx = null; this.on = true; }
  start() {
    if (this.ctx) { this.ctx.resume?.(); return; }
    const AC = window.AudioContext || window.webkitAudioContext; if (!AC) return;
    const ctx = (this.ctx = new AC());
    const buf = ctx.createBuffer(1, ctx.sampleRate * 3, ctx.sampleRate), d = buf.getChannelData(0); for (let i = 0; i < d.length; i++) d[i] = Math.random() * 2 - 1;
    this.noise = buf;
    const loop = (freq, q, type) => { const s = ctx.createBufferSource(); s.buffer = buf; s.loop = true; const f = ctx.createBiquadFilter(); f.type = type; f.frequency.value = freq; f.Q.value = q; const g = ctx.createGain(); g.gain.value = 0; s.connect(f); f.connect(g); g.connect(ctx.destination); s.start(); return { g, f }; };
    this.wind = loop(420, 0.6, 'bandpass'); this.sea = loop(260, 0.3, 'lowpass');
    this.master = 1; this.t = 0;
  }
  setCoast(nearness, dt) { // nearness 0..1
    if (!this.ctx) return; this.t += dt; const now = this.ctx.currentTime, m = this.on ? 1 : 0;
    this.wind.g.gain.setTargetAtTime(m * (0.05 + 0.025 * Math.sin(this.t * 0.4)), now, 0.4);
    this.sea.g.gain.setTargetAtTime(m * (0.02 + nearness * 0.16 * (0.7 + 0.3 * Math.sin(this.t * 0.7))), now, 0.4);
    if (this.on && Math.random() < dt * 0.06) this.gull();
  }
  step(sprint) {
    if (!this.ctx || !this.on) return; const c = this.ctx, s = c.createBufferSource(); s.buffer = this.noise;
    const f = c.createBiquadFilter(); f.type = 'bandpass'; f.frequency.value = 900 + Math.random() * 400; f.Q.value = 0.8; const g = c.createGain(); g.gain.setValueAtTime(sprint ? 0.1 : 0.06, c.currentTime); g.gain.exponentialRampToValueAtTime(0.001, c.currentTime + 0.09);
    s.connect(f); f.connect(g); g.connect(c.destination); s.start(c.currentTime, Math.random() * 2, 0.1);
  }
  gull() {
    const c = this.ctx, o = c.createOscillator(), g = c.createGain(); o.type = 'triangle'; const t = c.currentTime;
    o.frequency.setValueAtTime(1500, t); o.frequency.exponentialRampToValueAtTime(950, t + 0.35); g.gain.setValueAtTime(0, t); g.gain.linearRampToValueAtTime(0.025, t + 0.05); g.gain.exponentialRampToValueAtTime(0.001, t + 0.4);
    o.connect(g); g.connect(c.destination); o.start(t); o.stop(t + 0.45);
  }
  ping() { if (!this.ctx || !this.on) return; const c = this.ctx, t = c.currentTime; [660, 990].forEach((fr, i) => { const o = c.createOscillator(), g = c.createGain(); o.type = 'sine'; o.frequency.value = fr; g.gain.setValueAtTime(0.0001, t + i * 0.08); g.gain.exponentialRampToValueAtTime(0.06, t + i * 0.08 + 0.02); g.gain.exponentialRampToValueAtTime(0.0001, t + i * 0.08 + 0.5); o.connect(g); g.connect(c.destination); o.start(t + i * 0.08); o.stop(t + i * 0.08 + 0.55); }); }
  toggle() { this.on = !this.on; return this.on; }
  dispose() { this.ctx?.close?.(); this.ctx = null; }
}
