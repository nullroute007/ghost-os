import React, { useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';
import { useGhostStore } from '../../store/useGhostStore';

const GRID_SIZE = 5;
const LASERS = new Set(['1,1', '1,2', '3,2', '3,3', '2,4']);

export const LaserMazeGame: React.FC = () => {
  const [pos, setPos] = useState({ r: 0, c: 0 });
  const [solved, setSolved] = useState(false);
  const { addTrace, addXp, pushToast } = useGhostStore();

  const move = (dr: number, dc: number) => {
    const r = Math.max(0, Math.min(GRID_SIZE - 1, pos.r + dr));
    const c = Math.max(0, Math.min(GRID_SIZE - 1, pos.c + dc));
    const key = `${r},${c}`;
    if (LASERS.has(key)) {
      soundEngine.playAccessDenied();
      addTrace(15);
      setPos({ r: 0, c: 0 });
      pushToast('LASER TRIPPED', 'Reset to entry node (+15% trace)', 'danger');
      return;
    }
    soundEngine.playHoverTick();
    setPos({ r, c });
    if (r === 4 && c === 4 && !solved) {
      setSolved(true);
      soundEngine.playAccessGranted();
      addXp(200);
      pushToast('MAZE BYPASSED', 'Firewall core unlocked (+200 XP)', 'success');
    }
  };

  return (
    <div className="h-full w-full p-3 bg-black/55 flex flex-col items-center justify-between font-mono text-xs">
      <div className="font-hud text-[10px] text-[var(--accent-primary)]">FIREWALL LASER MAZE (0,0 -&gt; 4,4)</div>
      <div className="grid grid-cols-5 gap-1">
        {Array.from({ length: GRID_SIZE * GRID_SIZE }).map((_, idx) => {
          const r = Math.floor(idx / GRID_SIZE);
          const c = idx % GRID_SIZE;
          const isPlayer = pos.r === r && pos.c === c;
          const isGoal = r === 4 && c === 4;
          const isLaser = LASERS.has(`${r},${c}`);
          return (
            <div
              key={idx}
              className={`w-8 h-8 border flex items-center justify-center text-[10px] ${
                isPlayer ? 'bg-[var(--accent-primary)] text-black font-bold' :
                isLaser ? 'border-red-500/70 bg-red-500/20 text-red-400' :
                isGoal ? 'border-[var(--accent-secondary)] text-[var(--accent-secondary)]' :
                'border-[var(--border-glow)]/40'
              }`}
            >
              {isPlayer ? 'OP' : isLaser ? 'X' : isGoal ? 'EX' : ''}
            </div>
          );
        })}
      </div>
      <div className="flex gap-2 font-hud text-[10px]">
        <button onClick={() => move(-1, 0)} className="px-2 py-1 border border-[var(--border-glow)]">UP</button>
        <button onClick={() => move(1, 0)} className="px-2 py-1 border border-[var(--border-glow)]">DOWN</button>
        <button onClick={() => move(0, -1)} className="px-2 py-1 border border-[var(--border-glow)]">LEFT</button>
        <button onClick={() => move(0, 1)} className="px-2 py-1 border border-[var(--border-glow)]">RIGHT</button>
      </div>
    </div>
  );
};
