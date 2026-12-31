import React, { useState } from 'react';
import { Minus, Square, X } from 'lucide-react';
import { useDesktopStore, type OsWindow } from '../store/useDesktopStore';

export const DesktopWindow: React.FC<{ win: OsWindow; children: React.ReactNode }> = ({ win, children }) => {
  const { openApp, closeApp, minimizeApp, toggleMaximize, moveResizeApp } = useDesktopStore();
  const [drag, setDrag] = useState<{ dx: number; dy: number } | null>(null);
  if (!win.open || win.minimized) return null;

  const style: React.CSSProperties = win.maximized
    ? { left: 0, top: 36, width: '100vw', height: 'calc(100vh - 96px)', zIndex: win.z }
    : { left: win.x, top: win.y, width: win.w, height: win.h, zIndex: win.z };

  return (
    <div style={style} onMouseDown={() => openApp(win.id)} className="fixed ghost-panel rounded-xl flex flex-col overflow-hidden resize">
      <div
        onMouseDown={(e) => { if (win.maximized) return; setDrag({ dx: e.clientX - win.x, dy: e.clientY - win.y }); }}
        onMouseMove={(e) => { if (!drag) return; moveResizeApp(win.id, { x: Math.max(0, e.clientX - drag.dx), y: Math.max(36, e.clientY - drag.dy) }); }}
        onMouseUp={() => setDrag(null)}
        onMouseLeave={() => setDrag(null)}
        className="h-9 px-3 border-b border-white/10 flex items-center justify-between text-xs cursor-move select-none bg-black/45"
      >
        <span className="font-semibold text-[var(--accent-primary)]">{win.title}</span>
        <div className="flex items-center gap-2">
          <button onClick={() => minimizeApp(win.id)}><Minus size={13} /></button>
          <button onClick={() => toggleMaximize(win.id)}><Square size={12} /></button>
          <button onClick={() => closeApp(win.id)}><X size={13} /></button>
        </div>
      </div>
      <div className="flex-1 overflow-auto">{children}</div>
    </div>
  );
};
