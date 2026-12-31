export function passwordMetrics(pw: string) {
  if (!pw) return { bits: 0, strength: 'Empty', crackEta: 'instant', pct: 0 };
  let charset = 0;
  if (/[a-z]/.test(pw)) charset += 26;
  if (/[A-Z]/.test(pw)) charset += 26;
  if (/[0-9]/.test(pw)) charset += 10;
  if (/[^A-Za-z0-9]/.test(pw)) charset += 32;
  const bits = Number((pw.length * Math.log2(Math.max(charset, 1))).toFixed(1));
  const secs = Math.pow(2, bits) / 1e10;
  const crackEta = secs < 1 ? '< 1 sec' : secs < 3600 ? `${Math.ceil(secs / 60)} min` : secs < 86400 ? `${Math.ceil(secs / 3600)} hrs` : `${Math.min(999999, Math.ceil(secs / 86400))} days`;
  const strength = bits < 40 ? 'Weak' : bits < 65 ? 'Fair' : bits < 90 ? 'Strong' : 'Fortress';
  return { bits, strength, crackEta, pct: Math.min(100, Math.round((bits / 110) * 100)) };
}

export function decodeToken(input: string) {
  const s = input.trim();
  const b64 = (v: string) => decodeURIComponent(escape(atob(v.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(v.length / 4) * 4, '='))));
  const parts = s.split('.');
  if (parts.length === 3) {
    try { return JSON.stringify({ jwtHeader: JSON.parse(b64(parts[0])), jwtPayload: JSON.parse(b64(parts[1])) }, null, 2); }
    catch { return 'Invalid JWT'; }
  }
  try { return b64(s); }
  catch { return 'HEX: ' + Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, '0')).join(' '); }
}

export async function shaDigest(algo: 'SHA-256' | 'SHA-512', buf: ArrayBuffer) {
  const h = await crypto.subtle.digest(algo, buf);
  return Array.from(new Uint8Array(h)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function stripExifCanvas(file: File) {
  const bmp = await createImageBitmap(file);
  const c = document.createElement('canvas');
  c.width = bmp.width; c.height = bmp.height;
  c.getContext('2d')!.drawImage(bmp, 0, 0);
  bmp.close();
  return { name: file.name, width: c.width, height: c.height, cleanUrl: c.toDataURL('image/jpeg', 0.92) };
}

export async function inspectDevice() {
  const nav = navigator as Navigator & { deviceMemory?: number; connection?: { effectiveType?: string; downlink?: number } };
  let battery = 'N/A';
  if ('getBattery' in navigator) {
    try {
      const b = await (navigator as Navigator & { getBattery: () => Promise<{ level: number; charging: boolean }> }).getBattery();
      battery = `${Math.round(b.level * 100)}%${b.charging ? ' (Charging)' : ''}`;
    } catch { battery = 'Restricted'; }
  }
  return {
    cores: navigator.hardwareConcurrency || 0,
    ramGB: nav.deviceMemory || 0,
    battery,
    connection: nav.connection?.effectiveType ? `${nav.connection.effectiveType} (${nav.connection.downlink ?? '?'} Mbps)` : 'Online',
    timezone: Intl.DateTimeFormat().resolvedOptions().timeZone,
    webrtc: typeof RTCPeerConnection !== 'undefined' ? 'Available (Local-Safe)' : 'Unavailable',
  };
}
