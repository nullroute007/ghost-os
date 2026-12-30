import { useEffect, useState } from 'react';
import {
  ShieldAlert, Volume2, VolumeX, Terminal, Globe, Activity,
  Sliders, HelpCircle, Eye, Layers, Maximize2, LayoutGrid, CheckSquare
} from 'lucide-react';
import { useGhostStore } from './store/useGhostStore';
import type { GhostTheme } from './store/useGhostStore';
import { soundEngine } from './audio/SoundEngine';
import { GhostLogo } from './components/hud/GhostLogo';
import { BootSequence } from './components/hud/BootSequence';
import { WindowFrame } from './components/hud/WindowFrame';
import { GhostTerminal } from './components/terminal/GhostTerminal';
import { CyberGlobe } from './components/three/CyberGlobe';
import { AudioSphere } from './components/three/AudioSphere';
import { ServerRack3D } from './components/three/ServerRack3D';
import { FirewallShield } from './components/three/FirewallShield';
import { PacketTunnel } from './components/three/PacketTunnel';
import { NetworkTopology3D } from './components/three/NetworkTopology3D';
import { TargetBlueprint3D } from './components/three/TargetBlueprint3D';
import { GpsCone3D } from './components/three/GpsCone3D';
import { BiometricScanner3D } from './components/three/BiometricScanner3D';
import { MemoryHeap3D } from './components/three/MemoryHeap3D';
import { CipherCube3D } from './components/three/CipherCube3D';
import { SonarTerrain3D } from './components/three/SonarTerrain3D';
import { CctvFeed } from './components/apps/CctvFeed';
import { FileExplorer } from './components/apps/FileExplorer';
import { PasswordCracker } from './components/apps/PasswordCracker';
import { TacticalKeypad } from './components/apps/TacticalKeypad';
import { PowerGridBreakers } from './components/apps/PowerGridBreakers';
import { DarknetInbox } from './components/apps/DarknetInbox';
import { UpgradeShop } from './components/apps/UpgradeShop';
import { LaserMazeGame } from './components/apps/LaserMazeGame';
import { WaveTunerGame } from './components/apps/WaveTunerGame';
import { MissionDebrief } from './components/apps/MissionDebrief';
import { RadarSweep } from './components/hud/RadarSweep';
import { MatrixRain } from './components/hud/MatrixRain';
import { CrosshairCursor } from './components/hud/CrosshairCursor';
import { CheatSheetModal } from './components/hud/CheatSheetModal';
import { AudioMixerModal } from './components/hud/AudioMixerModal';
import { FeatureRegistryModal } from './components/hud/FeatureRegistryModal';
import { TelemetryDeck } from './components/hud/TelemetryDeck';
import { PipSurveillance } from './components/hud/PipSurveillance';

const THEMES: GhostTheme[] = ['ghost-default', 'matrix', 'cyberpunk', 'arasaka', 'monochrome'];

const FEATURE_100 = [
  '01-20: 3D Globe, Proxy Arcs, SAT-9, Rack3D, Topology, Fiber, AudioSphere, Blueprint, GPS Cone, Shield Dome, Parallax, CCTV, Tunnel, Day/Night, Bio Helix, Strike Lock, Heap3D, CipherCube, Sonar3D, Glitch',
  '21-45: Draggable/Resizable Windows, Tile/Snap, BIOS Boot, CRT, RGB Shake, 5 Themes, Sparklines, HexDump, Radar, Timer, Trace Bar, Red Alert, Crosshair, World Clock, VFS, Sniffer, Cracker, Keypad, Toasts, PiP, Breakers, Zen, ? Help, Matrix Rain',
  '46-65: Key Synth, Enter Thud, Sonar, Hum, Modem, Granted, Denied, Siren, Voice AI, Callouts, Scope, Hover Tick, Whoosh, Radio Static, Lock Click, Heartbeat, Geiger, Morse, Mixer, Klaxon',
  '66-85: Tab, History, nmap, hydra, proxy-chain, spoof-mac, rotate-ip, decrypt, sqlmap, ssh, ls/cd/cat/rm/mkdir, wireshark, ddos, override, grep, neofetch, cmatrix, kill -9, backdoor, wipe-logs, self-destruct',
  '86-100: 6+ Targets, Multi-Stage Hack, XP/Ranks, Darknet Inbox, BTC Wallet, Upgrade Shop, Stealth/Loud, Secret 7th Target (sector7), News Ticker, Laser Maze, Wave Tuner, Debrief, PWA, .TXT/.PNG Badge, auto-hack',
];

type ExtraModuleId =
  | 'cctv' | 'files' | 'cracker' | 'keypad' | 'breakers' | 'inbox' | 'shop'
  | 'maze' | 'tuner' | 'debrief' | 'audioSphere' | 'rack3d' | 'shield3d'
  | 'tunnel3d' | 'topology3d' | 'blueprint3d' | 'gps3d' | 'bio3d' | 'heap3d'
  | 'cipher3d' | 'sonar3d';

const EXTRA_MODULES: { id: ExtraModuleId; label: string; group: 'APP' | '3D' }[] = [
  { id: 'files', label: 'File Explorer', group: 'APP' },
  { id: 'cctv', label: 'CCTV Drone', group: 'APP' },
  { id: 'cracker', label: 'Password Cracker', group: 'APP' },
  { id: 'keypad', label: 'PIN Keypad', group: 'APP' },
  { id: 'breakers', label: 'Power Grid', group: 'APP' },
  { id: 'inbox', label: 'Darknet Inbox', group: 'APP' },
  { id: 'shop', label: 'Upgrade Shop', group: 'APP' },
  { id: 'maze', label: 'Laser Maze', group: 'APP' },
  { id: 'tuner', label: 'Wave Tuner', group: 'APP' },
  { id: 'debrief', label: 'Debrief Badge', group: 'APP' },
  { id: 'audioSphere', label: 'Audio Sphere', group: '3D' },
  { id: 'rack3d', label: 'Server Rack', group: '3D' },
  { id: 'shield3d', label: 'Firewall Dome', group: '3D' },
  { id: 'tunnel3d', label: 'Packet Tunnel', group: '3D' },
  { id: 'topology3d', label: 'Topology Graph', group: '3D' },
  { id: 'blueprint3d', label: 'Blueprint', group: '3D' },
  { id: 'gps3d', label: 'GPS Cone', group: '3D' },
  { id: 'bio3d', label: 'Bio Helix', group: '3D' },
  { id: 'heap3d', label: 'Memory Heap', group: '3D' },
  { id: 'cipher3d', label: 'Cipher Cube', group: '3D' },
  { id: 'sonar3d', label: 'Sonar Terrain', group: '3D' },
];

const PACKETS = [
  ['10.0.4.19', '185.22.91.14', 'TLSv1.3', 'ENC_SYN_ACK'],
  ['192.168.40.1', '10.240.9.101', 'UDP', 'SAT9_BEACON'],
  ['172.16.88.204', '10.0.4.19', 'SSHv2', 'KEY_EXCHANGE'],
  ['203.0.113.55', '10.0.4.19', 'MODBUS', 'SCADA_POLL'],
];

export default function App() {
  const {
    booted, setBooted, theme, setTheme, crtEnabled, toggleCrt,
    matrixRain, toggleMatrixRain, traceLevel, xp, btcWallet, targets,
    windows, toggleWindow, updateWindow, alertGlitch, muted, setAudio, toasts,
    sfxVol, voiceVol, ambientVol,
  } = useGhostStore();

  const [clock, setClock] = useState('');
  const [hexLines, setHexLines] = useState<string[]>([]);
  const [helpOpen, setHelpOpen] = useState(false);
  const [mixerOpen, setMixerOpen] = useState(false);
  const [launcherOpen, setLauncherOpen] = useState(false);
  const [matrix100Open, setMatrix100Open] = useState(false);
  const [pipOpen, setPipOpen] = useState(false);
  const [activeExtra, setActiveExtra] = useState<ExtraModuleId | null>(null);

  const tileDashboard = () => {
    const rightReserve = window.innerWidth >= 1024 ? 204 : 16;
    const left = 16;
    const topY = 54;
    const bottomReserve = 92;
    const usableW = Math.max(580, window.innerWidth - left - rightReserve);
    const usableH = Math.max(360, window.innerHeight - topY - bottomReserve);
    const colW = Math.round((usableW - 12) / 2);
    const topH = Math.round(usableH * 0.63);
    const botH = Math.max(140, usableH - topH - 12);

    updateWindow('terminal', { open: true, x: left, y: topY, w: colW, h: topH });
    updateWindow('globe',    { open: true, x: left + colW + 12, y: topY, w: colW, h: topH });
    updateWindow('sniffer',  { open: true, x: left, y: topY + topH + 12, w: colW, h: botH });
    updateWindow('hexdump',  { open: true, x: left + colW + 12, y: topY + topH + 12, w: colW, h: botH });
  };

  useEffect(() => {
    if (booted) tileDashboard();
  }, [booted]);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === '?' && document.activeElement?.tagName !== 'INPUT') setHelpOpen((v) => !v);
    };
    window.addEventListener('keydown', onKey);
    return () => window.removeEventListener('keydown', onKey);
  }, []);

  useEffect(() => {
    const tick = () => {
      const now = new Date();
      setClock(
        `PKT ${now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Karachi' })} · UTC ${now.toLocaleTimeString('en-GB', { timeZone: 'UTC' })} · TYO ${now.toLocaleTimeString('en-GB', { timeZone: 'Asia/Tokyo' })}`
      );
      const addr = `0x${Math.floor(Math.random() * 0xfffff).toString(16).toUpperCase().padStart(5, '0')}`;
      const bytes = Array.from({ length: 8 }, () => Math.floor(Math.random() * 255).toString(16).toUpperCase().padStart(2, '0')).join(' ');
      setHexLines((prev) => [...prev.slice(-9), `${addr}  ${bytes}`]);
    };
    tick();
    const id = window.setInterval(tick, 950);
    return () => clearInterval(id);
  }, []);

  if (!booted) return <BootSequence onDone={() => setBooted(true)} />;

  const isRedAlert = traceLevel > 90;
  const pwned = targets.filter((t) => t.compromised).map((t) => t.name);
  const tickerText = pwned.length
    ? `BREAKING: Breached ${pwned.join(', ')} // SOC Alert Elevated // `
    : 'WIRE: SAT-9 orbital telemetry nominal // Type "auto-hack" or "sector7" in shell // ';

  const renderExtraModule = (id: ExtraModuleId) => {
    switch (id) {
      case 'cctv': return <CctvFeed />;
      case 'files': return <FileExplorer />;
      case 'cracker': return <PasswordCracker />;
      case 'keypad': return <TacticalKeypad />;
      case 'breakers': return <PowerGridBreakers />;
      case 'inbox': return <DarknetInbox />;
      case 'shop': return <UpgradeShop />;
      case 'maze': return <LaserMazeGame />;
      case 'tuner': return <WaveTunerGame />;
      case 'debrief': return <MissionDebrief />;
      case 'audioSphere': return <AudioSphere />;
      case 'rack3d': return <ServerRack3D />;
      case 'shield3d': return <FirewallShield />;
      case 'tunnel3d': return <PacketTunnel />;
      case 'topology3d': return <NetworkTopology3D />;
      case 'blueprint3d': return <TargetBlueprint3D />;
      case 'gps3d': return <GpsCone3D />;
      case 'bio3d': return <BiometricScanner3D />;
      case 'heap3d': return <MemoryHeap3D />;
      case 'cipher3d': return <CipherCube3D />;
      case 'sonar3d': return <SonarTerrain3D />;
    }
  };

  return (
    <div className={`relative w-screen h-screen overflow-hidden ${alertGlitch ? 'alert-glitch' : ''} ${isRedAlert ? 'red-alert-lockdown' : ''}`}>
      <MatrixRain enabled={matrixRain} />
      <CrosshairCursor />
      {crtEnabled && <div className="crt-scanlines fixed inset-0 z-40" />}

      {/* Top Bar */}
      <header className="fixed top-0 left-0 right-0 h-11 z-30 ghost-panel px-3 flex items-center justify-between gap-2 text-[11px]">
        <div className="flex items-center gap-3 min-w-0">
          <GhostLogo />
          <span className="hidden 2xl:inline text-[var(--text-dim)] truncate">{clock}</span>
        </div>
        <div className="flex items-center gap-2 shrink-0">
          <span className="text-[var(--accent-primary)] font-bold">XP {xp}</span>
          <span className="text-[var(--accent-secondary)] font-bold">BTC {btcWallet.toFixed(2)}</span>
          <span className="flex items-center gap-1 font-hud text-[10px]">
            <ShieldAlert className={traceLevel > 70 ? 'text-[var(--accent-danger)]' : 'text-[var(--accent-primary)]'} />
            {traceLevel}%
          </span>
          <select
            value={theme}
            onChange={(e) => setTheme(e.target.value as GhostTheme)}
            className="bg-black/70 border border-[var(--border-glow)] px-1.5 py-0.5 text-[10px] font-hud uppercase outline-none"
          >
            {THEMES.map((t) => <option key={t} value={t}>{t}</option>)}
          </select>
          <button onClick={toggleMatrixRain} className="px-2 py-0.5 border border-[var(--border-glow)] text-[10px] font-hud">RAIN:{matrixRain ? 'ON' : 'OFF'}</button>
          <button onClick={toggleCrt} className="px-2 py-0.5 border border-[var(--border-glow)] text-[10px] font-hud">CRT:{crtEnabled ? 'ON' : 'OFF'}</button>
          <button onClick={() => setPipOpen((v) => !v)} className="p-1 border border-[var(--border-glow)]" title="PiP CCTV"><Eye /></button>
          <button onClick={() => setMixerOpen(true)} className="p-1 border border-[var(--border-glow)]" title="Audio Mixer"><Sliders /></button>
          <button onClick={() => setHelpOpen(true)} className="p-1 border border-[var(--border-glow)]" title="Shortcuts (?)"><HelpCircle /></button>
          <button onClick={() => document.fullscreenElement ? document.exitFullscreen?.().catch(() => {}) : document.documentElement.requestFullscreen?.().catch(() => {})} className="p-1 border border-[var(--border-glow)]" title="Fullscreen"><Maximize2 /></button>
          <button onClick={() => { const next = !muted; setAudio({ muted: next }); soundEngine.setVolumes(sfxVol, voiceVol, ambientVol, next); }}>
            {muted ? <VolumeX /> : <Volume2 />}
          </button>
        </div>
      </header>

      {/* Right Telemetry Column */}
      <aside className="fixed top-14 right-3 z-20 w-44 space-y-3 hidden lg:block">
        <TelemetryDeck />
        <div className="flex justify-center"><RadarSweep /></div>
      </aside>

      {/* Draggable / Resizable Windows */}
      <WindowFrame win={windows.terminal}><GhostTerminal /></WindowFrame>
      <WindowFrame win={windows.globe}><CyberGlobe /></WindowFrame>
      <WindowFrame win={windows.sniffer}>
        <div className="p-2.5 text-[11px] overflow-auto h-full">
          <table className="w-full text-left border-collapse">
            <thead>
              <tr className="text-[var(--accent-primary)] border-b border-[var(--border-glow)]">
                <th className="py-1 pr-2">SRC_IP</th>
                <th className="py-1 pr-2">DST_IP</th>
                <th className="py-1 pr-2">PROTO</th>
                <th className="py-1">PAYLOAD</th>
              </tr>
            </thead>
            <tbody>
              {PACKETS.map(([s, d, p, pay], i) => (
                <tr key={i} className="border-b border-white/5 opacity-90">
                  <td className="py-1 pr-2">{s}</td>
                  <td className="py-1 pr-2">{d}</td>
                  <td className="py-1 pr-2 text-[var(--accent-secondary)]">{p}</td>
                  <td className="py-1">{pay}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </WindowFrame>
      <WindowFrame win={windows.hexdump}>
        <div className="p-2.5 font-retro text-lg leading-snug text-[var(--accent-primary)] overflow-auto h-full">
          {hexLines.map((h, i) => <div key={i}>{h}</div>)}
        </div>
      </WindowFrame>

      {/* Extra Module Modal */}
      {activeExtra && (
        <div className="fixed inset-0 z-40 bg-black/75 flex items-center justify-center p-6" onClick={() => setActiveExtra(null)}>
          <div className="ghost-panel corner-brackets w-full max-w-2xl h-[440px] flex flex-col overflow-hidden" onClick={(e) => e.stopPropagation()}>
            <div className="h-9 px-3 border-b border-[var(--border-glow)] flex items-center justify-between bg-black/60">
              <span className="font-hud text-[11px] text-[var(--accent-primary)] uppercase">MODULE // {activeExtra}</span>
              <button onClick={() => setActiveExtra(null)} className="font-hud text-[10px] px-2 py-0.5 border border-[var(--border-glow)]">CLOSE</button>
            </div>
            <div className="flex-1 overflow-hidden">{renderExtraModule(activeExtra)}</div>
          </div>
        </div>
      )}

      {/* 100-Feature Matrix Modal */}
      <FeatureRegistryModal open={matrix100Open} onClose={() => setMatrix100Open(false)} />

      {/* Module Launcher */}
      {launcherOpen && (
        <div className="fixed bottom-20 left-1/2 -translate-x-1/2 z-40 ghost-panel corner-brackets p-3 w-[600px] max-w-[94vw] grid grid-cols-3 sm:grid-cols-4 gap-1.5">
          {EXTRA_MODULES.map((m) => (
            <button
              key={m.id}
              onClick={() => { soundEngine.playHoverTick(); setActiveExtra(m.id); setLauncherOpen(false); }}
              className="px-2 py-1.5 text-left border border-[var(--border-glow)]/60 hover:bg-[var(--accent-primary)]/15 text-[10px] truncate"
            >
              <span className="text-[var(--accent-secondary)] mr-1">[{m.group}]</span>{m.label}
            </button>
          ))}
        </div>
      )}

      <PipSurveillance visible={pipOpen} />

      {/* News Ticker (above Dock) */}
      <div className="fixed bottom-12 left-0 right-0 h-6 z-20 bg-black/80 border-t border-[var(--border-glow)] overflow-hidden flex items-center pointer-events-none">
        <div className="ticker-track text-[10px] text-[var(--accent-secondary)]">
          <span>{tickerText.repeat(4)}</span>
          <span>{tickerText.repeat(4)}</span>
        </div>
      </div>

      {/* Bottom Dock */}
      <div className="dock-bar fixed bottom-1.5 left-1/2 -translate-x-1/2 z-30 ghost-panel px-4 py-1.5 rounded-full flex items-center gap-3 text-xs whitespace-nowrap">
        <button onClick={() => { updateWindow('terminal', { open: true }); useGhostStore.getState().focusWindow('terminal'); }} className="flex items-center gap-1 hover:text-[var(--accent-primary)]"><Terminal /> Shell</button>
        <button onClick={() => toggleWindow('globe')} className="flex items-center gap-1 hover:text-[var(--accent-primary)]"><Globe /> Globe</button>
        <button onClick={() => toggleWindow('sniffer')} className="flex items-center gap-1 hover:text-[var(--accent-primary)]"><Activity /> Sniffer</button>
        <button onClick={tileDashboard} className="flex items-center gap-1 hover:text-[var(--accent-primary)]"><LayoutGrid /> Tile</button>
        <button onClick={() => setLauncherOpen((v) => !v)} className="flex items-center gap-1 text-[var(--accent-primary)] font-hud text-[10px]"><Layers /> 21 MODULES</button>
        <button onClick={() => setMatrix100Open(true)} className="flex items-center gap-1 text-[var(--accent-secondary)] font-hud text-[10px]"><CheckSquare /> 100 SPEC</button>
      </div>

      <CheatSheetModal open={helpOpen} onClose={() => setHelpOpen(false)} />
      <AudioMixerModal open={mixerOpen} onClose={() => setMixerOpen(false)} />

      <div className="fixed top-14 right-3 z-50 space-y-2 pointer-events-none">
        {toasts.map((t) => (
          <div key={t.id} className="ghost-panel corner-brackets px-3.5 py-2 w-64 text-xs">
            <div className="font-hud text-[10px] text-[var(--accent-primary)]">{t.title}</div>
            <div className="opacity-85 mt-0.5">{t.message}</div>
          </div>
        ))}
      </div>
    </div>
  );
}
