import React, { useEffect, useState } from 'react';
import { useGhostStore } from '../../store/useGhostStore';

export const TelemetryDeck: React.FC = () => {
  const traceLevel = useGhostStore((s) => s.traceLevel);
  const [secondsLeft, setSecondsLeft] = useState(300);
  const [stats, setStats] = useState({ cpu: 34, ram: 61, gpu: 48, net: 72 });

  useEffect(() => {
    const id = window.setInterval(() => {
      setSecondsLeft((s) => (s > 0 ? s - 1 : 0));
      setStats({
        cpu: Math.min(99, Math.max(12, Math.round(25 + traceLevel * 0.6 + (Math.random() * 14 - 7)))),
        ram: Math.min(96, Math.max(30, Math.round(58 + (Math.random() * 10 - 5)))),
        gpu: Math.min(99, Math.max(20, Math.round(45 + (Math.random() * 18 - 9)))),
        net: Math.min(100, Math.max(15, Math.round(65 + (Math.random() * 25 - 12)))),
      });
    }, 1000);
    return () => clearInterval(id);
  }, [traceLevel]);

  const mins = String(Math.floor(secondsLeft / 60)).padStart(2, '0');
  const secs = String(secondsLeft % 60).padStart(2, '0');

  return (
    <div className="ghost-panel px-3 py-2 text-[10px] font-mono space-y-1.5">
      <div className="flex items-center justify-between font-hud text-[var(--accent-primary)]">
        <span>TELEMETRY</span>
        <span className={secondsLeft < 10 ? 'text-red-500 animate-pulse' : ''}>T-{mins}:{secs}</span>
      </div>
      {(['cpu', 'ram', 'gpu', 'net'] as const).map((k) => (
        <div key={k} className="space-y-0.5">
          <div className="flex justify-between uppercase opacity-80"><span>{k}</span><span>{stats[k]}%</span></div>
          <div className="h-1 bg-white/10 overflow-hidden">
            <div className="h-full bg-[var(--accent-primary)] transition-all duration-500" style={{ width: `${stats[k]}%` }} />
          </div>
        </div>
      ))}
    </div>
  );
};
