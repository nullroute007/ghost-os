import { create } from 'zustand';
import { persist } from 'zustand/middleware';
import { INITIAL_FS, type FsNode, type FsSection } from '../data/defaultFs';

export type OsTheme = 'cyan' | 'emerald' | 'crimson' | 'gold' | 'arctic';
export type WallpaperMode = 'globe' | 'matrix' | 'grid';
export type AppId = 'terminal' | 'explorer' | 'radar' | 'osint' | 'missions' | 'notepad' | 'settings' | 'trash';

export interface OsWindow {
  id: AppId;
  title: string;
  open: boolean;
  minimized: boolean;
  maximized: boolean;
  x: number;
  y: number;
  w: number;
  h: number;
  z: number;
}

interface DesktopState {
  locked: boolean;
  callsign: string;
  setLocked: (v: boolean) => void;
  setCallsign: (s: string) => void;
  theme: OsTheme;
  customAccent: string;
  wallpaper: WallpaperMode;
  setTheme: (t: OsTheme) => void;
  setCustomAccent: (hex: string) => void;
  setWallpaper: (w: WallpaperMode) => void;
  muted: boolean;
  volume: number;
  setAudio: (muted: boolean, volume: number) => void;
  lockdown: boolean;
  setLockdown: (v: boolean) => void;
  vaultUnlocked: boolean;
  unlockVault: (pin: string) => boolean;
  notifications: string[];
  pushNotice: (msg: string) => void;
  xp: number;
  flags: string[];
  completeFlag: (flag: string, xp: number) => void;
  fs: FsNode[];
  activeFileId: string | null;
  setActiveFileId: (id: string | null) => void;
  createFsItem: (name: string, type: 'folder' | 'file', section: FsSection, content?: string) => void;
  renameFsItem: (id: string, name: string) => void;
  updateFileContent: (id: string, content: string) => void;
  moveToTrash: (id: string) => void;
  restoreFromTrash: (id: string) => void;
  emptyTrash: () => void;
  iconPositions: Record<AppId, { x: number; y: number }>;
  setIconPos: (id: AppId, x: number, y: number) => void;
  arrangeIcons: () => void;
  windows: Record<AppId, OsWindow>;
  maxZ: number;
  openApp: (id: AppId) => void;
  closeApp: (id: AppId) => void;
  minimizeApp: (id: AppId) => void;
  toggleMaximize: (id: AppId) => void;
  moveResizeApp: (id: AppId, patch: Partial<OsWindow>) => void;
}

const DEFAULT_ICONS: Record<AppId, { x: number; y: number }> = {
  terminal: { x: 24, y: 58 },
  explorer: { x: 24, y: 152 },
  radar: { x: 24, y: 246 },
  osint: { x: 24, y: 340 },
  missions: { x: 24, y: 434 },
  notepad: { x: 120, y: 58 },
  settings: { x: 120, y: 152 },
  trash: { x: 120, y: 246 },
};

const DEFAULT_WINDOWS: Record<AppId, OsWindow> = {
  terminal: { id: 'terminal', title: 'Smart Terminal', open: false, minimized: false, maximized: false, x: 240, y: 84, w: 690, h: 440, z: 10 },
  explorer: { id: 'explorer', title: 'File Explorer', open: false, minimized: false, maximized: false, x: 280, y: 96, w: 720, h: 460, z: 11 },
  radar: { id: 'radar', title: '3D Global Radar', open: false, minimized: false, maximized: false, x: 320, y: 100, w: 680, h: 430, z: 12 },
  osint: { id: 'osint', title: 'Crypto & OSINT Lab', open: false, minimized: false, maximized: false, x: 260, y: 92, w: 700, h: 460, z: 13 },
  missions: { id: 'missions', title: 'Missions (CTF)', open: false, minimized: false, maximized: false, x: 300, y: 110, w: 620, h: 420, z: 14 },
  notepad: { id: 'notepad', title: 'Cyber Notepad', open: false, minimized: false, maximized: false, x: 350, y: 120, w: 580, h: 410, z: 15 },
  settings: { id: 'settings', title: 'System Settings', open: false, minimized: false, maximized: false, x: 360, y: 110, w: 560, h: 430, z: 16 },
  trash: { id: 'trash', title: 'Recycle Bin', open: false, minimized: false, maximized: false, x: 320, y: 140, w: 560, h: 380, z: 17 },
};

export const useDesktopStore = create<DesktopState>()(
  persist(
    (set) => ({
      locked: true,
      callsign: 'AGENT_GHOST',
      setLocked: (locked) => set({ locked }),
      setCallsign: (callsign) => set({ callsign }),
      theme: 'cyan',
      customAccent: '#00f0ff',
      wallpaper: 'globe',
      setTheme: (theme) => set({ theme }),
      setCustomAccent: (customAccent) => set({ customAccent }),
      setWallpaper: (wallpaper) => set({ wallpaper }),
      muted: false,
      volume: 0.5,
      setAudio: (muted, volume) => set({ muted, volume }),
      lockdown: false,
      setLockdown: (lockdown) => set({ lockdown }),
      vaultUnlocked: false,
      unlockVault: (pin) => {
        if (pin.trim() === '1337') { set({ vaultUnlocked: true }); return true; }
        return false;
      },
      notifications: ['GHOST-OS Desktop ready. Press Ctrl+K for Spotlight.'],
      pushNotice: (msg) => set((s) => ({ notifications: [msg, ...s.notifications.slice(0, 14)] })),
      xp: 0,
      flags: [],
      completeFlag: (flag, xp) =>
        set((s) => ({
          flags: s.flags.includes(flag) ? s.flags : [...s.flags, flag],
          xp: s.flags.includes(flag) ? s.xp : s.xp + xp,
        })),
      fs: INITIAL_FS,
      activeFileId: 'd-readme',
      setActiveFileId: (activeFileId) => set({ activeFileId }),
      createFsItem: (name, type, section, content = '') =>
        set((s) => ({
          fs: [
            ...s.fs,
            {
              id: `f-${Date.now()}-${Math.random().toString(36).slice(2, 6)}`,
              name,
              type,
              section,
              parentId: null,
              content,
              updatedAt: new Date().toISOString().slice(0, 10),
              sizeBytes: content.length,
            },
          ],
        })),
      renameFsItem: (id, name) => set((s) => ({ fs: s.fs.map((n) => (n.id === id ? { ...n, name } : n)) })),
      updateFileContent: (id, content) =>
        set((s) => ({ fs: s.fs.map((n) => (n.id === id ? { ...n, content, sizeBytes: content.length } : n)) })),
      moveToTrash: (id) => set((s) => ({ fs: s.fs.map((n) => (n.id === id ? { ...n, section: 'trash' } : n)) })),
      restoreFromTrash: (id) => set((s) => ({ fs: s.fs.map((n) => (n.id === id ? { ...n, section: 'documents' } : n)) })),
      emptyTrash: () => set((s) => ({ fs: s.fs.filter((n) => n.section !== 'trash') })),
      iconPositions: DEFAULT_ICONS,
      setIconPos: (id, x, y) => set((s) => ({ iconPositions: { ...s.iconPositions, [id]: { x, y } } })),
      arrangeIcons: () => set({ iconPositions: DEFAULT_ICONS }),
      windows: DEFAULT_WINDOWS,
      maxZ: 20,
      openApp: (id) =>
        set((s) => {
          const z = s.maxZ + 1;
          const cur = s.windows[id];
          return { maxZ: z, windows: { ...s.windows, [id]: { ...cur, open: true, minimized: false, z } } };
        }),
      closeApp: (id) => set((s) => ({ windows: { ...s.windows, [id]: { ...s.windows[id], open: false, maximized: false } } })),
      minimizeApp: (id) => set((s) => ({ windows: { ...s.windows, [id]: { ...s.windows[id], minimized: !s.windows[id].minimized } } })),
      toggleMaximize: (id) => set((s) => ({ windows: { ...s.windows, [id]: { ...s.windows[id], maximized: !s.windows[id].maximized } } })),
      moveResizeApp: (id, patch) => set((s) => ({ windows: { ...s.windows, [id]: { ...s.windows[id], ...patch } } })),
    }),
    { name: 'ghost-os-v4-desktop' }
  )
);
