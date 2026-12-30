import React from 'react';
import { useGhostStore } from '../../store/useGhostStore';

export const NewsTicker: React.FC = () => {
  const targets = useGhostStore((s) => s.targets);
  const pwned = targets.filter((t) => t.compromised).map((t) => t.name);
  const headline =
    pwned.length > 0
      ? `BREAKING: Unidentified netrunner breached ${pwned.join(', ')} // Global SOCs on high alert // `
      : 'WIRE: SAT-9 orbital telemetry nominal // Zero-day chatter rising across Zurich & Tokyo relays // ';

  return (
    <div className="fixed bottom-12 left-0 right-0 z-20 h-6 bg-black/75 border-t border-[var(--border-glow)] overflow-hidden flex items-center pointer-events-none">
      <div className="whitespace-nowrap font-mono text-[10px] text-[var(--accent-secondary)] animate-pulse px-4">
        {headline.repeat(3)}
      </div>
    </div>
  );
};
