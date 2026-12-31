import React, { useState } from 'react';
import {
  calcPasswordEntropy, decodeJwtOrBase64, digestText, collectClientTelemetry,
} from '../../lib/osintCrypto';
import { inspectAndStripImage, type ExifResult } from '../../lib/exifStripper';
import { lookupDoh, type DnsRow } from '../../lib/dohLookup';
import { useGhostStore } from '../../store/useGhostStore';

export const OsintWorkbench: React.FC = () => {
  const { addAuditEvent, pushToast } = useGhostStore();
  const [tab, setTab] = useState<'pass' | 'crypto' | 'hash' | 'exif' | 'dns' | 'net'>('pass');
  const [pw, setPw] = useState('Gh0st-V5!Netrunner#2026');
  const [cryptoIn, setCryptoIn] = useState('R0hPU1R7VjVfT0ZGSUxJTkV9');
  const [hashOut, setHashOut] = useState('');
  const [exifData, setExifData] = useState<ExifResult | null>(null);
  const [domain, setDomain] = useState('example.com');
  const [dnsRows, setDnsRows] = useState<DnsRow[]>([]);
  const [telem, setTelem] = useState<Record<string, string> | null>(null);

  const entropy = calcPasswordEntropy(pw);

  const runHash = async (file?: File) => {
    const buf = file ? await file.arrayBuffer() : new TextEncoder().encode(cryptoIn);
    const [s256, s384, s512] = await Promise.all([
      digestText('SHA-256', buf), digestText('SHA-384', buf), digestText('SHA-512', buf),
    ]);
    const text = `SHA-256: ${s256}\nSHA-384: ${s384}\nSHA-512: ${s512}`;
    setHashOut(text);
    addAuditEvent(`HASH ${file?.name || 'TEXT'} -> ${s256.slice(0, 16)}...`);
  };

  return (
    <div className="h-full w-full p-3 bg-black/75 flex flex-col gap-2.5 text-xs font-mono overflow-auto">
      <div className="flex flex-wrap gap-1">
        {(['pass', 'crypto', 'hash', 'exif', 'dns', 'net'] as const).map((t) => (
          <button
            key={t}
            onClick={async () => {
              setTab(t);
              if (t === 'net' && !telem) setTelem(await collectClientTelemetry());
            }}
            className={`px-2 py-1 border font-hud text-[10px] uppercase ${tab === t ? 'border-[var(--accent-primary)] text-[var(--accent-primary)]' : 'border-white/15'}`}
          >
            {t}
          </button>
        ))}
      </div>

      {tab === 'pass' && (
        <div className="space-y-2">
          <input value={pw} onChange={(e) => setPw(e.target.value)} className="w-full bg-black/60 border border-[var(--border-glow)] px-2 py-1.5" />
          <div>ENTROPY: <strong>{entropy.bits} bits</strong> ({entropy.rating}) · EST CRACK: <strong>{entropy.crackTime}</strong></div>
        </div>
      )}

      {tab === 'crypto' && (
        <div className="space-y-2">
          <textarea value={cryptoIn} onChange={(e) => setCryptoIn(e.target.value)} rows={2} className="w-full bg-black/60 border border-[var(--border-glow)] p-2" />
          <pre className="p-2 bg-black/80 border border-white/10 whitespace-pre-wrap">{decodeJwtOrBase64(cryptoIn)}</pre>
        </div>
      )}

      {tab === 'hash' && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <button onClick={() => runHash()} className="px-2.5 py-1 border border-[var(--accent-primary)] font-hud text-[10px]">HASH TEXT</button>
            <input type="file" onChange={(e) => e.target.files?.[0] && runHash(e.target.files[0])} className="text-[10px]" />
          </div>
          <pre className="p-2 bg-black/80 border border-white/10 whitespace-pre-wrap break-all">{hashOut || 'Run SHA-256/384/512 digest.'}</pre>
        </div>
      )}

      {tab === 'exif' && (
        <div className="space-y-2">
          <input
            type="file"
            accept="image/*"
            onChange={async (e) => {
              const f = e.target.files?.[0];
              if (!f) return;
              const res = await inspectAndStripImage(f);
              setExifData(res);
              pushToast('EXIF STRIPPED', `${res.width}x${res.height} clean export ready`, 'success');
            }}
          />
          {exifData && (
            <div className="space-y-1.5">
              <div>{exifData.name} · {exifData.width}x{exifData.height} · {exifData.sizeKB}KB · EXIF:{exifData.hasExifMarker ? 'FOUND' : 'NONE'}</div>
              <a href={exifData.cleanDataUrl} download={`clean-${exifData.name}`} className="inline-block px-2.5 py-1 border border-[var(--accent-primary)] font-hud text-[10px]">
                DOWNLOAD CLEAN COPY
              </a>
            </div>
          )}
        </div>
      )}

      {tab === 'dns' && (
        <div className="space-y-2">
          <div className="flex gap-2">
            <input value={domain} onChange={(e) => setDomain(e.target.value)} className="flex-1 bg-black/60 border border-[var(--border-glow)] px-2 py-1" />
            <button
              onClick={async () => {
                const rows = await lookupDoh(domain);
                setDnsRows(rows);
                addAuditEvent(`DOH ${domain} (${rows.length} records)`);
              }}
              className="px-2.5 py-1 border border-[var(--accent-primary)] font-hud text-[10px]"
            >
              RECON
            </button>
          </div>
          <div className="max-h-40 overflow-auto border border-white/10">
            {dnsRows.map((r, i) => <div key={i} className="px-2 py-1 border-b border-white/5">{r.type} {r.name} → {r.data} (TTL {r.TTL})</div>)}
          </div>
        </div>
      )}

      {tab === 'net' && telem && (
        <div className="grid grid-cols-2 gap-1.5">
          {Object.entries(telem).map(([k, v]) => (
            <div key={k} className="border border-white/10 p-2"><span className="text-[var(--accent-secondary)] uppercase">{k}:</span> {v}</div>
          ))}
        </div>
      )}
    </div>
  );
};
