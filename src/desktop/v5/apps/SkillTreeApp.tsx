import React from "react";
import { SKILL_TREE_V5 } from "../data/skillTree";
import { useV5Store } from "../store/useV5Store";
import { useDesktopStore } from "../../store/useDesktopStore";
export const SkillTreeApp: React.FC = () => {
  const { unlockedPerks, unlockPerk } = useV5Store();
  const { xp, pushNotice } = useDesktopStore();
  return (
    <div className="p-3 space-y-2 text-xs font-mono">
      <div className="ghost-panel rounded px-3 py-2 flex justify-between"><span>SKILL TREE</span><span className="text-[var(--accent-primary)]">Available XP: {xp}</span></div>
      {SKILL_TREE_V5.map((perk) => {
        const owned = unlockedPerks.includes(perk.id);
        return (
          <div key={perk.id} className="ghost-panel rounded p-2.5 flex items-center justify-between gap-2">
            <div><div className="font-semibold text-emerald-300">{perk.name}</div><div className="opacity-75 text-[11px]">{perk.description}</div></div>
            <button disabled={owned || xp < perk.costXp} onClick={() => { unlockPerk(perk.id); pushNotice("Unlocked " + perk.name); }} className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold disabled:opacity-40">{owned ? "Unlocked" : perk.costXp + " XP"}</button>
          </div>
        );
      })}
    </div>
  );
};
