import { create } from "zustand";
import type { DefconLevel, ForensicTarget, PortRow, WarAppId, WarPalette } from "../types/warTypes";

interface WarRoomState {
  enabled: boolean;
  bossKeyLocked: boolean;
  palette: WarPalette;
  defcon: DefconLevel;
  activeTarget: string;
  activeModeBanner: string;
  stealthVpn: boolean;
  autopilotDemo: boolean;
  ports: PortRow[];
  castFrames: string[];
  forensicPopup: ForensicTarget | null;
  openApps: Partial<Record<WarAppId, boolean>>;
  setEnabled: (v: boolean) => void;
  setBossKeyLocked: (v: boolean) => void;
  setPalette: (p: WarPalette) => void;
  toggleStealthVpn: () => void;
  setAutopilotDemo: (v: boolean) => void;
  toggleWarApp: (id: WarAppId, force?: boolean) => void;
  openForensicPopup: (t: ForensicTarget | null) => void;
  pushCast: (line: string, tag?: string) => void;
}

export const useWarRoomStore = create<WarRoomState>((set) => ({
  enabled: true,
  bossKeyLocked: false,
  palette: "mrrobot",
  defcon: 3,
  activeTarget: "198.51.100.42",
  activeModeBanner: "OVERWATCH // LIVE",
  stealthVpn: true,
  autopilotDemo: false,
  ports: [
    { port: 22, proto: "TCP", service: "ssh", state: "OPEN", banner: "OpenSSH 9.6" },
    { port: 443, proto: "TCP", service: "https", state: "OPEN", banner: "nginx/1.25" },
    { port: 8080, proto: "TCP", service: "http-alt", state: "FILTERED", banner: "WAF-EDGE" },
  ],
  castFrames: [],
  forensicPopup: null,
  openApps: {},
  setEnabled: (enabled) => set({ enabled }),
  setBossKeyLocked: (bossKeyLocked) => set({ bossKeyLocked }),
  setPalette: (palette) => set({ palette }),
  toggleStealthVpn: () => set((s) => ({ stealthVpn: !s.stealthVpn })),
  setAutopilotDemo: (autopilotDemo) => set({ autopilotDemo }),
  toggleWarApp: (id, force) =>
    set((s) => ({ openApps: { ...s.openApps, [id]: force ?? !s.openApps[id] } })),
  openForensicPopup: (forensicPopup) => set({ forensicPopup }),
  pushCast: (line, tag) =>
    set((s) => ({ castFrames: [...s.castFrames.slice(-99), tag ? `[${tag}] ${line}` : line] })),
}));
