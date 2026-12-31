import React from 'react';
import { useV5Store } from '../store/useV5Store';

export const CrtOverlayV5: React.FC = () => {
  const { crtEnabled, chromaticSplit, empPulseId, unlockedPerks } = useV5Store();
  const hasPerk = unlockedPerks.includes('perk-crt') || crtEnabled;

  return (
    <>
      {hasPerk && (
        <div
          className="fixed inset-0 pointer-events-none z-[45]"
          style={{
            backgroundImage:
              'repeating-linear-gradient(to bottom, rgba(255,255,255,0.03) 0px, rgba(255,255,255,0.03) 1px, transparent 1px, transparent 3px)',
            boxShadow: chromaticSplit
              ? 'inset 2px 0 0 rgba(0,240,255,0.08), inset -2px 0 0 rgba(255,45,85,0.08)'
              : undefined,
          }}
        />
      )}
      {empPulseId > 0 && (
        <div
          key={empPulseId}
          className="fixed inset-0 pointer-events-none z-[46] animate-ping border-4 border-[var(--accent-primary)]/40 rounded-full"
          style={{ animationIterationCount: 1, animationDuration: '650ms' }}
        />
      )}
    </>
  );
};
