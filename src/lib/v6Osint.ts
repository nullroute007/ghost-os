export function calcEntropy(pw: string) {
  if (!pw) return { bits: 0, label: 'EMPTY', eta: 'instant' };
  let pool = 0;
  if (/[a-z]/.test(pw)) pool += 26;
  if (/[A-Z]/.test(pw)) pool += 26;
  if (/[0-9]/.test(pw)) pool += 10;
  if (/[^A-Za-z0-9]/.test(pw)) pool += 32;
  const bits = Number((pw.length * Math.log2(Math.max(pool, 1))).toFixed(1));
  const secs = Math.pow(2, bits) / 1e10;
  return {
    bits,
    label: bits < 40 ? 'WEAK' : bits < 64 ? 'MODERATE' : bits < 90 ? 'STRONG' : 'SOVEREIGN',
    eta: secs < 1 ? '< 1s' : secs < 3600 ? `${Math.ceil(secs / 60)}m` : `${Math.min(999999, Math.ceil(secs / 86400))}d`,
  };
}

export function decodeCrypto(input: string) {
  const s = input.trim();
  const b64 = (v: string) =>
    decodeURIComponent(escape(atob(v.replace(/-/g, '+').replace(/_/g, '/').padEnd(Math.ceil(v.length / 4) * 4, '='))));
  const parts = s.split('.');
  if (parts.length === 3) {
    try {
      return JSON.stringify({ header: JSON.parse(b64(parts[0])), payload: JSON.parse(b64(parts[1])) }, null, 2);
    } catch {
      return 'Malformed JWT';
    }
  }
  try {
    return b64(s);
  } catch {
    return 'HEX: ' + Array.from(new TextEncoder().encode(s)).map((b) => b.toString(16).padStart(2, '0')).join(' ');
  }
}

export async function hashBuffer(algo: 'SHA-256' | 'SHA-384' | 'SHA-512', buf: ArrayBuffer) {
  const digest = await crypto.subtle.digest(algo, buf);
  return Array.from(new Uint8Array(digest)).map((b) => b.toString(16).padStart(2, '0')).join('');
}

export async function stripImageExif(file: File) {
  const bmp = await createImageBitmap(file);
  const canvas = document.createElement('canvas');
  canvas.width = bmp.width;
  canvas.height = bmp.height;
  canvas.getContext('2d')!.drawImage(bmp, 0, 0);
  bmp.close();
  return { name: file.name, width: canvas.width, height: canvas.height, cleanUrl: canvas.toDataURL('image/jpeg', 0.92) };
}

export async function queryDoh(domain: string) {
  const host = domain.replace(/^https?:\/\//, '').split('/')[0].trim();
  const rows: Array<{ type: string; name: string; data: string }> = [];
  for (const t of ['A', 'AAAA', 'MX', 'TXT']) {
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(host)}&type=${t}`, {
        headers: { accept: 'application/dns-json' },
      });
      if (!res.ok) continue;
      const body = (await res.json()) as { Answer?: Array<{ name: string; data: string }> };
      for (const a of body.Answer || []) rows.push({ type: t, name: a.name, data: a.data });
    } catch {
      rows.push({ type: t, name: host, data: 'OFFLINE_FALLBACK' });
    }
  }
  return rows;
}
