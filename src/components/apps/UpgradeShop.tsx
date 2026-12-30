import React, { useState } from 'react';
import { useGhostStore } from '../../store/useGhostStore';
import { soundEngine } from '../../audio/SoundEngine';

const ITEMS = [
  { id: 'threads', name: 'Hydra 64-Thread Deck', cost: 0.8, desc: '+25% brute-force speed' },
  { id: 'stealth', name: 'Phantom Proxy Mesh', cost: 1.2, desc: 'Reduces trace spike by 30%' },
  { id: 'cooler', name: 'Cryo Blade Cooling', cost: 0.5, desc: 'Stabilizes server rack load' },
];

export const UpgradeShop: React.FC = () => {
  const { btcWallet, addBtc, addXp, pushToast } = useGhostStore();
  const [owned, setOwned] = useState<string[]>([]);

  return (
    <div className="h-full w-full p-3 bg-black/55 space-y-2 text-xs font-mono overflow-y-auto">
      <div className="flex justify-between font-hud text-[10px] text-[var(--accent-primary)]">
        <span>CYBER DECK UPGRADES</span>
        <span>WALLET: {btcWallet.toFixed(3)} BTC</span>
      </div>
      {ITEMS.map((item) => {
        const has = owned.includes(item.id);
        return (
          <div key={item.id} className="border border-[var(--border-glow)] p-2 flex items-center justify-between bg-black/40">
            <div>
              <div className="font-bold text-[var(--text-main)]">{item.name}</div>
              <div className="text-[10px] opacity-75">{item.desc}</div>
            </div>
            <button
              disabled={has || btcWallet < item.cost}
              onClick={() => {
                soundEngine.playAccessGranted();
                addBtc(-item.cost);
                addXp(120);
                setOwned((p) => [...p, item.id]);
                pushToast('DECK UPGRADED', `${item.name} installed`, 'success');
              }}
              className="px-2.5 py-1 border border-[var(--accent-primary)] font-hud text-[10px] disabled:opacity-35"
            >
              {has ? 'INSTALLED' : `${item.cost} BTC`}
            </button>
          </div>
        );
      })}
    </div>
  );
};
