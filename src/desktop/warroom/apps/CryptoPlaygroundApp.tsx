import React, { useState } from "react";
export const CryptoPlaygroundApp: React.FC = () => {
  const [plain, setPlain] = useState("GHOST-WARROOM-PAYLOAD");
  const [keyHint, setKeyHint] = useState("AES-256-GCM // RSA-4096");
  const encoded = typeof window !== "undefined" ? btoa(unescape(encodeURIComponent(plain))) : "";
  return (
    <div className="p-3 space-y-2 font-mono text-xs">
      <input value={plain} onChange={(e) => setPlain(e.target.value)} className="w-full bg-black/70 border border-white/15 px-2 py-1" />
      <div className="flex justify-between text-[11px] opacity-75">
        <span>{keyHint}</span>
        <button onClick={() => setKeyHint((k) => k.includes("AES") ? "RSA-4096-OAEP // ROTATED" : "AES-256-GCM // RSA-4096")} className="px-2 py-0.5 border border-white/25">Rotate Key</button>
      </div>
      <div className="p-2 bg-black/70 border border-white/10 break-all text-cyan-300">{encoded}</div>
    </div>
  );
};
