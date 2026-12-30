import React from 'react';

export const RadarSweep: React.FC = () => (
  <div className="relative w-28 h-28 rounded-full border border-[var(--border-glow)] bg-black/60 overflow-hidden flex items-center justify-center">
    <div className="absolute inset-3 rounded-full border border-white/10" />
    <div className="absolute inset-7 rounded-full border border-white/10" />
    <div
      className="absolute inset-0 origin-center animate-spin"
      style={{
        animationDuration: '3.6s',
        background: 'conic-gradient(from 0deg, rgba(0,255,157,0.35), transparent 32%)',
      }}
    />
    <span className="w-1.5 h-1.5 rounded-full bg-[var(--accent-danger)] absolute top-6 right-7 animate-ping" />
    <span className="text-[9px] font-hud text-[var(--accent-primary)] z-10">RADAR</span>
  </div>
);
