export interface GlobeNode {
  id: string;
  city: string;
  lat: number;
  lng: number;
  latencyMs: number;
  firewall: string;
  threat: 'LOW' | 'ELEVATED' | 'CRITICAL';
}

export const GLOBE_NODES: GlobeNode[] = [
  { id: 'isb', city: 'Islamabad', lat: 33.68, lng: 73.04, latencyMs: 12, firewall: 'GHOST-NAT', threat: 'LOW' },
  { id: 'tyo', city: 'Tokyo', lat: 35.67, lng: 139.65, latencyMs: 24, firewall: 'WAF-ZERO', threat: 'ELEVATED' },
  { id: 'ber', city: 'Berlin', lat: 52.52, lng: 13.4, latencyMs: 36, firewall: 'TLS-HARDEN', threat: 'ELEVATED' },
  { id: 'nyc', city: 'New York', lat: 40.71, lng: -74.0, latencyMs: 44, firewall: 'BGP-SCRUB', threat: 'CRITICAL' },
  { id: 'lon', city: 'London', lat: 51.5, lng: -0.12, latencyMs: 29, firewall: 'AEGIS-L7', threat: 'ELEVATED' },
];

export const VFS_FILES: Record<string, string> = {
  '/root/mission.txt': 'Run: recon example.com -> grep TOKEN -> decode R0hPU1R7VjR9',
  '/var/log/auth.log': 'sshd[902]: key_ok TOKEN=GHOST{LOG_EXTRACTED}',
  '/etc/ghost/v4.conf': 'runtime=vite-react\nshield=hex-grid\nvault=/vault/locked.bin',
  '~/.ssh/known_hosts': 'sat9.orbital.local ssh-ed25519 AAAAC3NzaC1lZDI1NTE5AAAAIGHOSTV4',
};

export const CTF_FLAGS = [
  { cmd: 'recon', flag: 'GHOST{DOH_MAPPED}', xp: 180 },
  { cmd: 'grep', flag: 'GHOST{LOG_EXTRACTED}', xp: 240 },
  { cmd: 'decode', flag: 'GHOST{V4_CRYPTO}', xp: 300 },
  { cmd: 'shield', flag: 'GHOST{HEX_SHIELD}', xp: 360 },
];
