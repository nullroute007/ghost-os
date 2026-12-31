import { useGhostStore } from '../store/useGhostStore';

class V6Synth {
  private ctx: AudioContext | null = null;
  private ensure() {
    if (typeof window === 'undefined') return null;
    const { muted } = useGhostStore.getState();
    if (muted) return null;
    if (!this.ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new C();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  public tone(freq: number, dur = 0.08, type: OscillatorType = 'triangle', pan = 0) {
    const ctx = this.ensure();
    if (!ctx) return;
    const { sfxVol } = useGhostStore.getState();
    const osc = ctx.createOscillator();
    const gain = ctx.createGain();
    osc.type = type;
    osc.frequency.value = freq;
    gain.gain.setValueAtTime(0.12 * sfxVol, ctx.currentTime);
    gain.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + dur);
    if (typeof ctx.createStereoPanner === 'function') {
      const p = ctx.createStereoPanner();
      p.pan.value = Math.max(-1, Math.min(1, pan));
      osc.connect(gain);
      gain.connect(p);
      p.connect(ctx.destination);
    } else {
      osc.connect(gain);
      gain.connect(ctx.destination);
    }
    osc.start();
    osc.stop(ctx.currentTime + dur);
  }
  public speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const { muted, voiceVol } = useGhostStore.getState();
    if (muted) return;
    const u = new SpeechSynthesisUtterance(text);
    u.pitch = 0.85;
    u.volume = Math.min(1, voiceVol);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
}

export const v6Synth = new V6Synth();
