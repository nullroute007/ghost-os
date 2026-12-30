import React from 'react';

export const GhostLogo: React.FC<{ compact?: boolean }> = ({ compact = false }) => (
  <div className="flex items-center gap-2">
    <svg viewBox="0 0 64 64" className="ghost-logo-svg shrink-0" aria-hidden="true">
      <polygon
        points="32,5 56,19 56,45 32,59 8,45 8,19"
        fill="rgba(0,0,0,0.55)"
        stroke="var(--accent-primary)"
        strokeWidth="2.5"
      />
      <path
        d="M21 43V27a11 11 0 0 1 22 0v16l-4.5-3.5L34 43l-2-3.5L30 43l-4.5-3.5L21 43z"
        fill="var(--accent-primary)"
        fillOpacity="0.18"
        stroke="var(--accent-secondary)"
        strokeWidth="2"
      />
      <circle cx="27.5" cy="29.5" r="2.2" fill="var(--accent-primary)" />
      <circle cx="36.5" cy="29.5" r="2.2" fill="var(--accent-primary)" />
    </svg>
    {!compact && (
      <span className="font-hud font-bold tracking-[0.2em] text-[var(--accent-primary)] text-xs">
        GHOST-OS <span className="text-[var(--accent-secondary)]">v4</span>
      </span>
    )}
  </div>
);
