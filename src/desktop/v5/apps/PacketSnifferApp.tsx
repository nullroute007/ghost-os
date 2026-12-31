import React, { useEffect, useState } from 'react';
export const PacketSnifferApp: React.FC = () => {
  const [rows, setRows] = useState<string[]>([]);
  useEffect(() => {
    const id = setInterval(() => setRows((r) => ['TCP 10.42.0.1 -> 198.51.100.4', ...r.slice(0, 29)]), 800);
    return () => clearInterval(id);
  }, []);
  return <div className="p-3 text-xs font-mono space-y-1">{rows.map((x, i) => <div key={i}>{x}</div>)}</div>;
};
