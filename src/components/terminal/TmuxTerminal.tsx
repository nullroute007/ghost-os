import React, { useState, useEffect } from 'react';
import { Columns, Download, Shield } from 'lucide-react';
import { useGhostStore } from '../../store/useGhostStore';
import { CTF_MISSIONS } from '../../data/ctfMissions';
import { decodeJwtOrBase64, collectClientTelemetry } from '../../lib/osintCrypto';
import { lookupDoh } from '../../lib/dohLookup';
import { soundEngine } from '../../audio/SoundEngine';

const VFS: Record<string, string> = {
  '/root/notes.txt': 'Use recon example.com, grep KEY, and decode R0hPU1R7VjVfT0ZGSUxJTkV9.',
  '/var/log/auth.log': 'sshd[88]: Accepted publickey root KEY=GHOST{AUTH_TRACE_99}',
  '/etc/ghost/config.yml': 'mode: war-room-v5\nshield: armable',
  '~/.ssh/id_ed25519.pub': 'ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGHOSTV5 ghost@warroom',
};

const CMDS = ['help', 'whoami', 'netstat', 'recon', 'decode', 'ls', 'cd', 'cat', 'tree', 'grep', 'mission', 'hydra', 'sniff', 'shield', 'sudo lockdown', 'export', 'clear'];

interface PaneProps { id: 'A' | 'B'; onExport: () => void }

const TermPane: React.FC<PaneProps> = ({ id, onExport }) => {
  const {
    setShieldActive, triggerDdosPulse, setLockdown, addXp, addAuditEvent,
    capturedFlags, captureFlag, pushToast,
  } = useGhostStore();
  const [cwd, setCwd] = useState('/root');
  const [lines, setLines] = useState<string[]>([`PANE ${id} // GHOST-OS v5 shell ready. Type "mission start" or "help".`]);
  const [input, setInput] = useState('');
  const [hist, setHist] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);

  const run = async (raw: string) => {
    const line = raw.trim();
    if (!line) return;
    setHist((h) => [line, ...h]);
    setHIdx(-1);
    addAuditEvent(`[PANE ${id}] ${line}`);
    setLines((p) => [...p, `${cwd}# ${line}`]);

    const [cmd, ...args] = line.split(/\s+/);
    if (cmd === 'clear') return setLines([]);
    if (cmd === 'help') return setLines((p) => [...p, CMDS.join(', ')]);
    if (cmd === 'ls') return setLines((p) => [...p, Object.keys(VFS).join('  ')]);
    if (cmd === 'cd') return setCwd(args[0] || '/root');
    if (cmd === 'tree') return setLines((p) => [...p, '/root', '├── notes.txt', '/var/log/auth.log', '/etc/ghost/config.yml']);
    if (cmd === 'cat') {
      const match = Object.entries(VFS).find(([k]) => k.endsWith(args[0] || ''));
      return setLines((p) => [...p, match ? match[1] : 'File not found.']);
    }
    if (cmd === 'grep') {
      const q = (args[0] || '').toLowerCase();
      const hits = Object.entries(VFS).filter(([, v]) => v.toLowerCase().includes(q));
      if (q.includes('key')) { captureFlag(CTF_MISSIONS[1].flag); addXp(CTF_MISSIONS[1].xp); }
      return setLines((p) => [...p, ...(hits.length ? hits.map(([k, v]) => `${k}: ${v}`) : ['No matches'])]);
    }
    if (cmd === 'decode') {
      const out = decodeJwtOrBase64(args.join(' '));
      if (out.includes('GHOST{')) { captureFlag(CTF_MISSIONS[2].flag); addXp(CTF_MISSIONS[2].xp); }
      return setLines((p) => [...p, out]);
    }
    if (cmd === 'whoami' || cmd === 'netstat') {
      const t = await collectClientTelemetry();
      captureFlag(CTF_MISSIONS[3].flag); addXp(CTF_MISSIONS[3].xp);
      return setLines((p) => [...p, JSON.stringify(t)]);
    }
    if (cmd === 'recon') {
      const rows = await lookupDoh(args[0] || 'example.com');
      captureFlag(CTF_MISSIONS[0].flag); addXp(CTF_MISSIONS[0].xp);
      return setLines((p) => [...p, ...rows.slice(0, 6).map((r) => `${r.type} ${r.name} → ${r.data}`)]);
    }
    if (cmd === 'mission') {
      return setLines((p) => [
        ...p,
        `FLAGS CAPTURED: ${capturedFlags.length}/${CTF_MISSIONS.length}`,
        ...CTF_MISSIONS.map((m) => `[${capturedFlags.includes(m.flag) ? 'X' : ' '}] ${m.code}: ${m.brief}`),
      ]);
    }
    if (cmd === 'shield') {
      const on = args[0] !== 'off';
      setShieldActive(on);
      if (on) { captureFlag(CTF_MISSIONS[4].flag); addXp(CTF_MISSIONS[4].xp); }
      return setLines((p) => [...p, `3D Hex Firewall Shield -> ${on ? 'ACTIVE' : 'OFF'}`]);
    }
    if (cmd === 'hydra' || cmd === 'sniff') {
      triggerDdosPulse();
      soundEngine.playKlaxon();
      return setLines((p) => [...p, `0x7FF0 45 00 00 3c SYN_FLOOD :: ${cmd.toUpperCase()} STREAM ACTIVE`]);
    }
    if (line === 'sudo lockdown') {
      setLockdown(true);
      soundEngine.playKlaxon();
      pushToast('RED ALERT', 'sudo lockdown engaged', 'danger');
      return;
    }
    if (cmd === 'export') { onExport(); return; }
    setLines((p) => [...p, `Unknown command: ${line}`]);
  };

  return (
    <div className="flex-1 min-w-0 h-full flex flex-col border border-white/10 bg-black/75 p-2 font-mono text-xs">
      <div className="flex-1 overflow-y-auto space-y-0.5">
        {lines.map((l, i) => <div key={i} className="whitespace-pre-wrap break-all">{l}</div>)}
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (e.key === 'Enter') { run(input); setInput(''); }
          else if (e.key === 'Tab') { e.preventDefault(); const m = CMDS.find((c) => c.startsWith(input)); if (m) setInput(m); }
          else if (e.key === 'ArrowUp' && hist.length) { e.preventDefault(); const i = Math.min(hist.length - 1, hIdx + 1); setHIdx(i); setInput(hist[i]); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); const i = Math.max(-1, hIdx - 1); setHIdx(i); setInput(i === -1 ? '' : hist[i]); }
        }}
        placeholder="recon example.com | grep KEY | shield on | sudo lockdown"
        className="mt-1.5 bg-black/60 border border-[var(--border-glow)] px-2 py-1 outline-none"
      />
    </div>
  );
};

export const TmuxTerminal: React.FC = () => {
  const [split, setSplit] = useState(false);
  const { auditLog, capturedFlags, xp } = useGhostStore();

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.ctrlKey && e.key.toLowerCase() === 'b') { e.preventDefault(); setSplit((s) => !s); }
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  const exportReport = () => {
    const blob = new Blob([JSON.stringify({ xp, capturedFlags, auditLog }, null, 2)], { type: 'application/json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = 'ghost-os-v5-audit.json'; a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="h-full w-full flex flex-col">
      <div className="h-7 px-2 border-b border-[var(--border-glow)] flex items-center justify-between bg-black/60 text-[10px] font-hud">
        <span className="flex items-center gap-1 text-[var(--accent-primary)]"><Shield size={11} /> RANK: {xp >= 900 ? 'PHANTOM' : xp >= 400 ? 'NETRUNNER' : 'SCRIPT KIDDIE'}</span>
        <div className="flex gap-2">
          <button onClick={() => setSplit((s) => !s)} className="flex items-center gap-1 px-1.5 py-0.5 border border-white/15"><Columns size={10} /> Ctrl+B</button>
          <button onClick={exportReport} className="flex items-center gap-1 px-1.5 py-0.5 border border-[var(--accent-primary)]"><Download size={10} /> Export</button>
        </div>
      </div>
      <div className="flex-1 flex gap-1.5 p-1.5 overflow-hidden">
        <TermPane id="A" onExport={exportReport} />
        {split && <TermPane id="B" onExport={exportReport} />}
      </div>
    </div>
  );
};
