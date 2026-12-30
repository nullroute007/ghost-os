import React, { useEffect, useState } from 'react';

export const CrosshairCursor: React.FC = () => {
  const [pos, setPos] = useState({ x: -100, y: -100 });

  useEffect(() => {
    const onMove = (e: MouseEvent) => setPos({ x: e.clientX, y: e.clientY });
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, []);

  return (
    <div className="fixed inset-0 z-50 pointer-events-none hidden md:block">
      <div
        className="fixed w-7 h-7 -translate-x-1/2 -translate-y-1/2 rounded-full border border-[var(--accent-primary)]/60"
        style={{ left: pos.x, top: pos.y }}
      />
      <div
        className="fixed text-[9px] font-mono text-[var(--accent-primary)]/80"
        style={{ left: pos.x + 14, top: pos.y + 12 }}
      >
        X:{pos.x} Y:{pos.y}
      </div>
    </div>
  );
};
