import React, { useEffect, useState } from 'react';
import { Terminal, Folder, Globe, Shield, Flag, FileText, Settings, Trash2, Wifi, Volume2, VolumeX, Bell, Lock, LayoutGrid, Mic, Fingerprint } from 'lucide-react';
import QRCode from 'qrcode';
import { useDesktopStore, type AppId, type OsTheme, type WallpaperMode } from '../store/useDesktopStore';
import { desktopAudio } from '../audio/DesktopAudio';
import { DesktopWallpaper } from '../wallpaper/DesktopWallpaper';
import { DesktopWindow } from '../windowing/DesktopWindow';
import { INITIAL_FS, type FsSection } from '../data/defaultFs';
import { MISSIONS, rankFromXp } from '../data/missions';
import { passwordMetrics, decodeToken, shaDigest, stripExifCanvas, inspectDevice } from '../lib/cyberTools';

const ICONS: Array<{ id: AppId; label: string; icon: React.ComponentType<{ size?: number }> }> = [
  { id: 'terminal', label: 'Terminal', icon: Terminal },
  { id: 'explorer', label: 'Explorer', icon: Folder },
  { id: 'radar', label: '3D Radar', icon: Globe },
  { id: 'osint', label: 'OSINT Lab', icon: Shield },
  { id: 'missions', label: 'Missions', icon: Flag },
  { id: 'notepad', label: 'Notepad', icon: FileText },
  { id: 'settings', label: 'Settings', icon: Settings },
  { id: 'trash', label: 'Recycle Bin', icon: Trash2 },
];

const SmartTerminal: React.FC = () => {
  const { fs, createFsItem, completeFlag } = useDesktopStore();
  const [lines, setLines] = useState<string[]>(['GHOST-OS v4 Desktop Terminal ready.']);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [hIdx, setHIdx] = useState(-1);
  const [hacker, setHacker] = useState(false);

  const exec = async (raw: string) => {
    const cmd = raw.trim(); if (!cmd) return;
    setHistory((h) => [cmd, ...h]); setHIdx(-1);
    setLines((p) => [...p, `$ ${cmd}`]);
    const [head, ...rest] = cmd.split(/\s+/);
    if (head === 'clear') { setLines([]); return; }
    if (head === 'help') { setLines((p) => [...p, 'Commands: ls, cat <name>, grep <word>, mkdir <name>, whoami, clear']); return; }
    if (head === 'ls') { setLines((p) => [...p, fs.filter((f) => f.section !== 'trash').map((f) => f.name).join('  ')]); return; }
    if (head === 'cat') { const found = fs.find((f) => f.name.includes(rest[0] || '')); setLines((p) => [...p, found?.content || 'Not found']); return; }
    if (head === 'grep') { const q = (rest[0] || '').toLowerCase(); if (q.includes('token')) completeFlag('GHOST{LOG_TRACE}', 220); const hits = fs.filter((f) => (f.content || '').toLowerCase().includes(q)); setLines((p) => [...p, ...(hits.length ? hits.map((h) => `${h.name}: ${h.content}`) : ['No match'])]); return; }
    if (head === 'mkdir') { createFsItem(rest[0] || 'dir', 'folder', 'desktop'); setLines((p) => [...p, 'Created']); return; }
    if (head === 'whoami') { completeFlag('GHOST{SYS_AUDITED}', 150); const info = await inspectDevice(); setLines((p) => [...p, JSON.stringify(info)]); return; }
    setLines((p) => [...p, `Unknown: ${cmd}`]);
  };

  return (
    <div className="h-full flex flex-col p-2.5 gap-2 text-xs font-mono bg-black/60">
      <div className="flex-1 overflow-y-auto space-y-1">{lines.map((l, i) => <div key={i} className="whitespace-pre-wrap">{l}</div>)}</div>
      <div className="flex flex-wrap gap-1">
        {['help', 'ls', 'cat auth.log', 'grep TOKEN', 'whoami', 'clear'].map((c) => <button key={c} onClick={() => void exec(c)} className="px-2 py-0.5 rounded bg-white/10 text-[10px]">{c}</button>)}
        <button onClick={() => setHacker((h) => !h)} className={`px-2 py-0.5 rounded text-[10px] border ${hacker ? 'border-[var(--accent-primary)]' : 'border-white/15'}`}>Hacker Mode</button>
      </div>
      <input
        value={input}
        onChange={(e) => setInput(e.target.value)}
        onKeyDown={(e) => {
          if (hacker && e.key.length === 1) { e.preventDefault(); setLines((p) => [...p, `ROP_GADGET_0x${Math.floor(Math.random() * 999)}`]); return; }
          if (e.key === 'Enter') { void exec(input); setInput(''); }
          else if (e.key === 'Tab') { e.preventDefault(); const m = ['help', 'ls', 'cat', 'grep', 'mkdir', 'whoami', 'clear'].find((c) => c.startsWith(input)); if (m) setInput(m); }
          else if (e.key === 'ArrowUp' && history.length) { e.preventDefault(); const i = Math.min(history.length - 1, hIdx + 1); setHIdx(i); setInput(history[i]); }
          else if (e.key === 'ArrowDown') { e.preventDefault(); const i = Math.max(-1, hIdx - 1); setHIdx(i); setInput(i === -1 ? '' : history[i]); }
        }}
        placeholder="Type command..."
        className="bg-black/60 border border-white/15 rounded px-2.5 py-1.5 outline-none"
      />
    </div>
  );
};

const FileExplorer: React.FC = () => {
  const { fs, vaultUnlocked, unlockVault, createFsItem, renameFsItem, moveToTrash, restoreFromTrash, emptyTrash, setActiveFileId, openApp, completeFlag } = useDesktopStore();
  const [sec, setSec] = useState<FsSection>('desktop');
  const [pin, setPin] = useState('');
  const [grid, setGrid] = useState(true);
  const [q, setQ] = useState('');
  const items = fs.filter((n) => n.section === sec && n.name.toLowerCase().includes(q.toLowerCase()));

  return (
    <div className="h-full flex text-xs" onDragOver={(e) => e.preventDefault()} onDrop={async (e) => { e.preventDefault(); for (const f of Array.from(e.dataTransfer.files)) createFsItem(f.name, 'file', sec, await f.text().catch(() => 'Binary')); }}>
      <aside className="w-32 border-r border-white/10 p-2 space-y-1 bg-black/30">
        {(['desktop', 'documents', 'vault', 'logs', 'trash'] as FsSection[]).map((s) => (
          <button key={s} onClick={() => setSec(s)} className={`w-full text-left px-2 py-1.5 rounded capitalize ${sec === s ? 'bg-white/15 text-[var(--accent-primary)]' : 'hover:bg-white/10'}`}>{s}</button>
        ))}
      </aside>
      <div className="flex-1 p-3 flex flex-col gap-2">
        {sec === 'vault' && !vaultUnlocked ? (
          <div className="flex items-center gap-2"><input type="password" value={pin} onChange={(e) => setPin(e.target.value)} placeholder="PIN 1337" className="bg-black/60 border border-white/20 rounded px-2 py-1" /><button onClick={() => { if (unlockVault(pin)) completeFlag('GHOST{VAULT_OPEN}', 300); }} className="px-3 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">Unlock</button></div>
        ) : (
          <>
            <div className="flex gap-2">
              <input value={q} onChange={(e) => setQ(e.target.value)} placeholder="Search..." className="flex-1 bg-black/50 border border-white/15 rounded px-2 py-1" />
              <button onClick={() => createFsItem(`note_${Date.now().toString().slice(-3)}.txt`, 'file', sec, '')} className="px-2 py-1 border border-white/15 rounded">+Note</button>
              <button onClick={() => setGrid((g) => !g)} className="px-2 py-1 border border-white/15 rounded">{grid ? 'List' : 'Grid'}</button>
              {sec === 'trash' && <button onClick={emptyTrash} className="px-2 py-1 border border-rose-400/50 text-rose-300 rounded">Empty</button>}
            </div>
            <div className={grid ? 'grid grid-cols-3 gap-2' : 'space-y-1'}>
              {items.map((n) => (
                <div key={n.id} className="ghost-panel rounded-lg p-2 space-y-1">
                  <button onClick={() => { setActiveFileId(n.id); openApp('notepad'); }} className="block truncate font-medium">{n.type === 'folder' ? '📁' : '📄'} {n.name}</button>
                  <div className="flex gap-2 text-[10px]">
                    <button onClick={() => { const v = prompt('Rename', n.name); if (v) renameFsItem(n.id, v); }} className="underline">Rename</button>
                    {sec === 'trash' ? <button onClick={() => restoreFromTrash(n.id)} className="text-emerald-300">Restore</button> : <button onClick={() => moveToTrash(n.id)} className="text-rose-300">Delete</button>}
                  </div>
                </div>
              ))}
            </div>
          </>
        )}
      </div>
    </div>
  );
};

const OsintLab: React.FC = () => {
  const [tab, setTab] = useState<'device' | 'pass' | 'crypto' | 'exif' | 'qr'>('device');
  const [info, setInfo] = useState<Record<string, string | number> | null>(null);
  const [pw, setPw] = useState('Gh0st-V4!2026');
  const [txt, setTxt] = useState('R0hPU1R7VkFVTFRfV0lOfQ==');
  const [hash, setHash] = useState('');
  const [exif, setExif] = useState<{ name: string; w: number; h: number; url: string } | null>(null);
  const [qr, setQr] = useState('');
  const pm = passwordMetrics(pw);
  return (
    <div className="p-3 space-y-2 text-xs">
      <div className="flex gap-1 flex-wrap">
        {(['device', 'pass', 'crypto', 'exif', 'qr'] as const).map((t) => (
          <button key={t} onClick={async () => { setTab(t); if (t === 'device' && !info) setInfo(await inspectDevice()); if (t === 'qr') setQr(await QRCode.toDataURL(txt || 'GHOST-OS', { width: 140 })); }} className={`px-2 py-1 rounded border uppercase text-[10px] ${tab === t ? 'border-[var(--accent-primary)]' : 'border-white/15'}`}>{t}</button>
        ))}
      </div>
      {tab === 'device' && <div className="grid grid-cols-2 gap-2">{Object.entries(info || {}).map(([k, v]) => <div key={k} className="ghost-panel rounded p-2"><div className="opacity-65 text-[10px]">{k}</div><div>{String(v)}</div></div>)}</div>}
      {tab === 'pass' && <div className="space-y-1"><input value={pw} onChange={(e) => setPw(e.target.value)} className="w-full bg-black/50 border border-white/15 rounded px-2 py-1.5" /><div>{pm.bits} bits · {pm.strength} · ETA {pm.crackEta}</div></div>}
      {tab === 'crypto' && <div className="space-y-1"><textarea value={txt} onChange={(e) => setTxt(e.target.value)} rows={2} className="w-full bg-black/50 border border-white/15 rounded p-2 font-mono" /><pre className="p-2 bg-black/50 rounded whitespace-pre-wrap">{decodeToken(txt)}</pre><button onClick={async () => setHash('SHA-256: ' + (await shaDigest('SHA-256', new TextEncoder().encode(txt).buffer)))} className="px-2 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">Hash</button><div className="break-all font-mono">{hash}</div></div>}
      {tab === 'exif' && <div className="space-y-1"><input type="file" accept="image/*" onChange={async (e) => { const f = e.target.files?.[0]; if (!f) return; const r = await stripExifCanvas(f); setExif({ name: r.name, w: r.width, h: r.height, url: r.cleanUrl }); }} />{exif && <a href={exif.url} download={`clean-${exif.name}`} className="inline-block px-2 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">Download Clean ({exif.w}x{exif.h})</a>}</div>}
      {tab === 'qr' && qr && <img src={qr} alt="QR" className="w-28 h-28 rounded" />}
    </div>
  );
};

export const GhostDesktopWorkspace: React.FC = () => {
  const { locked, setLocked, callsign, setCallsign, theme, setTheme, customAccent, setCustomAccent, wallpaper, setWallpaper, muted, volume, setAudio, lockdown, setLockdown, notifications, pushNotice, xp, flags, completeFlag, fs, activeFileId, setActiveFileId, updateFileContent, iconPositions, setIconPos, arrangeIcons, createFsItem, windows, openApp, restoreFromTrash, emptyTrash } = useDesktopStore();
  const [clock, setClock] = useState('');
  const [menu, setMenu] = useState<{ x: number; y: number } | null>(null);
  const [startOpen, setStartOpen] = useState(false);
  const [bellOpen, setBellOpen] = useState(false);
  const [spotOpen, setSpotOpen] = useState(false);
  const [spotQ, setSpotQ] = useState('');
  const [dragIcon, setDragIcon] = useState<AppId | null>(null);

  useEffect(() => {
    document.documentElement.setAttribute('data-os-theme', theme);
    document.documentElement.style.setProperty('--accent-primary', customAccent);
  }, [theme, customAccent]);

  useEffect(() => {
    const tick = () => setClock(new Date().toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' }));
    tick(); const id = setInterval(tick, 1000);
    const onKey = (e: KeyboardEvent) => { if ((e.ctrlKey || e.metaKey) && e.key.toLowerCase() === 'k') { e.preventDefault(); setSpotOpen((o) => !o); } };
    window.addEventListener('keydown', onKey);
    return () => { clearInterval(id); window.removeEventListener('keydown', onKey); };
  }, []);

  if (locked) {
    return (
      <div className="fixed inset-0 z-50 bg-[#04070d]/95 flex flex-col items-center justify-center gap-4">
        <Fingerprint size={52} className="text-[var(--accent-primary)] animate-pulse" />
        <div className="text-lg tracking-[0.22em] font-semibold">GHOST-OS v4 DESKTOP</div>
        <input value={callsign} onChange={(e) => setCallsign(e.target.value)} className="bg-black/60 border border-white/20 rounded-lg px-4 py-2 text-sm text-center" />
        <button onClick={() => { desktopAudio.playChime(); setLocked(false); }} className="px-6 py-2 rounded-xl bg-[var(--accent-primary)] text-black font-semibold text-sm">Unlock Desktop</button>
      </div>
    );
  }

  const activeNote = fs.filter((f) => f.type === 'file' && f.section !== 'trash').find((f) => f.id === activeFileId) || INITIAL_FS[0];
  const trash = fs.filter((f) => f.section === 'trash');

  return (
    <div className="relative w-screen h-screen overflow-hidden" onContextMenu={(e) => { e.preventDefault(); setMenu({ x: e.clientX, y: e.clientY }); }} onClick={() => { setMenu(null); setStartOpen(false); }}>
      <DesktopWallpaper />
      <header className="fixed top-0 inset-x-0 h-9 z-40 ghost-panel px-3 flex items-center justify-between text-xs" onClick={(e) => e.stopPropagation()}>
        <div className="flex items-center gap-2"><strong className="text-[var(--accent-primary)]">GHOST-OS v4</strong><span className="opacity-75">{callsign} · {rankFromXp(xp)}</span></div>
        <div className="flex items-center gap-2">
          <select value={theme} onChange={(e) => { const t = e.target.value as OsTheme; setTheme(t); if (t === 'crimson') completeFlag('GHOST{RED_OPERATOR}', 250); }} className="bg-black/60 border border-white/15 rounded px-1.5 py-0.5 text-[11px]">
            <option value="cyan">Neon Cyan</option><option value="emerald">Matrix Emerald</option><option value="crimson">Crimson Alert</option><option value="gold">Champagne Gold</option><option value="arctic">Arctic Dark</option>
          </select>
          <Wifi size={14} className="text-[var(--accent-primary)]" />
          <button onClick={() => setAudio(!muted, volume)}>{muted ? <VolumeX size={14} /> : <Volume2 size={14} />}</button>
          <button onClick={() => setBellOpen((o) => !o)}><Bell size={14} /></button>
          <button onClick={() => setLocked(true)}><Lock size={13} /></button>
        </div>
      </header>

      {bellOpen && <div className="fixed top-10 right-3 z-50 w-64 ghost-panel rounded-lg p-2 space-y-1 text-[11px]">{notifications.map((n, i) => <div key={i}>{n}</div>)}</div>}
      <div className="fixed top-12 right-4 z-10 ghost-panel rounded-xl p-3 w-48 pointer-events-none hidden sm:block"><div className="text-xl text-[var(--accent-primary)]">{clock}</div><div className="text-[11px] opacity-80">{flags.length}/4 Flags · {xp} XP</div></div>

      {ICONS.map(({ id, label, icon: Icon }) => {
        const pos = iconPositions[id];
        return (
          <button key={id} style={{ left: pos.x, top: pos.y }} onMouseDown={() => setDragIcon(id)} onMouseUp={(e) => { if (dragIcon === id) { setIconPos(id, Math.max(12, e.clientX - 36), Math.max(44, e.clientY - 36)); setDragIcon(null); } }} onClick={() => { desktopAudio.playClick(); openApp(id); }} className="fixed w-20 flex flex-col items-center gap-1 p-2 rounded-lg hover:bg-white/10 z-10 hidden md:flex">
            <div className="w-10 h-10 rounded-xl ghost-panel flex items-center justify-center text-[var(--accent-primary)]"><Icon size={19} /></div>
            <span className="text-[11px] truncate w-full text-center">{label}</span>
          </button>
        );
      })}

      {menu && (
        <div style={{ left: menu.x, top: menu.y }} onClick={(e) => e.stopPropagation()} className="fixed z-50 ghost-panel rounded-lg py-1 w-44 text-xs">
          <button onClick={() => { createFsItem(`Folder_${Date.now().toString().slice(-3)}`, 'folder', 'desktop'); pushNotice('Created folder'); setMenu(null); }} className="w-full text-left px-3 py-1.5 hover:bg-white/10">New Folder</button>
          <button onClick={() => { arrangeIcons(); setMenu(null); }} className="w-full text-left px-3 py-1.5 hover:bg-white/10">Arrange Icons</button>
          <button onClick={() => { setWallpaper('matrix'); setMenu(null); }} className="w-full text-left px-3 py-1.5 hover:bg-white/10">Wallpaper: Matrix</button>
          <button onClick={() => { setWallpaper('globe'); setMenu(null); }} className="w-full text-left px-3 py-1.5 hover:bg-white/10">Wallpaper: Globe</button>
        </div>
      )}

      {spotOpen && (
        <div className="fixed inset-0 z-50 bg-black/65 flex items-start justify-center pt-24" onClick={() => setSpotOpen(false)}>
          <div className="ghost-panel w-80 rounded-xl p-3 space-y-1 text-xs" onClick={(e) => e.stopPropagation()}>
            <input autoFocus value={spotQ} onChange={(e) => setSpotQ(e.target.value)} placeholder="Spotlight (Ctrl+K)..." className="w-full bg-black/60 border border-white/15 rounded px-2.5 py-1.5" />
            {ICONS.filter((a) => a.label.toLowerCase().includes(spotQ.toLowerCase())).map((a) => <button key={a.id} onClick={() => { openApp(a.id); setSpotOpen(false); }} className="w-full text-left px-2 py-1 hover:bg-white/10">{a.label}</button>)}
          </div>
        </div>
      )}

      <DesktopWindow win={windows.terminal}><SmartTerminal /></DesktopWindow>
      <DesktopWindow win={windows.explorer}><FileExplorer /></DesktopWindow>
      <DesktopWindow win={windows.radar}><DesktopWallpaper /></DesktopWindow>
      <DesktopWindow win={windows.osint}><OsintLab /></DesktopWindow>
      <DesktopWindow win={windows.missions}><div className="p-3 space-y-2 text-xs">{MISSIONS.map((m) => <div key={m.id} className="ghost-panel rounded p-2.5 flex justify-between items-center"><div><div className="font-semibold text-[var(--accent-primary)]">{m.title}</div><div className="opacity-80">{m.prompt}</div></div><button onClick={() => completeFlag(m.flag, m.xp)} className="px-2 py-1 rounded bg-[var(--accent-primary)] text-black font-semibold">{flags.includes(m.flag) ? 'Done' : `+${m.xp}`}</button></div>)}</div></DesktopWindow>
      <DesktopWindow win={windows.notepad}><textarea value={activeNote.content || ''} onChange={(e) => updateFileContent(activeNote.id, e.target.value)} className="w-full h-full bg-transparent p-3 text-xs font-mono outline-none resize-none" /></DesktopWindow>
      <DesktopWindow win={windows.settings}><div className="p-4 space-y-3 text-xs"><div className="flex items-center gap-2"><span>Accent</span><input type="color" value={customAccent} onChange={(e) => setCustomAccent(e.target.value)} /></div><div className="flex gap-2">{(['globe', 'matrix', 'grid'] as WallpaperMode[]).map((w) => <button key={w} onClick={() => setWallpaper(w)} className={`px-2.5 py-1 rounded border capitalize ${wallpaper === w ? 'border-[var(--accent-primary)]' : 'border-white/15'}`}>{w}</button>)}</div><div className="flex gap-2"><button onClick={() => setLockdown(!lockdown)} className="px-3 py-1 rounded bg-rose-500/20 border border-rose-400">Lockdown</button><button onClick={() => void document.documentElement.requestFullscreen?.()} className="px-3 py-1 rounded border border-white/20">F11 Cinema</button></div></div></DesktopWindow>
      <DesktopWindow win={windows.trash}><div className="p-3 space-y-2 text-xs"><div className="flex justify-between"><span>{trash.length} items</span><button onClick={emptyTrash} className="text-rose-300 underline">Empty</button></div>{trash.map((t) => <div key={t.id} className="ghost-panel rounded p-2 flex justify-between"><span>{t.name}</span><button onClick={() => restoreFromTrash(t.id)} className="text-emerald-300 underline">Restore</button></div>)}</div></DesktopWindow>

      {lockdown && <div className="fixed inset-0 z-50 bg-rose-950/90 flex flex-col items-center justify-center gap-4"><div className="text-2xl tracking-[0.25em] text-rose-200 font-bold">RED-ALERT LOCKDOWN</div><button onClick={() => setLockdown(false)} className="px-5 py-2 rounded-xl border border-rose-300 text-xs">Resume</button></div>}

      {startOpen && <div className="fixed bottom-16 left-1/2 -translate-x-1/2 z-50 w-64 ghost-panel rounded-xl p-2 space-y-1 text-xs" onClick={(e) => e.stopPropagation()}>{ICONS.map((a) => <button key={a.id} onClick={() => { openApp(a.id); setStartOpen(false); }} className="w-full text-left px-2.5 py-1.5 rounded hover:bg-white/10">{a.label}</button>)}</div>}
      <div className="fixed bottom-2.5 left-1/2 -translate-x-1/2 z-40 ghost-panel rounded-2xl px-3 py-1.5 flex items-center gap-2 text-xs" onClick={(e) => e.stopPropagation()}>
        <button onClick={() => setStartOpen((o) => !o)} className="px-2 py-1 rounded bg-white/10 flex items-center gap-1"><LayoutGrid size={13} />Start</button>
        {ICONS.slice(0, 7).map((a) => <button key={a.id} onClick={() => openApp(a.id)} className={`px-2 py-1 rounded ${windows[a.id].open ? 'bg-white/15 text-[var(--accent-primary)]' : 'hover:bg-white/10'}`}>{a.label}</button>)}
        <button onClick={() => desktopAudio.listenOnce((said) => { const low = said.toLowerCase(); pushNotice(`Voice: ${said}`); if (low.includes('terminal')) openApp('terminal'); else if (low.includes('file') || low.includes('explorer')) openApp('explorer'); else if (low.includes('red')) setTheme('crimson'); desktopAudio.speak(said); })} className="p-1.5 rounded-full bg-[var(--accent-primary)] text-black"><Mic size={13} /></button>
      </div>
    </div>
  );
};
