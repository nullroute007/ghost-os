import React, { useEffect, useState } from 'react';

export const CctvFeed: React.FC = () => {
  const [mode, setMode] = useState<'NV' | 'THERMAL'>('NV');
  const [coords, setCoords] = useState({ x: 42, y: 58 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setCoords({
        x: Math.floor(20 + Math.random() * 60),
        y: Math.floor(20 + Math.random() * 60),
      });
    }, 1100);
    return () => clearInterval(id);
  }, []);

  return (
    <div className="relative w-full h-full bg-black overflow-hidden font-mono text-[10px]">
      <div
        className="absolute inset-0 opacity-30"
        style={{
          backgroundImage:
            mode === 'THERMAL'
              ? 'radial-gradient(circle at 50% 45%, #ff2a4b, #ff8a00 35%, #090218 75%)'
              : 'radial-gradient(circle at 50% 45%, #00ff9d, #042818 65%, #000 100%)',
        }}
      />
      <div
        className="absolute w-16 h-24 border border-[var(--accent-primary)] flex items-center justify-center"
        style={{ left: `${coords.x}%`, top: `${coords.y}%`, transform: 'translate(-50%, -50%)' }}
      >
        <span className="text-[9px] bg-black/70 px-1">TGT_LOCK</span>
      </div>
      <div className="absolute top-2 left-2 flex items-center gap-2">
        <span className="px-1.5 py-0.5 bg-red-600/80 text-white font-bold">REC</span>
        <span className="opacity-85">DRONE_CAM_04 // {mode}</span>
      </div>
      <button
        onClick={() => setMode((m) => (m === 'NV' ? 'THERMAL' : 'NV'))}
        className="absolute bottom-2 right-2 px-2 py-1 border border-[var(--border-glow)] bg-black/70 hover:bg-white/10 font-hud text-[9px]"
      >
        SWITCH {mode === 'NV' ? 'THERMAL' : 'NV'}
      </button>
    </div>
  );
};
