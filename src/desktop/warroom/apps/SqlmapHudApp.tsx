import React, { useState } from "react";
const PAYLOADS = ["' OR 1=1--", "UNION SELECT NULL,version()--", "SLEEP(5) /* blind */"];
export const SqlmapHudApp: React.FC = () => {
  const [url, setUrl] = useState("https://target.local/item?id=42");
  const [idx, setIdx] = useState(0);
  const [status, setStatus] = useState("IDLE");
  return (
    <div className="p-3 space-y-2.5 font-mono text-xs">
      <div className="flex gap-2">
        <input value={url} onChange={(e) => setUrl(e.target.value)} className="flex-1 bg-black/70 border border-white/15 px-2 py-1" />
        <button onClick={() => { setIdx((i) => (i + 1) % PAYLOADS.length); setStatus("VULNERABLE (BOOLEAN/TIME)"); }} className="px-3 py-1 bg-rose-500 text-white font-semibold">PROBE</button>
      </div>
      <div className="p-2 bg-black/70 border border-white/10 text-amber-300">PAYLOAD: {PAYLOADS[idx]}</div>
      <div className="text-emerald-300">STATUS: {status}</div>
    </div>
  );
};
