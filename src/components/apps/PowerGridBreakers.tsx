import React, { useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';
import { useGhostStore } from '../../store/useGhostStore';

const SECTORS = ['SECTOR-A', 'SECTOR-B', 'SECTOR-C', 'TURBINE-1'];

export const PowerGridBreakers: React.FC = () => {
  const [breakers, setBreakers] = useState<boolean[]>([true, true, true, true]);
  const { addTrace, pushToast } = useGhostStore();

  const toggle = (i: number) => {
    soundEngine.playEnterThud();
    const next = breakers.map((v, idx) => (idx === i ? !v : v));
    setBreakers(next);
    addTrace(next[i] ? 5 : -5);
    pushToast('GRID BREAKER', `${SECTORS[i]} -> ${next[i] ? 'ONLINE' : 'TRIPPED'}`, next[i] ? 'info' : 'warn');
  };

  return (
    <div className="h-full w-full p-3 bg-black/55 grid grid-cols-2 gap-2 font-mono text-xs">
      {SECTORS.map((name, i) => (
        <button
          key={name}
          onClick={() => toggle(i)}
          className={`border p-2.5 flex flex-col justify-between text-left transition ${
            breakers[i]
              ? 'border-[var(--accent-primary)]/70 bg-[var(--accent-primary)]/10'
              : 'border-[var(--accent-danger)] bg-[var(--accent-danger)]/15'
          }`}
        >
          <span className="font-hud text-[10px]">{name}</span>
          <span className="text-[11px] font-bold">{breakers[i] ? 'ONLINE [240V]' : 'TRIPPED [0V]'}</span>
        </button>
      ))}
    </div>
  );
};
