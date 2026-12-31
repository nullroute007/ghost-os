import React, { useState } from "react";

const HOPS = ["Karachi", "Zurich", "Reykjavik", "Tokyo"];

export const ProxyChainApp: React.FC = () => {
  const [i, setI] = useState(0);
  return (
    <div className="p-4 space-y-3 text-xs font-mono">
      <div className="flex flex-wrap gap-2">
        {HOPS.map((h, idx) => (
          <span
            key={h}
            className={`px-2.5 py-1 rounded border ${
              idx <= i ? "border-emerald-400 text-emerald-300" : "border-white/15 opacity-50"
            }`}
          >
            {h}
          </span>
        ))}
      </div>
      <button
        onClick={() => setI((v) => (v + 1) % HOPS.length)}
        className="px-3 py-1.5 rounded bg-[var(--accent-primary)] text-black font-semibold"
      >
        Rotate Relay
      </button>
    </div>
  );
};
