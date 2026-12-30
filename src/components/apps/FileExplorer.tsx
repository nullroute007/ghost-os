import React, { useState } from 'react';
import { Folder, FileLock2 } from 'lucide-react';

const VFS: Record<string, string> = {
  '/root/classified/sat9_keys.enc': 'CIPHER: AES-256-GCM // KEY_FRAG=9F-A4-C1-SAT9',
  '/root/classified/valkyrie_coords.txt': 'LAT: 55.0084  LNG: 82.9357  // SECTOR_7_SECRET',
  '/root/classified/aegis_ledger.db': 'SQLITE_HEADER // 14,820 ACCOUNTS INDEXED',
  '/root/classified/readme.ghost': 'DO NOT TRANSMIT RAW DUMP WITHOUT PROXY-CHAIN >= 4',
};

export const FileExplorer: React.FC = () => {
  const [selected, setSelected] = useState<string>('/root/classified/sat9_keys.enc');
  const files = Object.keys(VFS);

  return (
    <div className="h-full w-full grid grid-cols-12 text-xs font-mono bg-black/45">
      <div className="col-span-6 border-r border-[var(--border-glow)] p-2 space-y-1 overflow-y-auto">
        <div className="flex items-center gap-1.5 text-[var(--accent-primary)] font-bold pb-1 border-b border-[var(--border-glow)]">
          <Folder size={13} /> /root/classified
        </div>
        {files.map((f) => (
          <button
            key={f}
            onClick={() => setSelected(f)}
            className={`w-full text-left px-2 py-1 rounded flex items-center gap-1.5 ${
              selected === f ? 'bg-white/10 text-[var(--accent-primary)]' : 'opacity-75 hover:opacity-100'
            }`}
          >
            <FileLock2 size={12} />
            <span className="truncate">{f.split('/').pop()}</span>
          </button>
        ))}
      </div>
      <div className="col-span-6 p-3 overflow-y-auto">
        <div className="text-[10px] font-hud text-[var(--accent-secondary)] mb-2">{selected}</div>
        <pre className="whitespace-pre-wrap text-[11px] opacity-90">{VFS[selected]}</pre>
      </div>
    </div>
  );
};
