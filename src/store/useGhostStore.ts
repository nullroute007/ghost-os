import { create } from 'zustand';

export type GhostTheme = 'ghost-default' | 'matrix' | 'cyberpunk' | 'arasaka' | 'monochrome';

export interface TargetNode {
  id: string;
  name: string;
  ip: string;
  country: string;
  lat: number;
  lng: number;
  difficulty: number;
  rewardBtc: number;
  ports: string[];
  compromised: boolean;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warn' | 'danger';
}

export interface WindowState {
  id: string;
  title: string;
  open: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  zIndex: number;
}

interface GhostState {
  booted: boolean;
  theme: GhostTheme;
  crtEnabled: boolean;
  matrixRain: boolean;
  traceLevel: number;
  xp: number;
  btcWallet: number;
  activeTargetId: string;
  proxyHops: number;
  alertGlitch: boolean;
  sfxVol: number;
  voiceVol: number;
  ambientVol: number;
  muted: boolean;
  targets: TargetNode[];
  toasts: ToastItem[];
  pinnedCommands: string[];
  togglePinCommand: (cmd: string) => void;
  windows: Record<string, WindowState>;
  maxZ: number;
  setBooted: (v: boolean) => void;
  setTheme: (t: GhostTheme) => void;
  toggleCrt: () => void;
  toggleMatrixRain: () => void;
  addTrace: (amount: number) => void;
  resetTrace: () => void;
  addXp: (amount: number) => void;
  addBtc: (amount: number) => void;
  setActiveTarget: (id: string) => void;
  setProxyHops: (hops: number) => void;
  triggerAlertGlitch: () => void;
  markTargetCompromised: (id: string) => void;
  pushToast: (title: string, message: string, level?: ToastItem['level']) => void;
  removeToast: (id: string) => void;
  focusWindow: (id: string) => void;
  updateWindow: (id: string, patch: Partial<WindowState>) => void;
  toggleWindow: (id: string) => void;
  setAudio: (patch: Partial<Pick<GhostState, 'sfxVol' | 'voiceVol' | 'ambientVol' | 'muted'>>) => void;
}

const INITIAL_TARGETS: TargetNode[] = [
  { id: 'bank', name: 'Aegis Bank Core', ip: '185.22.91.14', country: 'Zurich, CH', lat: 47.37, lng: 8.54, difficulty: 3, rewardBtc: 2.4, ports: ['22/ssh', '443/https', '5432/postgres'], compromised: false },
  { id: 'sat9', name: 'Satellite SAT-9', ip: '10.240.9.101', country: 'LEO Orbit', lat: 12.5, lng: 74.2, difficulty: 5, rewardBtc: 6.0, ports: ['8080/telemetry', '9001/uplink'], compromised: false },
  { id: 'wifi', name: 'Corp Wi-Fi Mesh', ip: '192.168.40.1', country: 'Lahore, PK', lat: 31.52, lng: 74.35, difficulty: 1, rewardBtc: 0.45, ports: ['53/dns', '80/http'], compromised: false },
  { id: 'social', name: 'MetaGrid Social DB', ip: '104.18.210.7', country: 'San Francisco, US', lat: 37.77, lng: -122.41, difficulty: 3, rewardBtc: 3.1, ports: ['3306/mysql', '6379/redis'], compromised: false },
  { id: 'lab', name: 'Valkyrie Secret Lab', ip: '172.16.88.204', country: 'Novosibirsk, RU', lat: 55.0, lng: 82.93, difficulty: 4, rewardBtc: 4.8, ports: ['22/ssh', '502/modbus', '8443/bio'], compromised: false },
  { id: 'grid', name: 'Neo-Tokyo Power Grid', ip: '203.0.113.55', country: 'Tokyo, JP', lat: 35.67, lng: 139.65, difficulty: 4, rewardBtc: 5.2, ports: ['102/s7comm', '502/scada'], compromised: false },
];

export const useGhostStore = create<GhostState>((set) => ({
  booted: false,
  theme: 'ghost-default',
  crtEnabled: true,
  matrixRain: false,
  traceLevel: 12,
  xp: 450,
  btcWallet: 1.25,
  activeTargetId: 'bank',
  proxyHops: 4,
  alertGlitch: false,
  sfxVol: 0.5,
  voiceVol: 0.85,
  ambientVol: 0.25,
  muted: false,
  targets: INITIAL_TARGETS,
  toasts: [],
  pinnedCommands: ['auto-hack', 'nmap', 'hydra --brute', 'proxy-chain --hops 5'],
  maxZ: 20,
  windows: {
    terminal: { id: 'terminal', title: 'GHOST-SHELL // root@ghost-os', open: true, x: 24, y: 66, w: 600, h: 420, zIndex: 18 },
    globe: { id: 'globe', title: '3D GLOBAL THREAT GLOBE // SAT-9', open: true, x: 644, y: 66, w: 540, h: 420, zIndex: 16 },
    sniffer: { id: 'sniffer', title: 'WIRESHARK // LIVE PACKET SNIFFER', open: true, x: 24, y: 500, w: 600, h: 200, zIndex: 15 },
    hexdump: { id: 'hexdump', title: 'MEM_DUMP // 0x7FFE0040', open: true, x: 644, y: 500, w: 540, h: 200, zIndex: 14 },
  },
  setBooted: (booted) => set({ booted }),
  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
  toggleCrt: () => set((s) => ({ crtEnabled: !s.crtEnabled })),
  toggleMatrixRain: () => set((s) => ({ matrixRain: !s.matrixRain })),
  addTrace: (amount) => set((s) => ({ traceLevel: Math.min(100, Math.max(0, s.traceLevel + amount)) })),
  resetTrace: () => set({ traceLevel: 4 }),
  addXp: (amount) => set((s) => ({ xp: s.xp + amount })),
  addBtc: (amount) => set((s) => ({ btcWallet: Number((s.btcWallet + amount).toFixed(4)) })),
  setActiveTarget: (activeTargetId) => set({ activeTargetId }),
  setProxyHops: (proxyHops) => set({ proxyHops }),
  triggerAlertGlitch: () => {
    set({ alertGlitch: true });
    setTimeout(() => set({ alertGlitch: false }), 420);
  },
  markTargetCompromised: (id) =>
    set((s) => ({
      targets: s.targets.map((t) => (t.id === id ? { ...t, compromised: true } : t)),
    })),
  pushToast: (title, message, level = 'info') => {
    const id = Math.random().toString(36).slice(2, 9);
    set((s) => ({ toasts: [...s.toasts.slice(-4), { id, title, message, level }] }));
    setTimeout(() => {
      set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) }));
    }, 4500);
  },
  togglePinCommand: (cmd) => set((s) => ({ pinnedCommands: s.pinnedCommands.includes(cmd) ? s.pinnedCommands.filter((c) => c !== cmd) : [...s.pinnedCommands, cmd] })),
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
  focusWindow: (id) =>
    set((s) => ({
      maxZ: s.maxZ + 1,
      windows: {
        ...s.windows,
        [id]: { ...s.windows[id], zIndex: s.maxZ + 1 },
      },
    })),
  updateWindow: (id, patch) =>
    set((s) => ({
      windows: {
        ...s.windows,
        [id]: { ...s.windows[id], ...patch },
      },
    })),
  toggleWindow: (id) =>
    set((s) => ({
      windows: {
        ...s.windows,
        [id]: { ...s.windows[id], open: !s.windows[id].open },
      },
    })),
  setAudio: (patch) => set((s) => ({ ...s, ...patch })),
}));