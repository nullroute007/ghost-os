import React, { useState } from "react";
export const PhantomMentorApp: React.FC = () => {
  const [q, setQ] = useState("");
  const [log, setLog] = useState<string[]>(["PHANTOM: Ask me about recon, stego, vault PIN, or pipe chains."]);
  const reply = () => {
    const t = q.trim(); if (!t) return;
    const low = t.toLowerCase();
    const ans = low.includes("vault") ? "Vault PIN is 1337. Decode R0hPU1R7VkFVTFRfV0lOfQ== in OSINT Lab."
      : low.includes("recon") ? "Use DoH Recon in Subnet & Keygen to pull A/AAAA/MX/TXT records."
      : "Chain shell commands with && or | and keep EXIF stripped before sharing media.";
    setLog((p) => [...p, "YOU: " + t, "PHANTOM: " + ans]);
    setQ("");
  };
  return (
    <div className="p-3 flex flex-col h-full gap-2 text-xs font-mono">
      <div className="flex-1 overflow-auto space-y-1.5">{log.map((m, i) => <div key={i} className="ghost-panel rounded p-2">{m}</div>)}</div>
      <div className="flex gap-2"><input value={q} onChange={(e) => setQ(e.target.value)} onKeyDown={(e) => e.key === "Enter" && reply()} placeholder="Ask PHANTOM..." className="flex-1 bg-black/60 border border-white/15 rounded px-2.5 py-1.5" /><button onClick={reply} className="px-3 py-1.5 rounded bg-[var(--accent-primary)] text-black font-semibold">Send</button></div>
    </div>
  );
};
