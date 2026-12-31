export interface SmartCommandResult {
  lines: string[];
  tag: string;
}

const aliases = new Map<string, string>();

export function runSmartWarCommand(raw: string): SmartCommandResult {
  const cmd = raw.trim();
  if (!cmd) return { lines: [], tag: "IDLE" };

  const aliasMatch = cmd.match(/^alias\s+(\S+)=(.+)$/i);
  if (aliasMatch) {
    aliases.set(aliasMatch[1], aliasMatch[2].trim());
    return { lines: [`[OK] Alias set: ${aliasMatch[1]} -> ${aliasMatch[2].trim()}`], tag: "ALIAS" };
  }

  const expanded = aliases.get(cmd) ?? cmd;
  const lower = expanded.toLowerCase();

  if (lower.startsWith("scan ")) {
    const target = expanded.slice(5).trim() || "198.51.100.42";
    return {
      lines: [
        `[OK] Recon sweep against ${target}`,
        `[OK] Open ports detected: 22/ssh, 443/https · TTL=54`,
      ],
      tag: "RECON",
    };
  }

  if (lower === "trace") {
    return {
      lines: [
        "[OK] Hop 1: 10.42.0.1 (1.2ms) -> Hop 2: 172.16.0.9 (18.4ms) -> Hop 3: 198.51.100.42 (41.0ms)",
      ],
      tag: "TRACE",
    };
  }

  if (lower === "memdump") {
    return {
      lines: [
        "[WARN] Volatile heap snapshot 0x7ffde400..0x7ffdefff staged (read-only sim)",
      ],
      tag: "MEM",
    };
  }

  if (lower === "sqlmap") {
    return {
      lines: [
        "[BREACH] Parameter ?id= reflects boolean-based delay signature (sim)",
      ],
      tag: "SQLI",
    };
  }

  if (lower.startsWith("calc ")) {
    const expr = expanded.slice(5).trim();
    if (/^[0-9+\-*/().\s*]+$/.test(expr)) {
      try {
        const val = Function(`"use strict"; return (${expr});`)();
        return { lines: [`[OK] ${expr} = ${String(val)}`], tag: "CALC" };
      } catch {
        return { lines: ["[WARN] Invalid arithmetic expression"], tag: "CALC" };
      }
    }
  }

  return {
    lines: [`[OK] Dispatched: ${expanded}`],
    tag: "CMD",
  };
}
