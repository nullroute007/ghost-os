import React, { useEffect, useState } from 'react';
import { Columns, Download } from 'lucide-react';
import { useGhostStore } from '../../store/useGhostStore';
import { VFS_FILES, CTF_FLAGS } from '../../data/v6Data';
import { decodeCrypto, queryDoh } from '../../lib/v6Osint';
import { v6Synth } from '../../audio/v6Synth';

const CMDS = ['help', 'ls', 'cat', 'grep', 'recon', 'decode', 'shield on', 'shield off', 'hydra', 'sudo lockdown', 'export', 'clear'];

const Pane: React.FC<{ id: 'A' | 'B' }> = ({ id }) => {
  const { setShieldActive, triggerDdosPulse, setLockdown, addXp, captureFlag, addAuditEvent, auditLog, capturedFlags, xp } = useGhostStore();
  const [lines, setLines] = useState<string[]>([`PANE ${id} // GHOST-OS v4+ ready.`]);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);

  const run = async (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    setHist((h) => [line, ...h]);
    setHIdx(-1);
    addAuditEvent(`[${id}] ${line}`);
    setLines((p) => [...p, `# ${line}`]);
    const [cmd, ...args] = line.split(/\s+/);

    if (cmd === 'clear') return setLines([]);
    if (cmd === 'help') return setLines((p) => [...p, CMDS.join(' | ')]);
    if (cmd === 'ls') return setLines((p) => [...p, Object.keys(VFS_FILES).join('  ')]);
    if (cmd === 'cat') {
      const f = Object.entries(VFS_FILES).find(([k]) => k.endsWith(args[0] || ''));
      return setLines((p) => [...p, f ? f[1] : 'Not found']);
    }
    if (cmd === 'grep') {
      const q = (args[0] || '').toLowerCase();
      const hits = Object.entries(VFS_FILES).filter(([, v]) => v.toLowerCase().includes(q));
      if (q.includes('token')) { captureFlag(CTF_FLAGS[1].flag); addXp(CTF_FLAGS[1].xp); }
      return setLines((p) => [...p, ...(hits.length ? hits.map(([k, v]) => `${k}: ${v}`) : ['No match'])]);
    }
    if (cmd === 'recon') {
      const rows = await queryDoh(args[0] || 'example.com');
      captureFlag(CTF_FLAGS[0].flag); addXp(CTF_FLAGS[0].xp);
      return setLines((p) => [...p, ...rows.slice(0, 5).map((r) => `${r.type} ${r.name} -> ${r.data}`)]);
    }
    if (cmd === 'decode') {
      const out = decodeCrypto(args.join(' '));
      if (out.includes('GHOST{')) { captureFlag(CTF_FLAGS[2].flag); addXp(CTF_FLAGS[2].xp); }
      return setLines((p) => [...p, out]);
    }
    if (cmd === 'shield') {
      const on = args[0] !== 'off';
      setShieldActive(on);
      if (on) { captureFlag(CTF_FLAGS[3].flag); addXp(CTF_FLAGS[3].xp); }
      return setLines((p) => [...p, `Hex shield ${on ? 'ON' : 'OFF'}`]);
    }
    if (cmd === 'hydra') {
      triggerDdosPulse();
      v6Synth.tone(520, 0.2, 'sawtooth');
      return setLines((p) => [...p, '0x7FF0 SYN_FLOOD // SHIELD INTERCEPTING']);
    }
    if (line === 'sudo lockdown') {
      setLockdown(true);
      v6Synth.speak('Warning. Lockdown engaged.');
      return;
    }
    if (cmd === 'export') {
      const blob = new Blob([JSON.stringify({ xp, capturedFlags, auditLog }, null, 2)], { type: 'application/json' });
      const url = URL.createObjectURL(blob);
      const a = document.createElement('a');
      a.href = url; a.download = 'ghost-os-v4-audit.json'; a.click();
      URL.revokeObjectURL(url);
      return;
    }
    setLines((p) => [...p, `Unknown: ${line}`]);
  };

  return (
    <div className="flex-1 min-w-0 h-full flex flex-col border border-white/10 bg-black/75 p-2 text-xs font-mono">
      <div className="flex-1 overflow-y-auto space-y-0.5">{lines.map((l, i) => <div key={i} className="whitespace-pre-wrap break-all">{l}</div>)}</div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          v6Synth.tone(900, 0.03, 'square', id === 'A' ? -0.3 : 0.3);
          if (e.key === 'Enter') { void run(input); setInput(''); }
          else if (e.key === 'Tab') { e.preventDefault(); const m = CMDS.find((c) => c.startsWith(input)); if (m) setInput(m); }
          else if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); const i = Math.min(hist.length - 1, hIdx + 1); setHIdx(i); setInput(hist[i]); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); const i = Math.max(-1, hIdx - 1); setHIdx(i); setInput(i === -1 ? '' : hist[i]); }
        }}
        placeholder="recon example.com | grep TOKEN | shield on | sudo lockdown"
        className="mt-1.5 bg-black/60 border border-[var(--border-glow)] px-2 py-1 outline-none"
      />
    </div>
  );
};

export const V6TmuxShell: React.FC = () => {
  const [split, setSplit] = useState(false);
  const { xp, capturedFlags, auditLog } = useGhostStore();
  useEffect(() => {
    const onKey = (e: KeyboardEvent) => { if (e.ctrlKey && e.key.toLowerCase() === 'b') { e.preventDefault(); setSplit((s) => !s); } };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const saveJson = () => {
    const blob = new Blob([JSON.stringify({ xp, capturedFlags, auditLog }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ghost-os-v4-audit.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full flex flex-col">
      <div className="h-7 px-2 border-b border-[var(--border-glow)] flex items-center justify-between text-[10px] bg-black/60 font-mono">
        <span>XP {xp} · FLAGS {capturedFlags.length}/4</span>
        <div className="flex gap-1.5">
          <button onClick={() => setSplit((s) => !s)} className="px-1.5 py-0.5 border border-white/15 flex items-center gap-1"><Columns size={10} />Ctrl+B</button>
          <button onClick={saveJson} className="px-1.5 py-0.5 border border-[var(--accent-primary)] flex items-center gap-1"><Download size={10} />JSON</button>
        </div>
      </div>
      <div className="flex-1 flex gap-1.5 p-1.5 overflow-hidden"><Pane id="A" />{split && <Pane id="B" />}</div>
    </div>
  );
};
