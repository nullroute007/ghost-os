import type { DefconLevel, PortRow } from "../types/warTypes";

export interface DossierInput {
  callsign: string;
  target: string;
  defcon: DefconLevel;
  ports: PortRow[];
  frames: string[];
}

export function downloadForensicDossier(input: DossierInput): void {
  const payload = {
    generatedAt: new Date().toISOString(),
    ...input,
  };
  const blob = new Blob([JSON.stringify(payload, null, 2)], {
    type: "application/json",
  });
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = `ghost-dossier-${input.target.replace(/[^a-zA-Z0-9.-]/g, "_")}.json`;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
