export interface FeatureEntry {
  id: number;
  category: '3D & Holograms' | 'Tactical HUD' | 'Procedural Audio' | 'Shell & Hacks' | 'Missions & PWA';
  name: string;
  cmdOrModule: string;
}

const NAMES_3D = [
  'Wireframe Earth + Continents', 'Curved Proxy Laser Arcs', 'SAT-9 Orbit Tracker', 'Server Rack 3D',
  'Network Topology Graph', 'Submarine Fiber Map', 'Audio Spectrum Sphere', 'Target Blueprint 3D',
  'GPS Triangulation Cone', 'Hex Shield Dome', 'HUD Parallax', 'Thermal/NV CCTV',
  'Packet Flow Tunnel', 'Solar Terminator', 'Biometric Helix 3D', 'Strike Crosshair Zoom',
  'Memory Heap Cubes', 'Cipher Cube 3D', 'Sonar Terrain Grid', 'Target Glitch FX',
];

const NAMES_HUD = [
  'Draggable Windows', 'Window Tile/Snap', 'BIOS Boot Sequence', 'CRT Scanlines',
  'RGB Glitch Shake', '5 Theme Presets', 'CPU/RAM/GPU Bars', 'Live Hex Dump',
  'Radar Sweep', 'Mission Timer', 'Trace/Heat Bar', 'Red Alert Lockdown',
  'Crosshair Cursor', 'World Clock Bar', 'Encrypted VFS', 'Packet Sniffer',
  'Password Cracker', 'Tactical Keypad', 'Alert Toasts', 'PiP Surveillance',
  'Circuit Breakers', 'Breach Impact FX', 'Zen Fullscreen', '? Cheat-Sheet',
  'Matrix Rain Layer',
];

const NAMES_AUDIO = [
  'Keystroke Synth', 'Enter Bass Thud', 'Sonar Ping Loop', 'Server Hum',
  'Modem Chirps', 'Granted Chime', 'Denied Buzzer', 'Trace Siren',
  'SpeechSynthesis AI', 'Voice Callouts', 'Oscilloscope', 'Hover Micro-Tick',
  'Window Whoosh', 'Radio Static', 'Lock Click', 'Heartbeat Pulse',
  'Geiger Clicks', 'Morse Beeps', 'Channel Mixer', 'Nuclear Klaxon',
];

const NAMES_SHELL = [
  'Tab Auto-Complete', 'Up/Down History', 'nmap <target>', 'hydra --brute',
  'proxy-chain', 'spoof-mac', 'rotate-ip', 'decrypt',
  'sqlmap --dump', 'ssh root@<ip>', 'ls/cd/cat/rm/mkdir', 'wireshark',
  'ddos --flood', 'override --satellite', 'grep', 'neofetch',
  'cmatrix', 'kill -9 <pid>', 'backdoor --install', 'wipe-logs',
  'self-destruct',
];

const NAMES_MISSIONS = [
  '6+ Core Targets', 'Multi-Stage Hack', 'XP & Hacker Ranks', 'Darknet Inbox',
  'BTC Bounty Wallet', 'Upgrade Shop', 'Stealth vs Loud', 'Secret 7th Target',
  'Global News Ticker', 'Laser Maze Game', 'Wave Tuner Game', 'Mission Debrief',
  'Offline PWA', '.TXT/.PNG Badge', 'auto-hack Demo',
];

export const FEATURES_100: FeatureEntry[] = [
  ...NAMES_3D.map((name, i) => ({ id: i + 1, category: '3D & Holograms' as const, name, cmdOrModule: 'CyberGlobe / 3D Suite' })),
  ...NAMES_HUD.map((name, i) => ({ id: i + 21, category: 'Tactical HUD' as const, name, cmdOrModule: 'HUD / Modules' })),
  ...NAMES_AUDIO.map((name, i) => ({ id: i + 46, category: 'Procedural Audio' as const, name, cmdOrModule: 'SoundEngine.ts' })),
  ...NAMES_SHELL.map((name, i) => ({ id: i + 66, category: 'Shell & Hacks' as const, name, cmdOrModule: 'GhostTerminal.tsx' })),
  ...NAMES_MISSIONS.map((name, i) => ({ id: i + 87, category: 'Missions & PWA' as const, name, cmdOrModule: 'Store / PWA / Debrief' })),
];
