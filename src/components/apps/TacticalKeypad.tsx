import React, { useState } from 'react';
import { soundEngine } from '../../audio/SoundEngine';
import { useGhostStore } from '../../store/useGhostStore';

const OVERRIDE_PIN = '7331';

export const TacticalKeypad: React.FC = () => {
  const [pin, setPin] = useState('');
  const [status, setStatus] = useState('ENTER 4-DIGIT PIN (HINT: 7331)');
  const { pushToast, triggerAlertGlitch, addXp } = useGhostStore();

  const press = (digit: string) => {
    soundEngine.playKeystroke(digit);
    if (pin.length >= 4) return;
    const next = pin + digit;
    setPin(next);
    if (next.length === 4) {
      if (next === OVERRIDE_PIN) {
        soundEngine.playAccessGranted();
        setStatus('OVERRIDE ACCEPTED');
        addXp(150);
        pushToast('PIN OVERRIDE', 'Vault lock bypassed (+150 XP)', 'success');
      } else {
        soundEngine.playAccessDenied();
        triggerAlertGlitch();
        setStatus('ACCESS DENIED');
      }
      window.setTimeout(() => setPin(''), 700);
    }
  };

  return (
    <div className="h-full w-full p-3 bg-black/55 flex flex-col items-center justify-center gap-2 font-mono">
      <div className="w-full text-center text-[10px] font-hud text-[var(--accent-primary)] tracking-widest">
        {pin.padEnd(4, '•').split('').join(' ')}
      </div>
      <div className="grid grid-cols-3 gap-1.5 w-44">
        {['1','2','3','4','5','6','7','8','9','C','0','OK'].map((k) => (
          <button
            key={k}
            onClick={() => {
              if (k === 'C') return setPin('');
              if (k === 'OK') return setPin('');
              press(k);
            }}
            className="py-2 border border-[var(--border-glow)] bg-black/60 hover:bg-[var(--accent-primary)]/20 font-hud text-xs"
          >
            {k}
          </button>
        ))}
      </div>
      <div className="text-[10px] opacity-80">{status}</div>
    </div>
  );
};
