import React, { useEffect } from 'react';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const CheatSheetModal: React.FC<Props> = ({ open, onClose }) => {
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === 'Escape' && open) onClose();
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, [open, onClose]);

  if (!open) return null;

  return (
    <div className="fixed inset-0 z-50 bg-black/75 backdrop-blur-sm flex items-center justify-center p-4" onClick={onClose}>
      <div className="ghost-panel corner-brackets max-w-md w-full p-5 space-y-3" onClick={(e) => e.stopPropagation()}>
        <div className="font-hud text-xs tracking-widest text-[var(--accent-primary)]">
          HOLOGRAPHIC SHORTCUT CHEAT-SHEET
        </div>
        <div className="text-xs font-mono space-y-1.5 opacity-90">
          <div><span className="text-[var(--accent-secondary)]">?</span> — Toggle this cheat-sheet</div>
          <div><span className="text-[var(--accent-secondary)]">TAB</span> — Auto-complete shell commands</div>
          <div><span className="text-[var(--accent-secondary)]">UP / DOWN</span> — Command history</div>
          <div><span className="text-[var(--accent-secondary)]">auto-hack</span> — Hands-free demo sequence</div>
          <div><span className="text-[var(--accent-secondary)]">proxy-chain --hops 5</span> — Reroute 3D globe arcs</div>
        </div>
        <button
          onClick={onClose}
          className="px-3 py-1 border border-[var(--accent-primary)] text-[var(--accent-primary)] font-hud text-[10px]"
        >
          CLOSE [ESC]
        </button>
      </div>
    </div>
  );
};
