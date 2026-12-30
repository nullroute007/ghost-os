import React, { useState } from 'react';
import { FEATURES_100 } from '../../data/features100';

export const FeatureRegistryModal: React.FC<{ open: boolean; onClose: () => void }> = ({ open, onClose }) => {
  const [q, setQ] = useState('');
  if (!open) return null;

  const filtered = FEATURES_100.filter(
    (f) => f.name.toLowerCase().includes(q.toLowerCase()) || f.category.toLowerCase().includes(q.toLowerCase()) || String(f.id) === q
  );

  return (
    <div className="fixed inset-0 z-50 bg-black/80 flex items-center justify-center p-4" onClick={onClose}>
      <div className="ghost-panel corner-brackets max-w-3xl w-full max-h-[82vh] flex flex-col p-4 gap-3" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center justify-between gap-3">
          <span className="font-hud text-xs text-[var(--accent-primary)]">
            GHOST-OS v4 // COMPLETE 100-FEATURE REGISTRY ({filtered.length}/100)
          </span>
          <input
            value={q}
            onChange={(e) => setQ(e.target.value)}
            placeholder="Search 1-100, 3D, ssh, audio..."
            className="bg-black/70 border border-[var(--border-glow)] px-2.5 py-1 text-xs outline-none w-56"
          />
          <button onClick={onClose} className="px-2.5 py-1 border border-[var(--accent-primary)] font-hud text-[10px]">CLOSE</button>
        </div>
        <div className="overflow-y-auto grid grid-cols-1 sm:grid-cols-2 gap-1.5 text-[11px] pr-1">
          {filtered.map((f) => (
            <div key={f.id} className="border border-[var(--border-glow)]/50 bg-black/45 px-2.5 py-1.5 flex items-center justify-between">
              <span><strong className="text-[var(--accent-primary)]">#{f.id}</strong> {f.name}</span>
              <span className="text-[9px] text-[var(--accent-secondary)] ml-2 shrink-0">{f.category}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
