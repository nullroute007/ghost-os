import React, { useState, useRef, useEffect } from 'react';
import { Pin, Play, Terminal as TermIcon } from 'lucide-react';
import { useGhostStore } from '../../store/useGhostStore';
import type { TargetNode } from '../../store/useGhostStore';
import { soundEngine } from '../../audio/SoundEngine';

interface CmdSpec {
  cmd: string;
  scene: string;
  output: string[];
  traceDelta?: number;
  xpDelta?: number;
  btcDelta?: number;
  pwn?: boolean;
  sound?: 'granted' | 'denied' | 'klaxon' | 'morse' | 'geiger' | 'heartbeat';
  voice?: string;
}

const HACK_COMMANDS: CmdSpec[] = [
  { cmd: 'nmap', scene: 'PORT_SCAN_SWEEP', traceDelta: 8, output: ['[*] SYN stealth scan active...', '    22/ssh OPEN  443/https OPEN  5432/postgres OPEN'] },
  { cmd: 'hydra --brute', scene: 'BRUTE_FORCE_MATRIX', traceDelta: 18, xpDelta: 250, pwn: true, sound: 'granted', voice: 'Firewall breached. Access granted.', output: ['[!] 64-thread hydra hit -> root:GH0ST_9941', '[+] Target compromised!'] },
  { cmd: 'proxy-chain --hops 5', scene: 'LASER_RELAY_MESH', traceDelta: -12, sound: 'granted', voice: 'Proxy chain established.', output: ['[+] 5-hop onion routing synced with 3D Globe arcs.'] },
  { cmd: 'spoof-mac', scene: 'NIC_MAC_MUTATION', traceDelta: -8, output: ['[+] Interface eth0 MAC -> 02:42:AC:7B:FF:19'] },
  { cmd: 'rotate-ip', scene: 'EXIT_NODE_SHIFT', traceDelta: -10, output: ['[+] Rotating exit IP -> 91.214.124.88 (Basel)'] },
  { cmd: 'decrypt', scene: 'AES_CIPHER_CRACK', xpDelta: 120, sound: 'granted', output: ['[+] AES-256-GCM unlocked -> KEY=ZERO-DAY-V4'] },
  { cmd: 'sqlmap --dump', scene: 'DB_TABLE_EXFIL', traceDelta: 14, output: ['| 01 | ghost_admin | 9F-A4-C1-SAT9 |', '| 02 | vault_ops   | 77-E2-0B-CORE |'] },
  { cmd: 'ssh root@target', scene: 'PTY_SHELL_LINK', output: ['[*] PTY allocated -> root@185.22.91.14 (raw tty)'] },
  { cmd: 'wireshark --sniff', scene: 'PCAP_STREAM_TAP', output: ['[*] Captured bearer token: eyJhbGciOiJIUzI1NiJ9...'] },
  { cmd: 'ddos --flood', scene: 'SYN_VOLLEY_STORM', traceDelta: 24, sound: 'klaxon', output: ['[!] 14.8 Mpps volumetric flood hitting uplink.'] },
  { cmd: 'override --satellite', scene: 'SAT9_DISH_ALIGN', xpDelta: 180, sound: 'granted', output: ['[+] SAT-9 transponder hijacked @ 74.0 MHz.'] },
  { cmd: 'grep "key"', scene: 'LOG_REGEX_HUNTER', output: ['  /var/log/auth.log: KEY_FRAG=SECTOR7-8293'] },
  { cmd: 'neofetch', scene: 'KERNEL_CREST_HUD', output: ['GHOST-OS v4.0 // 60FPS WebGL + Synth Audio'] },
  { cmd: 'cmatrix', scene: 'DIGITAL_RAIN_SURGE', output: ['[*] Full-screen glyph flood engaged.'] },
  { cmd: 'kill -9 1337', scene: 'DAEMON_SIGKILL', traceDelta: -15, sound: 'granted', output: ['[+] Trace collector PID 1337 terminated.'] },
  { cmd: 'backdoor --install', scene: 'PERSIST_SHELL_DROP', xpDelta: 220, sound: 'granted', output: ['[+] Reverse beacon planted on :4444.'] },
  { cmd: 'wipe-logs', scene: 'FORENSIC_SCRUB', traceDelta: -25, sound: 'granted', output: ['[+] /var/log/* & bash_history zeroed.'] },
  { cmd: 'morse', scene: 'RF_BEACON_TX', sound: 'morse', output: ['[*] Transmitting Morse clue: ... --- ...'] },
  { cmd: 'geiger', scene: 'RAD_SECTOR_PROBE', sound: 'geiger', output: ['[*] Sector-7 radiation spike: 4.82 uSv/h'] },
  { cmd: 'heartbeat', scene: 'PULSE_LOCK_SYNC', sound: 'heartbeat', output: ['[*] Operator biometric link nominal.'] },
  { cmd: 'arp-poison', scene: 'LAN_MITM_SPOOF', traceDelta: 11, output: ['[*] Gratuitous ARP replies flooding subnet.'] },
  { cmd: 'exploit --zero', scene: 'HEAP_SPRAY_0DAY', xpDelta: 300, pwn: true, sound: 'granted', output: ['[+] ROP chain executed -> RING0 ROOT'] },
  { cmd: 'dns-tunnel', scene: 'TXT_EXFIL_PIPE', traceDelta: 7, output: ['[*] Encoded payload streamed via DNS TXT queries.'] },
  { cmd: 'sector7', scene: 'SECRET_VAULT_BREACH', xpDelta: 500, btcDelta: 9.5, pwn: true, sound: 'granted', output: ['[+] SECRET 7TH TARGET BREACHED! +9.5 BTC'] },
  { cmd: 'auto-hack', scene: 'AUTOPILOT_KILLCHAIN', xpDelta: 400, btcDelta: 2.4, pwn: true, sound: 'granted', voice: 'Auto hack kill chain complete.', output: ['[+] Proxy -> Scan -> Hydra -> Exfil -> Scrub complete.'] },
];

export const GhostTerminal: React.FC = () => {
  const {
    targets, activeTargetId, addTrace, resetTrace, addXp, addBtc,
    markTargetCompromised, triggerAlertGlitch, pushToast,
    pinnedCommands, togglePinCommand, updateWindow,
  } = useGhostStore();

  const [lines, setLines] = useState<string[]>([
    'GHOST-OS v4.0.0-tac // 25 Hacking Commands + Live Scenes Ready.',
    'Click any command pill to run, Pin icon to pin top, or type below.',
  ]);
  const [input, setInput] = useState('');
  const [history, setHistory] = useState<string[]>([]);
  const [histIdx, setHistIdx] = useState(-1);
  const [scene, setScene] = useState<{ label: string; frames: string[] } | null>(null);
  const [showPicker, setShowPicker] = useState(false);
  const bottomRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    updateWindow('terminal', { open: true });
  }, [updateWindow]);

  useEffect(() => {
    bottomRef.current?.scrollIntoView({ behavior: 'smooth' });
  }, [lines]);

  const playScene = (label: string) => {
    const frames = [
      `[${label}] ░░▒▒▓▓ INIT VECTOR ▓▓▒▒░░`,
      `[${label}] ███▒▒ INJECTING PAYLOAD ▒▒███`,
      `[${label}] ▓▓▓▓▓▓ SYNC COMPLETE ▓▓▓▓▓▓`,
    ];
    setScene({ label, frames });
    window.setTimeout(() => setScene(null), 1600);
  };

  const execute = (raw: string) => {
    const cmdLine = raw.trim();
    if (!cmdLine) return;
    soundEngine.playEnterThud();
    setHistory((h) => [cmdLine, ...h.slice(0, 49)]);
    setHistIdx(-1);

    const active: TargetNode = targets.find((t: TargetNode) => t.id === activeTargetId) || targets[0];
    const spec = HACK_COMMANDS.find((c) => cmdLine.toLowerCase().startsWith(c.cmd.split(' ')[0]));

    setLines((p) => [...p, `root@ghost-os:~# ${cmdLine}`]);

    if (cmdLine === 'clear') {
      setLines([]);
      return;
    }

    if (!spec) {
      soundEngine.playAccessDenied();
      triggerAlertGlitch();
      setLines((p) => [...p, `[!] Unknown command: ${cmdLine}. Use 25-CMD bar or "clear".`]);
      return;
    }

    playScene(spec.scene);
    if (spec.traceDelta) {
      if (spec.traceDelta <= -20) resetTrace();
      else addTrace(spec.traceDelta);
    }
    if (spec.xpDelta) addXp(spec.xpDelta);
    if (spec.btcDelta) addBtc(spec.btcDelta);
    if (spec.pwn) markTargetCompromised(active.id);

    if (spec.sound === 'granted') soundEngine.playAccessGranted();
    if (spec.sound === 'denied') soundEngine.playAccessDenied();
    if (spec.sound === 'klaxon') soundEngine.playKlaxon();
    if (spec.sound === 'morse') soundEngine.playMorse('... --- ...');
    if (spec.sound === 'geiger') soundEngine.playGeigerClick();
    if (spec.sound === 'heartbeat') soundEngine.playHeartbeat();
    if (spec.voice) soundEngine.speak(spec.voice);

    pushToast(spec.scene, `${spec.cmd} executed on ${active.name}`, spec.pwn ? 'success' : 'info');
    setLines((p) => [...p, ...spec.output]);
  };

  const onKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    soundEngine.playKeystroke(e.key);
    if (e.key === 'Enter') {
      execute(input);
      setInput('');
    } else if (e.key === 'Tab') {
      e.preventDefault();
      const m = HACK_COMMANDS.find((c) => c.cmd.startsWith(input.trim()));
      if (m) setInput(m.cmd);
    } else if (e.key === 'ArrowUp' && history.length) {
      e.preventDefault();
      const next = Math.min(history.length - 1, histIdx + 1);
      setHistIdx(next);
      setInput(history[next]);
    } else if (e.key === 'ArrowDown') {
      e.preventDefault();
      const next = Math.max(-1, histIdx - 1);
      setHistIdx(next);
      setInput(next === -1 ? '' : history[next]);
    }
  };

  return (
    <div className="h-full w-full flex flex-col bg-black/80 font-mono text-xs relative">
      {/* Pinned Commands Strip */}
      <div className="px-2.5 py-1.5 border-b border-[var(--border-glow)] bg-black/60 flex items-center gap-1.5 overflow-x-auto shrink-0">
        <span className="font-hud text-[9px] text-[var(--accent-secondary)] flex items-center gap-1 shrink-0">
          <Pin size={10} /> PINNED:
        </span>
        {pinnedCommands.map((cmd) => (
          <button
            key={cmd}
            onClick={() => execute(cmd)}
            className="px-2 py-0.5 border border-[var(--accent-primary)]/70 bg-[var(--accent-primary)]/10 text-[var(--accent-primary)] text-[10px] rounded shrink-0 flex items-center gap-1 hover:bg-[var(--accent-primary)]/25"
          >
            <Play size={9} /> {cmd}
          </button>
        ))}
        <button
          onClick={() => setShowPicker((v) => !v)}
          className="ml-auto px-2 py-0.5 border border-[var(--border-glow)] font-hud text-[9px] text-[var(--text-main)] shrink-0 flex items-center gap-1"
        >
          <TermIcon size={10} /> 25 CMDS
        </button>
      </div>

      {/* 25 Command Drawer with Pin Toggles */}
      {showPicker && (
        <div className="p-2 border-b border-[var(--border-glow)] bg-[#040912] grid grid-cols-2 sm:grid-cols-3 gap-1 max-h-36 overflow-y-auto shrink-0">
          {HACK_COMMANDS.map((spec) => {
            const isPinned = pinnedCommands.includes(spec.cmd);
            return (
              <div key={spec.cmd} className="flex items-center justify-between border border-white/10 px-1.5 py-1 text-[10px]">
                <button onClick={() => execute(spec.cmd)} className="truncate text-left hover:text-[var(--accent-primary)] flex-1">
                  {spec.cmd}
                </button>
                <button
                  onClick={() => togglePinCommand(spec.cmd)}
                  title={isPinned ? 'Unpin' : 'Pin command'}
                  className={`ml-1 px-1 ${isPinned ? 'text-[var(--accent-primary)]' : 'opacity-40 hover:opacity-100'}`}
                >
                  <Pin size={10} />
                </button>
              </div>
            );
          })}
        </div>
      )}

      {/* Live Hacking Scene Banner */}
      {scene && (
        <div className="mx-2.5 mt-2 px-3 py-1.5 border border-[var(--accent-primary)] bg-[var(--accent-primary)]/15 text-[var(--accent-primary)] font-hud text-[10px] tracking-widest animate-pulse shrink-0">
          {scene.frames[1]}
        </div>
      )}

      {/* Console Output */}
      <div className="flex-1 overflow-y-auto p-2.5 space-y-0.5">
        {lines.map((line, i) => (
          <div
            key={i}
            className={
              line.startsWith('[!]') ? 'text-[var(--accent-danger)]'
              : line.startsWith('[+]') ? 'text-[var(--accent-primary)]'
              : 'text-[var(--text-main)] opacity-90'
            }
          >
            {line}
          </div>
        ))}
        <div ref={bottomRef} />
      </div>

      {/* Input */}
      <div className="flex items-center gap-2 px-2.5 py-2 border-t border-[var(--border-glow)] bg-black/70 shrink-0">
        <span className="text-[var(--accent-primary)] font-bold shrink-0">root@ghost-os:~#</span>
        <input
          value={input}
          onChange={(e) => setInput(e.target.value)}
          onKeyDown={onKeyDown}
          autoFocus
          className="flex-1 bg-transparent outline-none text-[var(--text-main)] caret-[var(--accent-primary)]"
          placeholder="run nmap, hydra --brute, sector7, auto-hack..."
        />
      </div>
    </div>
  );
};
