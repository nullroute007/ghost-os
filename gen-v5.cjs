const fs = require('fs'), path = require('path');
const dir = path.join(process.cwd(), 'src', 'desktop', 'v5', 'apps');
fs.mkdirSync(dir, { recursive: true });
const write = (name, code) => fs.writeFileSync(path.join(dir, name), code.trimStart(), 'utf8');

write('TaskManagerApp.tsx', `
import React from 'react';
export const TaskManagerApp: React.FC = () => (
  <div className="p-3 text-xs font-mono">Task Manager v5 Ready</div>
);
`);

write('CodeStudioApp.tsx', `
import React, { useState } from 'react';
export const CodeStudioApp: React.FC = () => {
  const [code, setCode] = useState('<h3>GHOST-OS v5</h3>');
  return (
    <div className="p-2 grid grid-cols-2 gap-2 h-full">
      <textarea value={code} onChange={(e) => setCode(e.target.value)} className="bg-black/60 p-2 text-xs font-mono" />
      <iframe title="preview" sandbox="allow-scripts" srcDoc={code} className="w-full h-full bg-black" />
    </div>
  );
};
`);

write('PacketSnifferApp.tsx', `
import React, { useEffect, useState } from 'react';
export const PacketSnifferApp: React.FC = () => {
  const [rows, setRows] = useState<string[]>([]);
  useEffect(() => {
    const id = setInterval(() => setRows((r) => ['TCP 10.42.0.1 -> 198.51.100.4', ...r.slice(0, 29)]), 800);
    return () => clearInterval(id);
  }, []);
  return <div className="p-3 text-xs font-mono space-y-1">{rows.map((x, i) => <div key={i}>{x}</div>)}</div>;
};
`);

write('HydraCrackerApp.tsx', `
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
`);
console.log('DONE: 4 v5 apps written');
