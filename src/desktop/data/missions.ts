export interface MissionItem {
  id: string;
  title: string;
  prompt: string;
  hint: string;
  flag: string;
  xp: number;
}

export const MISSIONS: MissionItem[] = [
  { id: 'm1', title: 'First Telemetry Check', prompt: 'Run whoami in Smart Terminal or inspect device info in OSINT Lab.', hint: 'Type whoami in Smart Terminal.', flag: 'GHOST{SYS_AUDITED}', xp: 150 },
  { id: 'm2', title: 'Log Forensics', prompt: 'Grep TOKEN in Smart Terminal.', hint: 'Type grep TOKEN.', flag: 'GHOST{LOG_TRACE}', xp: 220 },
  { id: 'm3', title: 'Vault Extraction', prompt: 'Unlock the Secret Vault (passcode 1337).', hint: 'Passcode is 1337.', flag: 'GHOST{VAULT_OPEN}', xp: 300 },
  { id: 'm4', title: 'Theme Mastery', prompt: 'Switch OS theme in Top Bar or Settings to Crimson Alert.', hint: 'Pick crimson in theme selector.', flag: 'GHOST{RED_OPERATOR}', xp: 250 },
];

export function rankFromXp(xp: number) {
  if (xp >= 800) return 'PHANTOM';
  if (xp >= 350) return 'NETRUNNER';
  return 'SCRIPT KIDDIE';
}
