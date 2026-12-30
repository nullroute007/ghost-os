import React, { useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';
import { useGhostStore } from '../../store/useGhostStore';

export const WaveTunerGame: React.FC = () => {
  const [freq, setFreq] = useState(50);
  const target = 74;
  const locked = Math.abs(freq - target) <= 2;
  const { pushToast, addXp } = useGhostStore();

  return (
    <div className="h-full w-full p-3 bg-black/55 flex flex-col justify-between font-mono text-xs">
      <div className="flex justify-between font-hud text-[10px]">
        <span className="text-[var(--accent-primary)]">SAT-9 WAVE TUNER</span>
        <span>{freq}.0 MHz / TARGET {target}.0 MHz</span>
      </div>
      <svg viewBox="0 0 200 60" className="w-full h-24 border border-[var(--border-glow)] bg-black/60">
        <path
          fill="none"
          stroke={locked ? '#00ff9d' : '#00d2ff'}
          strokeWidth="2"
          d={Array.from({ length: 40 })
            .map((_, i) => {
              const x = i * 5;
              const y = 30 + Math.sin(i * (freq / 120)) * 18;
              return `${i === 0 ? 'M' : 'L'} ${x} ${y}`;
            })
            .join(' ')}
        />
      </svg>
      <div className="flex items-center gap-3">
        <input type="range" min={10} max={120} value={freq} onChange={(e) => setFreq(Number(e.target.value))} className="flex-1" />
        <button
          onClick={() => {
            if (locked) {
              soundEngine.playAccessGranted();
              addXp(180);
              pushToast('UPLINK LOCKED', 'SAT-9 carrier phase synced (+180 XP)', 'success');
            } else {
              soundEngine.playAccessDenied();
              pushToast('SIGNAL DRIFT', 'Tune closer to 74.0 MHz', 'warn');
            }
          }}
          className="px-3 py-1 border border-[var(--accent-primary)] font-hud text-[10px]"
        >
          LOCK
        </button>
      </div>
    </div>
  );
};
