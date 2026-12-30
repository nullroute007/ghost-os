import React, { useMemo, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useGhostStore } from '../../store/useGhostStore';

function latLngToVec3(lat: number, lng: number, radius = 1.66): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

// Approximate continent polygons [lat, lng] for procedural landmass rendering
const CONTINENTS: [number, number][][] = [
  // North America
  [[68,-160],[70,-125],[60,-95],[49,-60],[31,-81],[18,-96],[14,-86],[28,-112],[48,-125]],
  // South America
  [[11,-72],[4,-50],[-23,-42],[-53,-68],[-34,-71],[-5,-81]],
  // Europe
  [[70,25],[60,5],[43,-9],[37,15],[45,38],[56,60],[68,40]],
  // Africa
  [[36,-6],[32,32],[12,51],[-26,33],[-34,18],[5,-8],[21,-17]],
  // Asia
  [[72,65],[65,170],[36,140],[22,114],[8,104],[22,72],[13,44],[38,35],[55,60]],
  // Australia
  [[-12,130],[-18,146],[-38,147],[-34,115],[-22,114]],
];

function createEarthTexture(accentHex: string): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = 1024;
  canvas.height = 512;
  const ctx = canvas.getContext('2d')!;

  // Ocean base
  ctx.fillStyle = '#040b14';
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  // Subtle lat/lng grid
  ctx.strokeStyle = 'rgba(0, 210, 255, 0.14)';
  ctx.lineWidth = 1;
  for (let x = 0; x <= canvas.width; x += 64) {
    ctx.beginPath(); ctx.moveTo(x, 0); ctx.lineTo(x, canvas.height); ctx.stroke();
  }
  for (let y = 0; y <= canvas.height; y += 64) {
    ctx.beginPath(); ctx.moveTo(0, y); ctx.lineTo(canvas.width, y); ctx.stroke();
  }

  // Continents fill + glowing coast
  ctx.fillStyle = 'rgba(0, 255, 157, 0.22)';
  ctx.strokeStyle = accentHex;
  ctx.lineWidth = 2;
  CONTINENTS.forEach((poly) => {
    ctx.beginPath();
    poly.forEach(([lat, lng], i) => {
      const x = ((lng + 180) / 360) * canvas.width;
      const y = ((90 - lat) / 180) * canvas.height;
      if (i === 0) ctx.moveTo(x, y);
      else ctx.lineTo(x, y);
    });
    ctx.closePath();
    ctx.fill();
    ctx.stroke();
  });

  // Tactical dot-matrix overlay on land/grid
  ctx.fillStyle = accentHex;
  for (let y = 12; y < canvas.height; y += 10) {
    for (let x = 12; x < canvas.width; x += 10) {
      if (ctx.getImageData(x, y, 1, 1).data[1] > 45 && Math.random() > 0.35) {
        ctx.fillRect(x, y, 2, 2);
      }
    }
  }

  // Day/Night solar terminator band
  const grad = ctx.createLinearGradient(0, 0, canvas.width, 0);
  grad.addColorStop(0.0, 'rgba(0,0,0,0.68)');
  grad.addColorStop(0.35, 'rgba(0,0,0,0.12)');
  grad.addColorStop(0.65, 'rgba(0,0,0,0.0)');
  grad.addColorStop(1.0, 'rgba(0,0,0,0.72)');
  ctx.fillStyle = grad;
  ctx.fillRect(0, 0, canvas.width, canvas.height);

  const tex = new THREE.CanvasTexture(canvas);
  tex.needsUpdate = true;
  return tex;
}

const FIBER_ROUTES: [[number, number], [number, number]][] = [
  [[47.37, 8.54], [40.71, -74.0]],
  [[31.52, 74.35], [1.35, 103.82]],
  [[1.35, 103.82], [35.67, 139.65]],
  [[51.5, -0.12], [25.2, 55.27]],
];

const GlobeScene: React.FC = () => {
  const globeRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Mesh>(null);
  const ringRef = useRef<THREE.Mesh>(null);
  const { targets, activeTargetId, proxyHops, traceLevel } = useGhostStore();

  const accent = traceLevel > 85 ? '#ff2a4b' : '#00ff9d';
  const secondary = '#00d2ff';

  const earthTex = useMemo(() => createEarthTexture(accent), [accent]);

  const fiberLines = useMemo(
    () =>
      FIBER_ROUTES.map(([a, b]) => {
        const p1 = latLngToVec3(a[0], a[1], 1.65);
        const p2 = latLngToVec3(b[0], b[1], 1.65);
        const mid = p1.clone().add(p2).multiplyScalar(0.5).normalize().multiplyScalar(1.88);
        return new THREE.QuadraticBezierCurve3(p1, mid, p2).getPoints(28);
      }),
    []
  );

  const proxyArcs = useMemo(() => {
    const active = targets.find((t) => t.id === activeTargetId) || targets[0];
    const end = latLngToVec3(active.lat, active.lng, 1.67);
    const sources = targets.filter((t) => t.id !== active.id).slice(0, Math.max(1, Math.min(proxyHops, 5)));
    return sources.map((src) => {
      const start = latLngToVec3(src.lat, src.lng, 1.67);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.48);
      return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(36);
    });
  }, [targets, activeTargetId, proxyHops]);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) globeRef.current.rotation.y += 0.0024;
    if (ringRef.current) ringRef.current.rotation.z = t * 0.25;
    if (satRef.current) {
      satRef.current.position.set(Math.cos(t * 0.65) * 2.32, Math.sin(t * 0.42) * 0.9, Math.sin(t * 0.65) * 2.32);
      satRef.current.rotation.y = -t;
    }
  });

  const activeTarget = targets.find((t) => t.id === activeTargetId) || targets[0];

  return (
    <>
      <ambientLight intensity={0.75} />
      <pointLight position={[6, 4, 5]} intensity={2.2} color={accent} />

      <group ref={globeRef}>
        {/* Textured Landmass Earth */}
        <mesh>
          <sphereGeometry args={[1.64, 48, 36]} />
          <meshStandardMaterial map={earthTex} roughness={0.6} metalness={0.2} />
        </mesh>

        {/* Subtle Wireframe Latitude Overlay */}
        <mesh>
          <sphereGeometry args={[1.655, 24, 16]} />
          <meshBasicMaterial color={accent} wireframe transparent opacity={0.12} />
        </mesh>

        {/* Submarine Fiber Optic Cables */}
        {fiberLines.map((pts, i) => (
          <Line key={`f-${i}`} points={pts} color={secondary} lineWidth={1.1} transparent opacity={0.5} />
        ))}

        {/* Target Nodes + Strike Ring */}
        {targets.map((target) => {
          const pos = latLngToVec3(target.lat, target.lng, 1.68);
          const isActive = target.id === activeTargetId;
          return (
            <group key={target.id} position={pos}>
              <mesh>
                <sphereGeometry args={[isActive ? 0.07 : 0.04, 12, 12]} />
                <meshBasicMaterial color={target.compromised ? '#00ff41' : isActive ? '#ff2a4b' : secondary} />
              </mesh>
              {isActive && (
                <mesh rotation={[Math.PI / 2, 0, 0]}>
                  <ringGeometry args={[0.11, 0.14, 24]} />
                  <meshBasicMaterial color="#ff2a4b" side={THREE.DoubleSide} />
                </mesh>
              )}
            </group>
          );
        })}

        {/* Curved Proxy Laser Arcs */}
        {proxyArcs.map((pts, i) => (
          <Line key={`a-${i}`} points={pts} color={i === 0 ? accent : '#ff8a00'} lineWidth={2} transparent opacity={0.9} />
        ))}
      </group>

      {/* Orbital Radar Ring */}
      <mesh ref={ringRef} rotation={[Math.PI / 2.6, 0, 0]}>
        <torusGeometry args={[2.08, 0.008, 8, 96]} />
        <meshBasicMaterial color={secondary} transparent opacity={0.45} />
      </mesh>

      {/* SAT-9 Satellite */}
      <mesh ref={satRef}>
        <octahedronGeometry args={[0.085, 0]} />
        <meshStandardMaterial color="#ffffff" emissive={secondary} emissiveIntensity={2.4} />
      </mesh>

      <OrbitControls enableZoom enablePan={false} />
      <mesh visible={false} userData={{ activeTarget }} />
    </>
  );
};

export const CyberGlobe: React.FC = () => {
  const { targets, activeTargetId, proxyHops } = useGhostStore();
  const active = targets.find((t) => t.id === activeTargetId) || targets[0];

  return (
    <div className="w-full h-full relative bg-[#02060c]">
      <Canvas camera={{ position: [0, 0.9, 4.35], fov: 44 }}>
        <GlobeScene />
      </Canvas>
      <div className="absolute top-2 left-2.5 text-[10px] font-hud text-[var(--accent-primary)] bg-black/65 px-2 py-0.5 border border-[var(--border-glow)] pointer-events-none">
        LOCK: {active.name} ({active.lat.toFixed(1)}, {active.lng.toFixed(1)}) · HOPS: {proxyHops}
      </div>
      <div className="absolute bottom-2 left-2.5 text-[10px] font-hud tracking-widest opacity-85 pointer-events-none text-[var(--accent-secondary)]">
        SAT-9 ALT: 422.4 KM · VEL: 7.66 KM/S · FIBER+SOLAR ACTIVE
      </div>
    </div>
  );
};
