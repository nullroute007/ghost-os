export function calcPasswordEntropy(pw: string): { bits: number; rating: string; crackTime: string } {
  if (!pw) return { bits: 0, rating: 'EMPTY', crackTime: 'instant' };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  const bits = Number((pw.length * Math.log2(Math.max(pool, 1))).toFixed(1));
  const guessesPerSec = 1e10;
  const seconds = Math.pow(2, bits) / guessesPerSec;
  const crackTime =
    seconds < 1 ? '< 1 sec' :
    seconds < 3600 ? `${Math.round(seconds / 60)} min` :
    seconds < 86400 ? `${Math.round(seconds / 3600)} hrs` :
    seconds < 31536000 ? `${Math.round(seconds / 86400)} days` :
    `${Math.min(999999, Math.round(seconds / 31536000))} yrs`;
  const rating = bits < 36 ? 'WEAK' : bits < 60 ? 'FAIR' : bits < 80 ? 'STRONG' : 'FORTRESS';
  return { bits, rating, crackTime };
}

export function decodeJwtOrBase64(input: string): string {
  const trimmed = input.trim();
  const parts = trimmed.split('.');
  const b64ToUtf8 = (s: string) => {
    const norm = s.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(s.length / 4) * 4, '=');
    return decodeURIComponent(escape(atob(norm)));
  };
  if (parts.length === 3) {
    try {
      const header = JSON.parse(b64ToUtf8(parts[0]));
      const payload = JSON.parse(b64ToUtf8(parts[1]));
      const expStatus = typeof payload.exp === 'number'
        ? (Date.now() / 1000 > payload.exp ? 'EXPIRED' : 'VALID')
        : 'NO_EXP';
      return JSON.stringify({ type: 'JWT', expStatus, header, payload }, null, 2);
    } catch {
      return 'Invalid JWT encoding.';
    }
  }
  try {
    return b64ToUtf8(trimmed);
  } catch {
    const hex = Array.from(new TextEncoder().encode(trimmed))
      .map((b) => b.toString(16).padStart(2, '0'))
      .join(' ');
    return `HEX: ${hex}`;
  }
}

export async function digestText(algo: 'SHA-256' | 'SHA-384' | 'SHA-512', data: BufferSource): Promise<string> {
  const buf = await crypto.subtle.digest(algo, data);
  return Array.from(new Uint8Array(buf)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function collectClientTelemetry(): Promise<Record<string, string>> {
  const nav = navigator as Navigator & {
    deviceMemory?: number;
    connection?: { effectiveType?: string; downlink?: number };
  };
  let battery = 'N/A';
  if ('getBattery' in navigator) {
    try {
      const b = await (navigator as Navigator & { getBattery: () => Promise<{ level: number; charging: boolean }> }).getBattery();
      battery = `${Math.round(b.level * 100)}% (${b.charging ? 'AC' : 'BAT'})`;
    } catch { battery = 'BLOCKED'; }
  }
  let webrtcStatus = 'NO_LEAK_DETECTED';
  try {
    const pc = new RTCPeerConnection({ iceServers: [] });
    pc.createDataChannel('ghost');
    const offer = await pc.createOffer();
    await pc.setLocalDescription(offer);
    if (offer.sdp && /\d+\.\d+\.\d+\.\d+/.test(offer.sdp)) webrtcStatus = 'CANDIDATE_SDP_PRESENT';
    pc.close();
  } catch { webrtcStatus = 'PROTECTED'; }
  return {
    cores: String(navigator.hardwareConcurrency || 'N/A'),
    ramGB: String(nav.deviceMemory || 'N/A'),
    battery,
    link: nav.connection?.effectiveType ? `${nav.connection.effectiveType} (${nav.connection.downlink || '?'} Mbps)` : 'N/A',
    tz: Intl.DateTimeFormat().resolvedOptions().timeZone,
    webrtc: webrtcStatus,
  };
}
