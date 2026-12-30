import React, { useEffect, useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';

const BOOT_LOGS = [
  '[OK] Initializing GHOST-OS v4.0 Tactical Kernel...',
  '[OK] Mounting encrypted VFS /root/classified...',
  '[OK] Calibrating WebGL 3D Hologram Engine (60fps lock)...',
  '[OK] Synthesizing Procedural Web Audio Engine (0 external MP3)...',
  '[OK] Establishing SAT-9 Orbital Telemetry Link...',
  '[OK] READY. Press any key or click to initialize neural interface.',
];

export const BootSequence: React.FC<{ onDone: () => void }> = ({ onDone }) => {
  const [step, setStep] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => {
      setStep((s) => (s < BOOT_LOGS.length ? s + 1 : s));
    }, 320);
    return () => clearInterval(id);
  }, []);

  const enterOs = () => {
    soundEngine.init();
    soundEngine.playAccessGranted();
    soundEngine.startAmbientLoop();
    soundEngine.speak('Ghost O S version four online. Welcome back, Operator.');
    onDone();
  };

  return (
    <div
      onClick={enterOs}
      className="fixed inset-0 z-50 bg-[#03060a] flex flex-col items-center justify-center p-6 cursor-pointer"
    >
      <div className="max-w-xl w-full space-y-4">
        <pre className="text-[var(--accent-primary)] font-mono text-xs sm:text-sm leading-none">
{`   ______ __  ______  _____ ______   ____  _____
  / ____// / / / __ \\/ ___//_  __/  / __ \\/ ___/
 / / __ / /_/ / / / /\\__ \\  / /    / / / /\\__ \\ 
/ /_/ // __  / /_/ /___/ / / /    / /_/ /___/ / 
\\____//_/ /_/\\____//____/ /_/     \\____//____/  `}
        </pre>
        <div className="space-y-1 font-mono text-xs text-[var(--text-main)]">
          {BOOT_LOGS.slice(0, step).map((l, i) => (
            <div key={i} className={l.includes('READY') ? 'text-[var(--accent-primary)] font-bold animate-pulse' : 'opacity-80'}>
              {l}
            </div>
          ))}
        </div>
        <button
          onClick={enterOs}
          className="mt-4 px-5 py-2 border border-[var(--accent-primary)] text-[var(--accent-primary)] font-hud text-xs tracking-widest hover:bg-[var(--accent-primary)] hover:text-black transition"
        >
          INITIALIZE WORKSTATION
        </button>
      </div>
    </div>
  );
};