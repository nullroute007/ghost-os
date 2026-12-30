import React, { useState } from 'react';
import { useGhostStore } from '../../store/useGhostStore';
import { soundEngine } from '../../audio/SoundEngine';

const CONTRACTS = [
  { id: 'c1', codename: 'BROKER_X', title: 'Extract SAT-9 Telemetry Key', payout: 4.5, body: 'Connect to sat9, run nmap, then hydra --brute. Avoid trace > 80%.' },
  { id: 'c2', codename: 'ZERO_NODE', title: 'Trip Neo-Tokyo SCADA Relay', payout: 3.2, body: 'Lock grid target and route proxy-chain --hops 5 before dumping.' },
];

export const DarknetInbox: React.FC = () => {
  const [selectedId, setSelectedId] = useState('c1');
  const [accepted, setAccepted] = useState<Record<string, boolean>>({});
  const { pushToast, addXp } = useGhostStore();
  const active = CONTRACTS.find((c) => c.id === selectedId) || CONTRACTS[0];

  return (
    <div className="h-full w-full grid grid-cols-12 bg-black/50 text-xs font-mono">
      <div className="col-span-5 border-r border-[var(--border-glow)] p-2 space-y-1">
        {CONTRACTS.map((c) => (
          <button
            key={c.id}
            onClick={() => setSelectedId(c.id)}
            className={`w-full text-left p-2 border ${selectedId === c.id ? 'border-[var(--accent-primary)] bg-white/10' : 'border-transparent opacity-75'}`}
          >
            <div className="font-hud text-[10px] text-[var(--accent-secondary)]">{c.codename}</div>
            <div className="truncate text-[11px]">{c.title}</div>
          </button>
        ))}
      </div>
      <div className="col-span-7 p-3 flex flex-col justify-between">
        <div>
          <div className="font-hud text-xs text-[var(--accent-primary)]">{active.title}</div>
          <div className="text-[10px] opacity-70 mt-0.5">BOUNTY: {active.payout} BTC</div>
          <p className="mt-2 text-[11px] opacity-90">{active.body}</p>
        </div>
        <button
          disabled={!!accepted[active.id]}
          onClick={() => {
            soundEngine.playAccessGranted();
            setAccepted((p) => ({ ...p, [active.id]: true }));
            addXp(50);
            pushToast('CONTRACT ACCEPTED', `${active.codename} armed (+50 XP)`, 'success');
          }}
          className="self-start px-3 py-1 border border-[var(--accent-primary)] text-[var(--accent-primary)] font-hud text-[10px] disabled:opacity-40"
        >
          {accepted[active.id] ? 'CONTRACT ACTIVE' : 'ACCEPT CONTRACT'}
        </button>
      </div>
    </div>
  );
};
