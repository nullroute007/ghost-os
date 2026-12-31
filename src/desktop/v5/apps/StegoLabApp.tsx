import React, { useState } from "react";
import { createStegoWavUrl, embedTextInPng, extractTextFromPng } from "../lib/stegoEngine";
export const StegoLabApp: React.FC = () => {
  const [secret, setSecret] = useState("GHOST{LSB_DECODED}");
  const [outUrl, setOutUrl] = useState("");
  const [extracted, setExtracted] = useState("");
  const [wavUrl, setWavUrl] = useState("");
  return (
    <div className="p-3 space-y-3 text-xs font-mono">
      <input value={secret} onChange={(e) => setSecret(e.target.value)} className="w-full bg-black/60 border border-white/15 rounded px-2.5 py-1.5" />
      <div className="flex flex-wrap gap-2 items-center">
        <label className="px-2.5 py-1 rounded bg-white/15 cursor-pointer">Embed PNG <input type="file" accept="image/png" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setOutUrl(await embedTextInPng(f, secret)); }} /></label>
        <label className="px-2.5 py-1 rounded bg-white/15 cursor-pointer">Extract PNG <input type="file" accept="image/png" hidden onChange={async (e) => { const f = e.target.files?.[0]; if (f) setExtracted(await extractTextFromPng(f)); }} /></label>
        <button onClick={() => setWavUrl(createStegoWavUrl(secret))} className="px-2.5 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">Encode WAV</button>
      </div>
      {outUrl && <a href={outUrl} download="stego-ghost.png" className="inline-block text-emerald-300 underline">Download Stego PNG</a>}
      {extracted && <div className="ghost-panel rounded p-2 text-emerald-300">Decoded: {extracted}</div>}
      {wavUrl && <audio controls src={wavUrl} className="w-full h-8" />}
    </div>
  );
};
