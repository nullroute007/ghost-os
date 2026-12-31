import React, { useState } from 'react';
export const HydraCrackerApp: React.FC = () => {
  const [t, setT] = useState('GHOST-V5-KEY');
  const [out, setOut] = useState('IDLE');
  return (
    <div className="p-3 text-xs font-mono space-y-2">
      <input value={t} onChange={(e) => setT(e.target.value)} className="bg-black/60 px-2 py-1 border border-white/15" />
      <button onClick={() => setOut('MATCHED: ' + t)} className="ml-2 px-2 py-1 bg-cyan-400 text-black">Run</button>
      <div>{out}</div>
    </div>
  );
};
