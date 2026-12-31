export interface DnsRow {
  type: string;
  name: string;
  data: string;
  TTL: number;
}

export async function lookupDoh(domain: string): Promise<DnsRow[]> {
  const clean = domain.replace(/^https?:\/\//, '').split('/')[0].trim();
  const types = ['A', 'AAAA', 'MX', 'TXT'];
  const rows: DnsRow[] = [];
  for (const t of types) {
    try {
      const res = await fetch(`https://cloudflare-dns.com/dns-query?name=${encodeURIComponent(clean)}&type=${t}`, {
        headers: { accept: 'application/dns-json' },
      });
      if (!res.ok) continue;
      const json = await res.json() as { Answer?: Array<{ name: string; type: number; TTL: number; data: string }> };
      for (const ans of json.Answer || []) {
        rows.push({ type: t, name: ans.name, data: ans.data, TTL: ans.TTL });
      }
    } catch {
      rows.push({ type: t, name: clean, data: 'OFFLINE_OR_BLOCKED', TTL: 0 });
    }
  }
  return rows;
}
