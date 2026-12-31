export interface UrlForensicsResult {
  riskScore: number;
  isHttps: boolean;
  hasIpHost: boolean;
  suspiciousWords: string[];
}

export function analyzeUrlForensics(raw: string): UrlForensicsResult {
  const value = raw.trim();
  const lower = value.toLowerCase();
  const isHttps = lower.startsWith("https://");
  const hasIpHost = /https?:\/\/\d{1,3}(?:\.\d{1,3}){3}/.test(lower);
  const keywords = ["login", "verify", "wallet", "update", "auth", "secure", "account", "token"];
  const suspiciousWords = keywords.filter((k) => lower.includes(k));

  let riskScore = 15;
  if (!isHttps) riskScore += 25;
  if (hasIpHost) riskScore += 30;
  riskScore += Math.min(29, suspiciousWords.length * 10);

  return {
    riskScore: Math.min(99, riskScore),
    isHttps,
    hasIpHost,
    suspiciousWords,
  };
}

export interface FingerprintRow {
  label: string;
  value: string;
}

export function collectBrowserFingerprintAudit(): FingerprintRow[] {
  if (typeof navigator === "undefined") {
    return [{ label: "ENV", value: "SSR / NON-BROWSER" }];
  }
  return [
    { label: "PLATFORM", value: navigator.platform || "UNKNOWN" },
    { label: "LANG", value: navigator.language || "UNKNOWN" },
    { label: "THREADS", value: String(navigator.hardwareConcurrency ?? "N/A") },
    { label: "COOKIES", value: navigator.cookieEnabled ? "ENABLED" : "BLOCKED" },
  ];
}

const OUI_MAP: Record<string, string> = {
  "00:1A:2B": "Ayecom Technology",
  "02:42:AC": "Docker Virtual NIC",
  "3C:5A:B4": "Google Nest / Hardware",
  "DC:A6:32": "Raspberry Pi Trading",
};

export function lookupMacVendor(mac: string): string {
  const prefix = mac.trim().toUpperCase().slice(0, 8);
  return OUI_MAP[prefix] ?? "Randomized / Unregistered OUI";
}
