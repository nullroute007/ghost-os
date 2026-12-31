import React, { useState } from 'react';
import QRCode from 'qrcode';
import { calcEntropy, decodeCrypto, hashBuffer, stripImageExif, queryDoh } from '../../lib/v6Osint';

export const V6OsintLab: React.FC = () => {
  const [tab, setTab] = useState<'pass' | 'crypto' | 'hash' | 'exif' | 'dns' | 'qr'>('pass');
  const [pw, setPw] = useState('Gh0st-V4!Netrunner');
  const [txt, setTxt] = useState('R0hPU1R7VjR9');
  const [hashOut, setHashOut] = useState('');
  const [exifOut, setExifOut] = useState<{ name: string; w: number; h: number; url: string } | null>(null);
  const [domain, setDomain] = useState('example.com');
  const [dns, setDns] = useState<Array<{ type: string; name: string; data: string }>>([]);
  const [qr, setQr] = useState('');

  const ent = calcEntropy(pw);
  const genQr = async () => setQr(await QRCode.toDataURL(txt || 'GHOST-OS-V4', { width: 132, margin: 1 }));

  return (
    <div className="h-full p-2.5 flex flex-col gap-2 text-xs font-mono overflow-auto bg-black/75">
      <div className="flex flex-wrap gap-1">
        {(['pass', 'crypto', 'hash', 'exif', 'dns', 'qr'] as const).map((t) => (
          <button
            key={t}
            onClick={async () => { setTab(t); if (t === 'qr') await genQr(); }}
            className={`px-2 py-0.5 border text-[10px] uppercase ${tab === t ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]' : 'border-white/15'}`}
          >
            {t}
          </button>
        ))}
      </div>
      {tab === 'pass' && (
        <div>
          <input value={pw} onChange={(e) => setPw(e.target.value)} className="w-full bg-black/60 border border-[var(--border-glow)] px-2 py-1 mb-1" />
          <div>{ent.bits} bits · {ent.label} · ETA {ent.eta}</div>
        </div>
      )}
      {tab === 'crypto' && (
        <div className="space-y-1">
          <textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={2} className="w-full bg-black/60 border border-[var(--border-glow)] p-1.5" />
          <pre className="p-1.5 bg-black/80 whitespace-pre-wrap">{decodeCrypto(txt)}</pre>
        </div>
      )}
      {tab === 'hash' && (
        <div className="space-y-1">
          <div className="flex gap-2">
            <button
              onClick={async () => {
                const b = new TextEncoder().encode(txt).buffer;
                const [a, c, d] = await Promise.all([hashBuffer('SHA-256', b), hashBuffer('SHA-384', b), hashBuffer('SHA-512', b)]);
                setHashOut(`256:${a}\n384:${c}\n512:${d}`);
              }}
              className="px-2 py-0.5 border border-[var(--accent-primary)]"
            >
              HASH
            </button>
            <input type="file" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; setHashOut('SHA-256: ' + (await hashBuffer('SHA-256', await f.arrayBuffer()))); }} className="text-[10px]" />
          </div>
          <pre className="text-[10px] break-all">{hashOut}</pre>
        </div>
      )}
      {tab === 'exif' && (
        <div className="space-y-1">
          <input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const r = await stripImageExif(f); setExifOut({ name: r.name, w: r.width, h: r.height, url: r.cleanUrl }); }} className="text-[10px]" />
          {exifOut && <div className="flex items-center gap-2"><span>{exifOut.name} {exifOut.w}x{exifOut.h}</span><a href={exifOut.url} download={`clean-${exifOut.name}`} className="px-2 py-0.5 border border-[var(--accent-primary)]">SAVE</a></div>}
        </div>
      )}
      {tab === 'dns' && (
        <div className="space-y-1">
          <div className="flex gap-1">
            <input value={domain} onChange={(e) => setDomain(e.target.value)} className="flex-1 bg-black/60 border border-[var(--border-glow)] px-2 py-0.5" />
            <button onClick={async () => setDns(await queryDoh(domain))} className="px-2 border border-[var(--accent-primary)]">RECON</button>
          </div>
          {dns.map((r, i) => <div key={i} className="text-[10px]">{r.type} {r.name} → {r.data}</div>)}
        </div>
      )}
      {tab === 'qr' && (
        <div className="flex items-center gap-3">
          <input value={txt} onChange={(e) => setTxt(e.target.value)} className="flex-1 bg-black/60 border border-[var(--border-glow)] px-2 py-1" />
          <button onClick={genQr} className="px-2 py-1 border border-[var(--accent-primary)]">GEN</button>
          {qr && <img src={qr} alt="QR" className="w-20 h-20" />}
        </div>
      )}
    </div>
  );
};
