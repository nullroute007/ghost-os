import React, { useEffect, useRef, useState } from "react";
export const OpticHudCamApp: React.FC = () => {
  const videoRef = useRef<HTMLVideoElement>(null);
  const [status, setStatus] = useState("LOCAL_IDLE");
  useEffect(() => {
    let stream: MediaStream | null = null;
    navigator.mediaDevices?.getUserMedia({ video: true, audio: false }).then((s) => {
      stream = s;
      if (videoRef.current) videoRef.current.srcObject = s;
      setStatus("OPTIC_LOCKED_LOCAL");
    }).catch(() => setStatus("CAMERA_UNAVAILABLE"));
    return () => stream?.getTracks().forEach((t) => t.stop());
  }, []);
  return (
    <div className="p-3 space-y-2 text-xs font-mono">
      <div className="relative rounded overflow-hidden border border-[var(--accent-primary)]/50 bg-black h-56">
        <video ref={videoRef} autoPlay playsInline muted className="w-full h-full object-cover opacity-80" />
        <div className="absolute inset-4 border border-dashed border-[var(--accent-primary)]/60 pointer-events-none flex items-center justify-center text-[10px]">
          [ + TARGET RETICLE // {status} ]
        </div>
      </div>
    </div>
  );
};
