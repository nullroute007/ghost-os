import { create } from 'zustand';

export type GhostTheme = 'ghost-default' | 'matrix' | 'cyberpunk' | 'arasaka' | 'monochrome';
export type VisionMode = 'cyan' | 'red' | 'amber' | 'monochrome';

export interface TargetNode {
  id: string;
  name: string;
  ip: string;
  lat: number;
  lng: number;
  ports: string[];
  rewardBtc: number;
  compromised: boolean;
}

export interface WindowState {
  id: string;
  title: string;
  open: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

export interface ToastItem {
  id: string;
  title: string;
  message: string;
  level: 'info' | 'success' | 'warn' | 'danger';
}

interface AudioPatch {
  sfxVol?: number;
  voiceVol?: number;
  ambientVol?: number;
  muted?: boolean;
}

interface GhostState {
  booted: boolean;
  setBooted: (v: boolean) => void;
  theme: GhostTheme;
  setTheme: (t: GhostTheme) => void;
  visionMode: VisionMode;
  setVisionMode: (m: VisionMode) => void;
  crtEnabled: boolean;
  toggleCrt: () => void;
  matrixRain: boolean;
  toggleMatrixRain: () => void;
  shieldActive: boolean;
  setShieldActive: (v: boolean) => void;
  ddosPulse: boolean;
  triggerDdosPulse: () => void;
  lockdown: boolean;
  setLockdown: (v: boolean) => void;
  traceLevel: number;
  addTrace: (delta: number) => void;
  resetTrace: () => void;
  xp: number;
  addXp: (delta: number) => void;
  btcWallet: number;
  addBtc: (delta: number) => void;
  proxyHops: number;
  setProxyHops: (hops: number) => void;
  activeTargetId: string;
  targets: TargetNode[];
  setActiveTarget: (id: string) => void;
  markTargetCompromised: (id: string) => void;
  capturedFlags: string[];
  captureFlag: (flag: string) => void;
  auditLog: string[];
  addAuditEvent: (entry: string) => void;
  pinnedCommands: string[];
  togglePinCommand: (cmd: string) => void;
  alertGlitch: boolean;
  triggerAlertGlitch: () => void;
  sfxVol: number;
  voiceVol: number;
  ambientVol: number;
  muted: boolean;
  setAudio: (patch: AudioPatch) => void;
  windows: Record<string, WindowState>;
  toggleWindow: (id: string) => void;
  updateWindow: (id: string, patch: Partial<WindowState>) => void;
  focusWindow: (id: string) => void;
  toasts: ToastItem[];
  pushToast: (title: string, message: string, level?: ToastItem['level']) => void;
  removeToast: (id: string) => void;
  maxZ: number;
}

const INITIAL_TARGETS: TargetNode[] = [
  { id: 'sat9', name: 'SAT-9 Orbital Relay', ip: '10.240.9.101', lat: 28.6, lng: 77.2, ports: ['22/SSH', '443/TLS', '8443/CTL'], rewardBtc: 3.5, compromised: false },
  { id: 'zurich', name: 'Aegis Vault Zurich', ip: '185.22.91.14', lat: 47.37, lng: 8.54, ports: ['443/HTTPS', '5432/PG'], rewardBtc: 4.8, compromised: false },
  { id: 'tokyo', name: 'Neo-Tokyo Grid', ip: '203.0.113.55', lat: 35.67, lng: 139.65, ports: ['22/SSH', '502/MODBUS'], rewardBtc: 2.9, compromised: false },
  { id: 'nyc', name: 'NYSE Dark Pool', ip: '198.51.100.88', lat: 40.71, lng: -74.0, ports: ['443/FIX', '9090/RPC'], rewardBtc: 5.2, compromised: false },
  { id: 'london', name: 'MI6 Relay Node', ip: '192.0.2.41', lat: 51.5, lng: -0.12, ports: ['22/SSH', '443/VPN'], rewardBtc: 3.1, compromised: false },
  { id: 'isb', name: 'Karachi-ISB Fiber Tap', ip: '172.16.88.204', lat: 33.68, lng: 73.04, ports: ['53/DNS', '443/TLS'], rewardBtc: 2.2, compromised: false },
];

const INITIAL_WINDOWS: Record<string, WindowState> = {
  terminal: { id: 'terminal', title: 'GHOST SHELL // TMUX', open: true, x: 16, y: 54, w: 620, h: 420, z: 10 },
  globe: { id: 'globe', title: '3D WAR-ROOM GLOBE', open: true, x: 648, y: 54, w: 560, h: 420, z: 9 },
  sniffer: { id: 'sniffer', title: 'WIRESHARK // LIVE PACKET SNIFFER', open: true, x: 16, y: 486, w: 620, h: 200, z: 8 },
  hexdump: { id: 'hexdump', title: 'MEM_DUMP // 0x7FFE0040', open: true, x: 648, y: 486, w: 560, h: 200, z: 7 },
};

export const useGhostStore = create<GhostState>((set, get) => ({
  booted: false,
  setBooted: (booted) => set({ booted }),
  theme: 'ghost-default',
  setTheme: (theme) => {
    document.documentElement.setAttribute('data-theme', theme);
    set({ theme });
  },
  visionMode: 'cyan',
  setVisionMode: (visionMode) => set({ visionMode }),
  crtEnabled: true,
  toggleCrt: () => set((s) => ({ crtEnabled: !s.crtEnabled })),
  matrixRain: false,
  toggleMatrixRain: () => set((s) => ({ matrixRain: !s.matrixRain })),
  shieldActive: true,
  setShieldActive: (shieldActive) => set({ shieldActive }),
  ddosPulse: false,
  triggerDdosPulse: () => {
    set({ ddosPulse: true });
    window.setTimeout(() => set({ ddosPulse: false }), 1600);
  },
  lockdown: false,
  setLockdown: (lockdown) => set({ lockdown }),
  traceLevel: 12,
  addTrace: (delta) => set((s) => ({ traceLevel: Math.max(0, Math.min(100, s.traceLevel + delta)) })),
  resetTrace: () => set({ traceLevel: 0 }),
  xp: 0,
  addXp: (delta) => set((s) => ({ xp: Math.max(0, s.xp + delta) })),
  btcWallet: 1.5,
  addBtc: (delta) => set((s) => ({ btcWallet: Math.max(0, Number((s.btcWallet + delta).toFixed(4))) })),
  proxyHops: 3,
  setProxyHops: (proxyHops) => set({ proxyHops: Math.max(1, Math.min(9, proxyHops)) }),
  activeTargetId: 'sat9',
  targets: INITIAL_TARGETS,
  setActiveTarget: (activeTargetId) => set({ activeTargetId }),
  markTargetCompromised: (id) =>
    set((s) => ({
      targets: s.targets.map((t) => (t.id === id ? { ...t, compromised: true } : t)),
    })),
  capturedFlags: [],
  captureFlag: (flag) =>
    set((s) => ({
      capturedFlags: s.capturedFlags.includes(flag) ? s.capturedFlags : [...s.capturedFlags, flag],
    })),
  auditLog: [],
  addAuditEvent: (entry) =>
    set((s) => ({
      auditLog: [...s.auditLog.slice(-199), `${new Date().toISOString()} ${entry}`],
    })),
  pinnedCommands: ['auto-hack', 'nmap', 'hydra --brute', 'proxy-chain --hops 5'],
  togglePinCommand: (cmd) =>
    set((s) => ({
      pinnedCommands: s.pinnedCommands.includes(cmd)
        ? s.pinnedCommands.filter((c) => c !== cmd)
        : [...s.pinnedCommands, cmd],
    })),
  alertGlitch: false,
  triggerAlertGlitch: () => {
    set({ alertGlitch: true });
    window.setTimeout(() => set({ alertGlitch: false }), 400);
  },
  sfxVol: 0.45,
  voiceVol: 0.8,
  ambientVol: 0.2,
  muted: false,
  setAudio: (patch) => set((s) => ({ ...s, ...patch })),
  windows: INITIAL_WINDOWS,
  maxZ: 20,
  toggleWindow: (id) =>
    set((s) => {
      const win = s.windows[id];
      if (!win) return s;
      const nextZ = s.maxZ + 1;
      return {
        maxZ: nextZ,
        windows: { ...s.windows, [id]: { ...win, open: !win.open, z: nextZ } },
      };
    }),
  updateWindow: (id, patch) =>
    set((s) => {
      const win = s.windows[id];
      if (!win) return s;
      return { windows: { ...s.windows, [id]: { ...win, ...patch } } };
    }),
  focusWindow: (id) =>
    set((s) => {
      const win = s.windows[id];
      if (!win) return s;
      const nextZ = s.maxZ + 1;
      return { maxZ: nextZ, windows: { ...s.windows, [id]: { ...win, z: nextZ } } };
    }),
  toasts: [],
  pushToast: (title, message, level = 'info') => {
    const id = `${Date.now()}-${Math.random().toString(36).slice(2, 7)}`;
    set((s) => ({ toasts: [...s.toasts.slice(-4), { id, title, message, level }] }));
    window.setTimeout(() => get().removeToast(id), 3600);
  },
  removeToast: (id) => set((s) => ({ toasts: s.toasts.filter((t) => t.id !== id) })),
}));
