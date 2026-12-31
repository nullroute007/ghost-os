import React from 'react';
import { X } from 'lucide-react';
import type { CityNodeV5 } from './GlobeLayersV5';

export const SatCamPip: React.FC<{ node: CityNodeV5 | null; onClose: () => void }> = ({ node, onClose }) => {
  if (!node) return null;
  return (
    <div className="fixed bottom-16 left-4 z-30 w-60 ghost-panel rounded-xl p-2.5 text-[11px] space-y-1.5 border border-[var(--accent-primary)]/50">
      <div className="flex items-center justify-between font-mono text-[var(--accent-primary)]">
        <span>SAT-CAM // {node.id.toUpperCase()}</span>
        <button onClick={onClose}><X size={12} /></button>
      </div>
      <div className="h-24 rounded bg-[#030b14] relative overflow-hidden border border-white/10 p-2 font-mono text-[10px]">
        <div className="text-emerald-300">NODE: {node.name}</div>
        <div>LATENCY: {node.latencyMs}ms</div>
        <div>THREAT: {node.threat}</div>
        <div>FW: {node.firewall}</div>
        <div className="absolute inset-x-0 top-1/2 h-[1px] bg-[var(--accent-primary)]/40 animate-pulse" />
      </div>
    </div>
  );
};
