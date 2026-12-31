import React, { useEffect, useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';

export const BiometricBoot: React.FC<{ onComplete: () => void }> = ({ onComplete }) => {
  const [progress, setProgress] = useState(0);
  const [granted, setGranted] = useState(false);

  useEffect(() => {
    const id = window.setInterval(() => {
      setProgress((p) => {
        if (p >= 100) {
          clearInterval(id);
          setGranted(true);
          soundEngine.playAccessGranted();
          window.setTimeout(onComplete, 650);
          return 100;
        }
        return p + 5;
      });
    }, 65);
    return () => clearInterval(id);
  }, [onComplete]);

  return (
    <div className="fixed inset-0 z-50 bg-[#020509] flex flex-col items-center justify-center gap-4 font-mono">
      <svg viewBox="0 0 120 120" className="w-24 h-24">
        <circle cx="60" cy="60" r="52" fill="none" stroke="#00f0ff" strokeWidth="2" strokeDasharray="8 6" />
        <circle cx="60" cy="60" r="34" fill="none" stroke="#00ff9d" strokeWidth="2" />
        <circle cx="60" cy="60" r={6 + (progress / 100) * 16} fill="rgba(0,255,157,0.16)" stroke="#00ff9d" />
      </svg>
      <div className="font-hud text-xs tracking-[0.25em] text-[var(--accent-primary)]">
        {granted ? 'ACCESS GRANTED // RETINA VERIFIED' : `BIOMETRIC SCAN ${progress}%`}
      </div>
      <div className="w-64 h-1.5 bg-white/10 overflow-hidden">
        <div className="h-full bg-[var(--accent-primary)] transition-all" style={{ width: `${progress}%` }} />
      </div>
    </div>
  );
};
