import React from 'react';
import { useGhostStore } from '../../store/useGhostStore';

export const MissionDebrief: React.FC = () => {
  const { xp, btcWallet, traceLevel, targets } = useGhostStore();
  const pwnedCount = targets.filter((t) => t.compromised).length;
  const rank = traceLevel < 35 && pwnedCount >= 2 ? 'S' : pwnedCount >= 1 ? 'A' : 'B';

  const exportTxt = () => {
    const content = [
      'GHOST-OS v4 // MISSION DEBRIEF BADGE',
      `RANK: ${rank}`,
      `XP: ${xp}`,
      `WALLET: ${btcWallet} BTC`,
      `TARGETS COMPROMISED: ${pwnedCount}/${targets.length}`,
      `FINAL TRACE: ${traceLevel}%`,
    ].join('\n');
    const blob = new Blob([content], { type: 'text/plain;charset=utf-8' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `ghost-os-badge-${rank}.txt`;
    a.click();
    URL.revokeObjectURL(url);
  };

  const exportPng = () => {
    const canvas = document.createElement('canvas');
    canvas.width = 640;
    canvas.height = 320;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;
    ctx.fillStyle = '#03060a';
    ctx.fillRect(0, 0, canvas.width, canvas.height);
    ctx.strokeStyle = '#00ff9d';
    ctx.lineWidth = 4;
    ctx.strokeRect(14, 14, canvas.width - 28, canvas.height - 28);
    ctx.fillStyle = '#00d2ff';
    ctx.font = 'bold 20px monospace';
    ctx.fillText('GHOST-OS v4 // OPERATOR CREDENTIAL', 38, 66);
    ctx.fillStyle = '#00ff9d';
    ctx.font = 'bold 54px monospace';
    ctx.fillText(`RANK ${rank}`, 38, 142);
    ctx.fillStyle = '#e6fff5';
    ctx.font = '20px monospace';
    ctx.fillText(`XP: ${xp}   BTC: ${btcWallet.toFixed(4)}   TRACE: ${traceLevel}%`, 38, 205);
    ctx.fillText(`COMPROMISED NODES: ${pwnedCount}/${targets.length}`, 38, 245);
    const a = document.createElement('a');
    a.href = canvas.toDataURL('image/png');
    a.download = `ghost-os-badge-${rank}.png`;
    a.click();
  };

  return (
    <div className="h-full w-full p-3 bg-black/55 flex flex-col justify-between font-mono text-xs">
      <div className="space-y-1">
        <div className="font-hud text-sm text-[var(--accent-primary)]">DEBRIEF RANK: {rank}</div>
        <div>COMPROMISED NODES: {pwnedCount} / {targets.length}</div>
        <div>TOTAL XP: {xp}</div>
        <div>BTC BALANCE: {btcWallet.toFixed(4)}</div>
        <div>TRACE LEVEL: {traceLevel}%</div>
      </div>
      <div className="flex gap-2">
        <button onClick={exportPng} className="px-3 py-1.5 border border-[var(--accent-primary)] font-hud text-[10px] text-[var(--accent-primary)]">
          EXPORT BADGE (.PNG)
        </button>
        <button onClick={exportTxt} className="px-3 py-1.5 border border-[var(--border-glow)] font-hud text-[10px]">
          EXPORT (.TXT)
        </button>
      </div>
    </div>
  );
};
