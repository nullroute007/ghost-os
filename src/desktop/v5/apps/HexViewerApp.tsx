import React, { useState } from "react";
export const HexViewerApp: React.FC = () => {
  const [text, setText] = useState("GHOST-OS v5 HEX INSPECTOR");
  const bytes = Array.from(new TextEncoder().encode(text));
  return (
    <div className="p-3 space-y-2 text-xs font-mono">
      <input value={text} onChange={(e) => setText(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded px-2.5 py-1.5" />
      <div className="ghost-panel rounded p-2.5 space-y-1 max-h-64 overflow-auto">
        {Array.from({ length: Math.ceil(bytes.length / 8) }, (_, r) => {
          const chunk = bytes.slice(r * 8, r * 8 + 8);
          const hex = chunk.map((b) => b.toString(16).padStart(2, "0")).join(" ");
          const ascii = chunk.map((b) => (b >= 32 && b < 127 ? String.fromCharCode(b) : ".")).join("");
          return <div key={r}>{(r * 8).toString(16).padStart(4, "0")}  {hex.padEnd(23, " ")}  |{ascii}|</div>;
        })}
      </div>
    </div>
  );
};
