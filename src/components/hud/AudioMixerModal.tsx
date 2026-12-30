import React from 'react';
import { useGhostStore } from '../../store/useGhostStore';
import { soundEngine } from '../../audio/SoundEngine';

interface Props {
  open: boolean;
  onClose: () => void;
}

export const AudioMixerModal: React.FC<Props> = ({ open, onClose }) => {
  const { sfxVol, voiceVol, ambientVol, muted, setAudio } = useGhostStore();
  if (!open) return null;

  const update = (patch: Partial<{ sfxVol: number; voiceVol: number; ambientVol: number }>) => {
    const next = { sfxVol, voiceVol, ambientVol, ...patch };
    setAudio(next);
    soundEngine.setVolumes(next.sfxVol, next.voiceVol, next.ambientVol, muted);
  };

  return (
    <div className="fixed inset-0 z-50 bg-black/70 flex items-center justify-center p-4" onClick={onClose}>
      <div className="ghost-panel corner-brackets w-80 p-4 space-y-3 text-xs font-mono" onClick={(e) => e.stopPropagation()}>
        <div className="font-hud text-[11px] text-[var(--accent-primary)]">PROCEDURAL AUDIO MIXER</div>
        <label className="block space-y-1">
          <span>SFX SYNTH: {Math.round(sfxVol * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={sfxVol} onChange={(e) => update({ sfxVol: Number(e.target.value) })} className="w-full" />
        </label>
        <label className="block space-y-1">
          <span>AI VOICE: {Math.round(voiceVol * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={voiceVol} onChange={(e) => update({ voiceVol: Number(e.target.value) })} className="w-full" />
        </label>
        <label className="block space-y-1">
          <span>AMBIENT SONAR: {Math.round(ambientVol * 100)}%</span>
          <input type="range" min={0} max={1} step={0.05} value={ambientVol} onChange={(e) => update({ ambientVol: Number(e.target.value) })} className="w-full" />
        </label>
        <button onClick={onClose} className="px-3 py-1 border border-[var(--accent-primary)] font-hud text-[10px]">
          APPLY &amp; CLOSE
        </button>
      </div>
    </div>
  );
};
