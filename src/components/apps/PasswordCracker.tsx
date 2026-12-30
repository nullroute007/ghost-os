import React, { useEffect, useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';

const TARGET_KEY = 'GHOST-V4';
const CHARS = 'ABCDEFGHIJKLMNOPQRSTUVWXYZ0123456789-';

export const PasswordCracker: React.FC = () => {
  const [locked, setLocked] = useState<boolean[]>(Array(TARGET_KEY.length).fill(false));
  const [grid, setGrid] = useState<string[]>(Array(TARGET_KEY.length).fill('?'));
  const [running, setRunning] = useState(false);

  useEffect(() => {
    if (!running) return;
    const id = window.setInterval(() => {
      setGrid((prev) =>
        prev.map((ch, i) => (locked[i] ? TARGET_KEY[i] : CHARS[Math.floor(Math.random() * CHARS.length)]))
      );
    }, 65);
    return () => clearInterval(id);
  }, [running, locked]);

  const startCrack = () => {
    soundEngine.init();
    setLocked(Array(TARGET_KEY.length).fill(false));
    setRunning(true);
    TARGET_KEY.split('').forEach((_, idx) => {
      window.setTimeout(() => {
        soundEngine.playHoverTick();
        setLocked((prev) => {
          const next = [...prev];
          next[idx] = true;
          if (next.every(Boolean)) {
            setRunning(false);
            soundEngine.playAccessGranted();
          }
          return next;
        });
      }, 450 + idx * 320);
    });
  };

  return (
    <div className="h-full w-full p-3 bg-black/55 flex flex-col justify-between font-mono text-xs">
      <div className="flex items-center justify-between">
        <span className="font-hud text-[10px] text-[var(--accent-primary)]">HYDRA MATRIX CRACKER</span>
        <button onClick={startCrack} className="px-2.5 py-1 border border-[var(--accent-primary)] text-[var(--accent-primary)] font-hud text-[10px]">
          {running ? 'CRACKING...' : 'EXECUTE'}
        </button>
      </div>
      <div className="grid grid-cols-8 gap-1.5 my-3">
        {grid.map((ch, i) => (
          <div
            key={i}
            className={`h-11 flex items-center justify-center border font-hud text-sm ${
              locked[i]
                ? 'border-[var(--accent-primary)] bg-[var(--accent-primary)]/20 text-[var(--accent-primary)]'
                : 'border-[var(--border-glow)] text-[var(--text-dim)]'
            }`}
          >
            {ch}
          </div>
        ))}
      </div>
      <div className="text-[10px] opacity-75">STATUS: {locked.every(Boolean) ? 'KEY LOCKED [ACCESS GRANTED]' : 'BRUTE-FORCING THREADS...'}</div>
    </div>
  );
};
