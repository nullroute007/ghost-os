import { useDesktopStore } from '../store/useDesktopStore';

class DesktopAudioEngine {
  private ctx: AudioContext | null = null;
  private ensure() {
    if (typeof window === 'undefined') return null;
    const { muted } = useDesktopStore.getState();
    if (muted) return null;
    if (!this.ctx) {
      const C = window.AudioContext || (window as unknown as { webkitAudioContext: typeof AudioContext }).webkitAudioContext;
      this.ctx = new C();
    }
    if (this.ctx.state === 'suspended') void this.ctx.resume();
    return this.ctx;
  }
  playClick() {
    const ctx = this.ensure();
    if (!ctx) return;
    const { volume } = useDesktopStore.getState();
    const o = ctx.createOscillator();
    const g = ctx.createGain();
    o.type = 'triangle'; o.frequency.value = 780;
    g.gain.setValueAtTime(0.08 * volume, ctx.currentTime);
    g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.05);
    o.connect(g); g.connect(ctx.destination);
    o.start(); o.stop(ctx.currentTime + 0.05);
  }
  playChime() {
    this.playClick();
    setTimeout(() => {
      const ctx = this.ensure();
      if (!ctx) return;
      const o = ctx.createOscillator();
      const g = ctx.createGain();
      o.type = 'sine'; o.frequency.value = 1046;
      g.gain.setValueAtTime(0.09, ctx.currentTime);
      g.gain.exponentialRampToValueAtTime(0.001, ctx.currentTime + 0.16);
      o.connect(g); g.connect(ctx.destination);
      o.start(); o.stop(ctx.currentTime + 0.16);
    }, 70);
  }
  speak(text: string) {
    if (typeof window === 'undefined' || !('speechSynthesis' in window)) return;
    const { muted, volume } = useDesktopStore.getState();
    if (muted) return;
    const u = new SpeechSynthesisUtterance(text);
    u.volume = Math.min(1, volume);
    window.speechSynthesis.cancel();
    window.speechSynthesis.speak(u);
  }
  listenOnce(onResult: (transcript: string) => void) {
    if (typeof window === 'undefined') return;
    const w = window as unknown as { SpeechRecognition?: new () => { start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void } };
    const SR = w.SpeechRecognition || (window as unknown as { webkitSpeechRecognition?: new () => { start: () => void; onresult: (e: { results: ArrayLike<ArrayLike<{ transcript: string }>> }) => void } }).webkitSpeechRecognition;
    if (!SR) return;
    const rec = new SR();
    rec.onresult = (e) => onResult(e.results[0]?.[0]?.transcript || '');
    rec.start();
  }
}

export const desktopAudio = new DesktopAudioEngine();
