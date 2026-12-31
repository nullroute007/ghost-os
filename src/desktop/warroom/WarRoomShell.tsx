import React, { useEffect, useState } from "react";
import "./styles/warroom.css";
import {
  useWarRoomStore,
  WarHudFrame,
  TopDefconBar,
  FKeyFunctionBar,
  BossKeyScreen,
  OscilloscopePanel,
  ThreatMapHud,
  TorCircuitHud,
  OpenPortsTable,
  ForensicTokenModal,
  VoiceWaveformHud,
  SmartWarTerminal,
  AircrackHudApp,
  SqlmapHudApp,
  UrlForensicsApp,
  CryptoPlaygroundApp,
  MacPrivacyHudApp,
  KillChainHudApp,
  WipeShredderHud,
  WpmHeatmapHud,
  downloadForensicDossier,
  runSmartWarCommand,
} from "./index";

export const WarRoomShell: React.FC<{ children?: React.ReactNode }> = ({ children }) => {
  const war = useWarRoomStore();
  const [utc, setUtc] = useState(() => new Date().toISOString().slice(11, 19) + " UTC");
  const [lastEsc, setLastEsc] = useState(0);

  useEffect(() => {
    const id = window.setInterval(() => setUtc(new Date().toISOString().slice(11, 19) + " UTC"), 1000);
    return () => clearInterval(id);
  }, []);

  useEffect(() => {
    const onKey = (e: KeyboardEvent) => {
      if (e.key === "Escape") {
        const now = Date.now();
        if (now - lastEsc < 450) war.setBossKeyLocked(!war.bossKeyLocked);
        setLastEsc(now);
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [lastEsc, war]);

  if (!war.enabled) return <>{children}</>;
  if (war.bossKeyLocked) return <BossKeyScreen onUnlock={() => war.setBossKeyLocked(false)} />;

  const handleFKey = (key: string) => {
    if (key.startsWith("F2")) runSmartWarCommand("scan 198.51.100.42");
    if (key.startsWith("F3")) runSmartWarCommand("trace");
    if (key.startsWith("F4")) war.toggleWarApp("aircrack", true);
    if (key.startsWith("F5")) war.toggleWarApp("sqlmap", true);
    if (key.startsWith("F6")) war.toggleWarApp("cryptoplay", true);
    if (key.startsWith("F7")) {
      downloadForensicDossier({
        callsign: "GHOST-01",
        target: war.activeTarget,
        defcon: war.defcon,
        ports: war.ports,
        frames: war.castFrames,
      });
    }
    if (key.startsWith("F8")) war.setBossKeyLocked(true);
  };

  return (
    <div data-palette={war.palette} className="min-h-screen bg-[#04080e] text-slate-100 war-grid flex flex-col">
      <TopDefconBar defcon={war.defcon} target={war.activeTarget} mode={war.activeModeBanner} utc={utc} />
      <div className="flex flex-wrap items-center justify-between gap-2 px-3 py-1.5 border-b border-white/10 text-[11px] font-mono">
        <div className="flex flex-wrap gap-1.5">
          {(["mrrobot", "watchdogs", "arasaka", "ghostgold"] as const).map((p) => (
            <button key={p} onClick={() => war.setPalette(p)} className={`px-2 py-0.5 border ${war.palette === p ? "border-cyan-400 text-cyan-300" : "border-white/15"}`}>{p}</button>
          ))}
        </div>
        <div className="flex flex-wrap gap-1.5 items-center">
          <VoiceWaveformHud onTranscript={(t) => runSmartWarCommand(t)} />
          <button onClick={war.toggleStealthVpn} className="px-2 py-0.5 border border-white/20">{war.stealthVpn ? "VPN: ON" : "VPN: OFF"}</button>
          <button onClick={() => war.setAutopilotDemo(!war.autopilotDemo)} className="px-2 py-0.5 border border-white/20">{war.autopilotDemo ? "AUTO: ON" : "AUTO: OFF"}</button>
          <button onClick={() => war.setEnabled(false)} className="px-2 py-0.5 border border-amber-400/50 text-amber-300">v4/v5 DESKTOP</button>
        </div>
      </div>

      <main className="flex-1 p-3 grid grid-cols-1 lg:grid-cols-12 gap-3">
        <div className="lg:col-span-4 space-y-3">
          <WarHudFrame title="Threat Map" tag="3D/2D"><ThreatMapHud target={war.activeTarget} stealth={war.stealthVpn} /></WarHudFrame>
          <WarHudFrame title="Bandwidth Scope" tag="FFT"><OscilloscopePanel /></WarHudFrame>
          <WarHudFrame title="TOR Circuit" tag="4-HOP"><TorCircuitHud /></WarHudFrame>
          <WarHudFrame title="Open Ports" tag="TCP"><OpenPortsTable ports={war.ports} onSelect={(ip) => war.openForensicPopup({ kind: "ip", value: ip, reputation: "PORT TARGET", note: "Selected from OpenPortsTable." })} /></WarHudFrame>
        </div>
        <div className="lg:col-span-8 flex flex-col gap-3">
          <WarHudFrame title="Smart War Terminal" tag="LIVE">
            <div className="h-64"><SmartWarTerminal /></div>
          </WarHudFrame>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
            <WarHudFrame title="Aircrack HUD" tag="802.11"><AircrackHudApp /></WarHudFrame>
            <WarHudFrame title="SQLMap HUD" tag="SQLI"><SqlmapHudApp /></WarHudFrame>
            <WarHudFrame title="URL Forensics" tag="URI"><UrlForensicsApp /></WarHudFrame>
            <WarHudFrame title="Crypto Lab" tag="AES/RSA"><CryptoPlaygroundApp /></WarHudFrame>
            <WarHudFrame title="MAC & Privacy" tag="OUI"><MacPrivacyHudApp /></WarHudFrame>
            <WarHudFrame title="Kill Chain" tag="MITRE"><KillChainHudApp /></WarHudFrame>
            <WarHudFrame title="Wipe Shredder" tag="SCRUB"><WipeShredderHud /></WarHudFrame>
            <WarHudFrame title="WPM Cadence" tag="HID"><WpmHeatmapHud /></WarHudFrame>
          </div>
          {children}
        </div>
      </main>

      <FKeyFunctionBar onKey={handleFKey} />
      <ForensicTokenModal target={war.forensicPopup} onClose={() => war.openForensicPopup(null)} />
    </div>
  );
};
