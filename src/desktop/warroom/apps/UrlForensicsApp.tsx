import React, { useState } from "react";
import { analyzeUrlForensics } from "../lib/forensicEngines";
export const UrlForensicsApp: React.FC = () => {
  const [raw, setRaw] = useState("http://198.51.100.77/login/verify-wallet");
  const res = analyzeUrlForensics(raw);
  return (
    <div className="p-3 space-y-2 font-mono text-xs">
      <input value={raw} onChange={(e) => setRaw(e.target.value)} className="w-full bg-black/70 border border-white/15 px-2 py-1" />
      <div className="p-2 bg-black/70 border border-white/10 space-y-1">
        <div>RISK SCORE: <span className="text-rose-400 font-bold">{res.riskScore}/99</span></div>
        <div>HTTPS: {res.isHttps ? "YES" : "NO"} · IP HOST: {res.hasIpHost ? "YES" : "NO"}</div>
        <div>KEYWORDS: {res.suspiciousWords.join(", ") || "none"}</div>
      </div>
    </div>
  );
};
