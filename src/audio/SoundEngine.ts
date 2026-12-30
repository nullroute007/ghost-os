class ProceduralSoundEngine {
  private ctx: AudioContext | null = null;
  private sfxVolume = 0.45;
  private voiceVolume = 0.8;
  private ambientVolume = 0.2;
  private muted = false;
  private sonarInterval: number | null = null;

  public init() {
    if (!this.ctx) {
      const AudioCtx = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new AudioCtx();
    }
    if (this.ctx.state === 'suspended') {
      this.ctx.resume();
    }
  }

  public setVolumes(sfx: number, voice: number, ambient: number, muted: boolean) {
    this.sfxVolume = sfx;
    this.voiceVolume = voice;
    this.ambientVolume = ambient;
    this.muted = muted;
  }

  private getGain(multiplier = 1): number {
    if (this.muted || !this.ctx) return 0;
    return Math.max(0.0001, this.sfxVolume * multiplier);
  }

  public playKeystroke(key = 'a') {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    const variance = (key.charCodeAt(0) % 14) * 18;
    osc.type = 'triangle';
    osc.frequency.setValueAtTime(120 + variance, now);
    osc.frequency.exponentialRampToValueAtTime(40, now + 0.035);
    gain.gain.setValueAtTime(this.getGain(0.18), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.04);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.045);
  }

  public playEnterThud() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(110, now);
    osc.frequency.exponentialRampToValueAtTime(32, now + 0.14);
    gain.gain.setValueAtTime(this.getGain(0.45), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.16);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.18);
  }

  public playHoverTick() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(1800, now);
    gain.gain.setValueAtTime(this.getGain(0.04), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.02);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.022);
  }

  public playAccessGranted() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [523.25, 659.25, 783.99, 1046.5].forEach((freq, i) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(freq, now + i * 0.08);
      gain.gain.setValueAtTime(this.getGain(0.22), now + i * 0.08);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + i * 0.08 + 0.28);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + i * 0.08);
      osc.stop(now + i * 0.08 + 0.3);
    });
  }

  public playAccessDenied() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(140, now);
    osc.frequency.linearRampToValueAtTime(92, now + 0.25);
    gain.gain.setValueAtTime(this.getGain(0.28), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.28);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.3);
  }

  public playMorse(pattern = '... --- ...') {
    this.init();
    if (!this.ctx || this.muted) return;
    let offset = 0;
    pattern.split('').forEach((ch) => {
      if (!this.ctx) return;
      const dur = ch === '-' ? 0.22 : ch === '.' ? 0.07 : 0;
      if (dur > 0) {
        const now = this.ctx.currentTime + offset;
        const osc = this.ctx.createOscillator();
        const gain = this.ctx.createGain();
        osc.type = 'sine';
        osc.frequency.setValueAtTime(740, now);
        gain.gain.setValueAtTime(this.getGain(0.14), now);
        gain.gain.exponentialRampToValueAtTime(0.0001, now + dur);
        osc.connect(gain);
        gain.connect(this.ctx.destination);
        osc.start(now);
        osc.stop(now + dur + 0.01);
      }
      offset += dur + 0.08;
    });
  }

  public playGeigerClick() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'square';
    osc.frequency.setValueAtTime(2400 + Math.random() * 1400, now);
    gain.gain.setValueAtTime(this.getGain(0.07), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 0.012);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 0.015);
  }

  public playHeartbeat() {
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    [0, 0.16].forEach((d, idx) => {
      if (!this.ctx) return;
      const osc = this.ctx.createOscillator();
      const gain = this.ctx.createGain();
      osc.type = 'sine';
      osc.frequency.setValueAtTime(idx === 0 ? 64 : 52, now + d);
      gain.gain.setValueAtTime(this.getGain(0.28), now + d);
      gain.gain.exponentialRampToValueAtTime(0.0001, now + d + 0.12);
      osc.connect(gain);
      gain.connect(this.ctx.destination);
      osc.start(now + d);
      osc.stop(now + d + 0.14);
    });
  }

  public playKlaxon() {
    this.init();
    if (!this.ctx || this.muted) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sawtooth';
    osc.frequency.setValueAtTime(220, now);
    osc.frequency.linearRampToValueAtTime(680, now + 0.55);
    osc.frequency.linearRampToValueAtTime(220, now + 1.1);
    gain.gain.setValueAtTime(this.getGain(0.22), now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.15);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.2);
  }

  public playSonarPing() {
    if (!this.ctx || this.muted || this.ambientVolume <= 0) return;
    const now = this.ctx.currentTime;
    const osc = this.ctx.createOscillator();
    const gain = this.ctx.createGain();
    osc.type = 'sine';
    osc.frequency.setValueAtTime(980, now);
    gain.gain.setValueAtTime(this.ambientVolume * 0.08, now);
    gain.gain.exponentialRampToValueAtTime(0.0001, now + 1.2);
    osc.connect(gain);
    gain.connect(this.ctx.destination);
    osc.start(now);
    osc.stop(now + 1.25);
  }

  public startAmbientLoop() {
    if (this.sonarInterval) return;
    this.sonarInterval = window.setInterval(() => this.playSonarPing(), 6500);
  }

  public stopAmbientLoop() {
    if (this.sonarInterval) {
      clearInterval(this.sonarInterval);
      this.sonarInterval = null;
    }
  }

  public speak(text: string) {
    if (this.muted || this.voiceVolume <= 0 || !('speechSynthesis' in window)) return;
    window.speechSynthesis.cancel();
    const utter = new SpeechSynthesisUtterance(text);
    utter.rate = 1.08;
    utter.pitch = 0.85;
    utter.volume = this.voiceVolume;
    window.speechSynthesis.speak(utter);
  }
}

export const soundEngine = new ProceduralSoundEngine();
