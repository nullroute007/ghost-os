import React, { useState } from "react";
import { calculateSubnet, generatePassphrase, lookupDohRecords, type DohRecordV5 } from "../lib/osintV5";
export const SubnetKeygenApp: React.FC = () => {
  const [cidr, setCidr] = useState("10.42.0.0/22");
  const [pass, setPass] = useState(() => generatePassphrase(4));
  const [domain, setDomain] = useState("example.com");
  const [dns, setDns] = useState<DohRecordV5[]>([]);
  const info = calculateSubnet(cidr);
  return (
    <div className="p-3 space-y-3 text-xs font-mono overflow-auto">
      <div className="ghost-panel rounded p-2.5 space-y-1">
        <div className="flex gap-2"><input value={cidr} onChange={(e) => setCidr(e.target.value)} className="bg-black/60 border border-white/15 rounded px-2 py-1 flex-1" /><span className="text-emerald-300">Hosts: {info.hosts}</span></div>
        <div>Mask: {info.netmask} · Net: {info.network} · Bcast: {info.broadcast}</div>
      </div>
      <div className="ghost-panel rounded p-2.5 flex items-center justify-between gap-2">
        <span className="truncate">{pass}</span>
        <button onClick={() => setPass(generatePassphrase(4))} className="px-2 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">Gen Key</button>
      </div>
      <div className="ghost-panel rounded p-2.5 space-y-1.5">
        <div className="flex gap-2"><input value={domain} onChange={(e) => setDomain(e.target.value)} className="bg-black/60 border border-white/15 rounded px-2 py-1 flex-1" /><button onClick={async () => setDns(await lookupDohRecords(domain))} className="px-2 py-1 rounded bg-white/15">DoH Recon</button></div>
        {dns.map((r, i) => <div key={i} className="text-[11px] truncate">{r.type} {r.name} -&gt; {r.data}</div>)}
      </div>
    </div>
  );
};
