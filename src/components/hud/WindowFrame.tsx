import React, { useRef } from 'react';
import { X, Maximize2 } from 'lucide-react';
import { useGhostStore } from '../../store/useGhostStore';
import type { WindowState } from '../../store/useGhostStore';
import { soundEngine } from '../../audio/SoundEngine';

interface Props {
  win: WindowState;
  children: React.ReactNode;
}

export const WindowFrame: React.FC<Props> = ({ win, children }) => {
  const { focusWindow, updateWindow, toggleWindow } = useGhostStore();
    const resizeOffset = useRef<{ startX: number; startY: number; startW: number; startH: number } | null>(null);
  const onMouseDownResize = (e: React.MouseEvent) => {
    e.stopPropagation();
    focusWindow(win.id);
    resizeOffset.current = { startX: e.clientX, startY: e.clientY, startW: win.w, startH: win.h };
    const onMove = (ev: MouseEvent) => {
      if (!resizeOffset.current) return;
      updateWindow(win.id, {
        w: Math.max(280, resizeOffset.current.startW + (ev.clientX - resizeOffset.current.startX)),
        h: Math.max(160, resizeOffset.current.startH + (ev.clientY - resizeOffset.current.startY)),
      });
    };
    const onUp = () => {
      resizeOffset.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };
  const dragOffset = useRef<{ dx: number; dy: number } | null>(null);

  if (!win.open) return null;

  const onMouseDownTitle = (e: React.MouseEvent) => {
    focusWindow(win.id);
    dragOffset.current = { dx: e.clientX - win.x, dy: e.clientY - win.y };
    const onMove = (ev: MouseEvent) => {
      if (!dragOffset.current) return;
      updateWindow(win.id, {
        x: Math.max(0, ev.clientX - dragOffset.current.dx),
        y: Math.max(42, ev.clientY - dragOffset.current.dy),
      });
    };
    const onUp = () => {
      dragOffset.current = null;
      window.removeEventListener('mousemove', onMove);
      window.removeEventListener('mouseup', onUp);
    };
    window.addEventListener('mousemove', onMove);
    window.addEventListener('mouseup', onUp);
  };

  return (
    <div
      className="ghost-panel corner-brackets absolute flex flex-col overflow-hidden rounded-sm shadow-2xl"
      style={{
        left: win.x,
        top: win.y,
        width: win.w,
        height: win.h,
        zIndex: win.zIndex,
      }}
      onMouseDown={() => focusWindow(win.id)}
    >
      <div
        onMouseDown={onMouseDownTitle}
        className="h-8 px-3 flex items-center justify-between border-b border-[var(--border-glow)] bg-black/50 cursor-grab active:cursor-grabbing shrink-0"
      >
        <div className="flex items-center gap-2">
          <span className="w-2 h-2 rounded-full bg-[var(--accent-primary)] animate-pulse" />
          <span className="font-hud text-[10px] tracking-[0.18em] text-[var(--accent-primary)] uppercase">
            {win.title}
          </span>
        </div>
        <div className="flex items-center gap-2">
          <button
            onClick={() => updateWindow(win.id, { x: 24, y: 66, w: window.innerWidth - 48, h: window.innerHeight - 96 })}
            className="opacity-60 hover:opacity-100 transition"
            title="Expand"
          >
            <Maximize2 size={12} />
          </button>
          <button
            onClick={() => {
              soundEngine.playHoverTick();
              toggleWindow(win.id);
            }}
            className="opacity-60 hover:opacity-100 hover:text-[var(--accent-danger)] transition"
            title="Close"
          >
            <X size={13} />
          </button>
        </div>
      </div>
      <div className="flex-1 overflow-hidden">{children}</div>`n      <div onMouseDown={onMouseDownResize} className="absolute bottom-0 right-0 w-3.5 h-3.5 cursor-nwse-resize border-r-2 border-b-2 border-[var(--accent-primary)] opacity-70" title="Resize" />
    </div>
  );
};