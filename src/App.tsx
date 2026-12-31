import { useState } from 'react';
import { Shield, Terminal, Globe, Cpu, RotateCcw } from 'lucide-react';
import { useGhostStore, type VisionMode } from './store/useGhostStore';
import { BiometricBoot } from './components/hud/BiometricBoot';
import { GhostLogo } from './components/hud/GhostLogo';
import { WindowFrame } from './components/hud/WindowFrame';
import { WarRoomGlobe } from './components/three/WarRoomGlobe';
import { TmuxTerminal } from './components/terminal/TmuxTerminal';
import { OsintWorkbench } from './components/apps/OsintWorkbench';
import { TelemetryDeck } from './components/hud/TelemetryDeck';
import { RadarSweep } from './components/hud/RadarSweep';

const MODES: VisionMode[] = ['cyan', 'red', 'amber', 'monochrome'];

export default function App() {
  const {
    booted, setBooted, visionMode, setVisionMode, lockdown, setLockdown,
    shieldActive, setShieldActive, windows, toggleWindow, xp, capturedFlags, toasts,
  } = useGhostStore();
  const [osintOpen, setOsintOpen] = useState(true);

  if (!booted) return <BiometricBoot onComplete={() => setBooted(true)} />;

  return (
    <div className={`relative w-screen h-screen overflow-hidden ${lockdown ? 'red-alert-lockdown' : ''}`} data-vision={visionMode}>
      <header className="fixed top-0 left-0 right-0 h-11 z-30 ghost-panel px-3 flex items-center justify-between text-xs">
        <div className="flex items-center gap-3">
          <GhostLogo />
          <span className="font-hud text-[10px] text-[var(--accent-secondary)]">WAR-ROOM v5</span>
        </div>
        <div className="flex items-center gap-2 font-mono text-[11px]">
          <span>XP {xp}</span>
          <span>FLAGS {capturedFlags.length}/5</span>
          <select
            value={visionMode}
            onChange={(e) => setVisionMode(e.target.value as VisionMode)}
            className="bg-black/70 border border-[var(--border-glow)] px-1.5 py-0.5 text-[10px] font-hud uppercase"
          >
            {MODES.map((m) => <option key={m} value={m}>{m}</option>)}
          </select>
          <button onClick={() => setShieldActive(!shieldActive)} className="px-2 py-0.5 border border-[var(--border-glow)] font-hud text-[10px] flex items-center gap-1">
            <Shield size={11} /> {shieldActive ? 'SHIELD ON' : 'SHIELD OFF'}
          </button>
        </div>
      </header>

      <aside className="fixed top-14 right-3 z-20 w-44 space-y-3 hidden lg:block">
        <TelemetryDeck />
        <div className="flex justify-center"><RadarSweep /></div>
      </aside>

      <WindowFrame win={windows.terminal}><TmuxTerminal /></WindowFrame>
      <WindowFrame win={windows.globe}><WarRoomGlobe /></WindowFrame>

      {osintOpen && (
        <div className="fixed bottom-14 right-52 z-30 w-[440px] max-w-[92vw] h-72 ghost-panel corner-brackets flex flex-col overflow-hidden">
          <div className="h-8 px-3 border-b border-[var(--border-glow)] flex items-center justify-between bg-black/65">
            <span className="font-hud text-[10px] text-[var(--accent-primary)]">OSINT &amp; CRYPTO WORKBENCH</span>
            <button onClick={() => setOsintOpen(false)} className="text-[10px] font-hud">HIDE</button>
          </div>
          <div className="flex-1 overflow-hidden"><OsintWorkbench /></div>
        </div>
      )}

      {lockdown && (
        <div className="fixed inset-0 z-50 bg-red-950/85 flex flex-col items-center justify-center gap-4 font-hud">
          <div className="text-2xl tracking-[0.3em] text-red-300">RED-ALERT LOCKDOWN</div>
          <button onClick={() => setLockdown(false)} className="px-4 py-2 border border-red-300 text-red-200 flex items-center gap-2 text-xs">
            <RotateCcw size={14} /> REBOOT SYSTEM
          </button>
        </div>
      )}

      <div className="dock-bar fixed bottom-2 left-1/2 -translate-x-1/2 z-30 ghost-panel px-4 py-1.5 rounded-full flex items-center gap-4 text-xs">
        <button onClick={() => toggleWindow('terminal')} className="flex items-center gap-1"><Terminal size={13} /> Shell</button>
        <button onClick={() => toggleWindow('globe')} className="flex items-center gap-1"><Globe size={13} /> Globe</button>
        <button onClick={() => setOsintOpen((v) => !v)} className="flex items-center gap-1 text-[var(--accent-primary)]"><Cpu size={13} /> OSINT</button>
      </div>

      <div className="fixed top-14 right-3 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="ghost-panel corner-brackets px-3 py-2 w-60 text-xs">
            <div className="font-hud text-[10px] text-[var(--accent-primary)]">{t.title}</div>
            <div className="opacity-85">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
