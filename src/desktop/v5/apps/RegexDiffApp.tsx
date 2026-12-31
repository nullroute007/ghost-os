import React, { useState } from "react";
export const RegexDiffApp: React.FC = () => {
  const [pattern, setPattern] = useState("[A-Z]+\{[^}]+\}");
  const [sample, setSample] = useState("TOKEN=GHOST{PIPE_CHAIN_OK} user@ghost.os 10.42.0.1");
  const [left, setLeft] = useState("{\"mode\":\"v4\",\"xp\":250}");
  const [right, setRight] = useState("{\"mode\":\"v5\",\"xp\":920}");
  let matches: string[] = [];
  try { matches = Array.from(sample.matchAll(new RegExp(pattern, "g"))).map((m) => m[0]); } catch { matches = ["Invalid regex"]; }
  return (
    <div className="p-3 space-y-2.5 text-xs font-mono">
      <div className="grid grid-cols-2 gap-2">
        <input value={pattern} onChange={(e) => setPattern(e.target.value)} className="bg-black/60 border border-white/15 rounded px-2 py-1" />
        <input value={sample} onChange={(e) => setSample(e.target.value)} className="bg-black/60 border border-white/15 rounded px-2 py-1" />
      </div>
      <div className="ghost-panel rounded p-2 text-emerald-300">Matches: {matches.join(", ") || "none"}</div>
      <div className="grid grid-cols-2 gap-2">
        <textarea value={left} onChange={(e) => setLeft(e.target.value)} rows={4} className="bg-black/60 border border-white/15 rounded p-2" />
        <textarea value={right} onChange={(e) => setRight(e.target.value)} rows={4} className="bg-black/60 border border-white/15 rounded p-2" />
      </div>
      <div className="opacity-75">Diff status: {left === right ? "IDENTICAL" : "CHANGED (" + Math.abs(left.length - right.length) + " chars delta)"}</div>
    </div>
  );
};
