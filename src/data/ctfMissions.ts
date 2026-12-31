export interface CtfMission {
  id: number;
  code: string;
  title: string;
  brief: string;
  commandHint: string;
  flag: string;
  xp: number;
}

export const CTF_MISSIONS: CtfMission[] = [
  { id: 1, code: 'CTF-01', title: 'Perimeter DoH Recon', brief: 'Run recon example.com to map public DNS TXT/A records.', commandHint: 'recon example.com', flag: 'GHOST{DNS_RECON_OK}', xp: 150 },
  { id: 2, code: 'CTF-02', title: 'Auth Log Grep', brief: 'Inspect /var/log/auth.log for leaked key fragments.', commandHint: 'grep KEY', flag: 'GHOST{AUTH_TRACE_99}', xp: 200 },
  { id: 3, code: 'CTF-03', title: 'Base64 Token Crack', brief: 'Decode R0hPU1R7VjVfT0ZGSUxJTkV9 in the crypto workbench.', commandHint: 'decode R0hPU1R7VjVfT0ZGSUxJTkV9', flag: 'GHOST{V5_OFFILINE}', xp: 250 },
  { id: 4, code: 'CTF-04', title: 'Client Telemetry Audit', brief: 'Check local runtime hardware & WebRTC leak status.', commandHint: 'whoami', flag: 'GHOST{WEBRTC_AUDITED}', xp: 300 },
  { id: 5, code: 'CTF-05', title: 'Shield Stress Test', brief: 'Engage hex firewall shield before running hydra.', commandHint: 'shield on', flag: 'GHOST{HEX_AEGIS_ROOT}', xp: 450 },
];
