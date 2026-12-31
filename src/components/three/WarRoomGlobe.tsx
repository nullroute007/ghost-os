import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Line } from '@react-three/drei';
import * as THREE from 'three';
import { useGhostStore, type VisionMode } from '../../store/useGhostStore';

const THREAT_NODES = [
  { id: 'tyo', name: 'Tokyo', lat: 35.67, lng: 139.65, latency: '19ms', fw: 'DROP-FLOOD', risk: 'HIGH' },
  { id: 'ber', name: 'Berlin', lat: 52.52, lng: 13.4, latency: '34ms', fw: 'TLS-STRICT', risk: 'MED' },
  { id: 'nyc', name: 'New York', lat: 40.71, lng: -74.0, latency: '42ms', fw: 'WAF-L7', risk: 'HIGH' },
  { id: 'isb', name: 'Islamabad', lat: 33.68, lng: 73.04, latency: '11ms', fw: 'GHOST-NAT', risk: 'LOW' },
  { id: 'lon', name: 'London', lat: 51.5, lng: -0.12, latency: '28ms', fw: 'BGP-GUARD', risk: 'MED' },
];

const PALETTE: Record<VisionMode, { primary: string; secondary: string; shield: string }> = {
  cyan: { primary: '#00f0ff', secondary: '#00ff9d', shield: '#00d2ff' },
  red: { primary: '#ff2a4b', secondary: '#ff7b00', shield: '#ff1e42' },
  amber: { primary: '#ffb300', secondary: '#ffe082', shield: '#ff8f00' },
  monochrome: { primary: '#e2e8f0', secondary: '#94a3b8', shield: '#cbd5e1' },
};

function latLngToVec3(lat: number, lng: number, radius = 1.66): THREE.Vector3 {
  const phi = ((90 - lat) * Math.PI) / 180;
  const theta = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

const GlobeBody: React.FC<{ onSelect: (n: (typeof THREAT_NODES)[number]) => void }> = ({ onSelect }) => {
  const globeRef = useRef<THREE.Group>(null);
  const satRef = useRef<THREE.Group>(null);
  const shieldRef = useRef<THREE.Mesh>(null);
  const { visionMode, shieldActive, ddosPulse } = useGhostStore();
  const colors = PALETTE[visionMode];

  const arcs = useMemo(() => {
    const pairs: [number, number][] = [[0, 2], [1, 3], [2, 4], [3, 0], [4, 1]];
    return pairs.map(([a, b]) => {
      const p1 = latLngToVec3(THREAT_NODES[a].lat, THREAT_NODES[a].lng, 1.67);
      const p2 = latLngToVec3(THREAT_NODES[b].lat, THREAT_NODES[b].lng, 1.67);
      const curve = new THREE.CubicBezierCurve3(
        p1,
        p1.clone().multiplyScalar(1.35),
        p2.clone().multiplyScalar(1.35),
        p2
      );
      return curve.getPoints(32);
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (globeRef.current) globeRef.current.rotation.y += 0.0022;
    if (satRef.current) {
      satRef.current.position.set(Math.cos(t * 0.7) * 2.25, Math.sin(t * 0.45) * 0.75, Math.sin(t * 0.7) * 2.25);
      satRef.current.lookAt(0, 0, 0);
    }
    if (shieldRef.current) {
      shieldRef.current.rotation.y = -t * 0.25;
      const mat = shieldRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = ddosPulse ? 0.55 : 0.24;
    }
  });

  return (
    <>
      <ambientLight intensity={0.7} />
      <pointLight position={[5, 4, 5]} intensity={2.2} color={colors.primary} />
      <group ref={globeRef}>
        <mesh>
          <sphereGeometry args={[1.64, 36, 28]} />
          <meshStandardMaterial color="#05131f" wireframe transparent opacity={0.35} />
        </mesh>
        <mesh>
          <sphereGeometry args={[1.61, 32, 24]} />
          <meshStandardMaterial color="#030912" roughness={0.8} metalness={0.2} />
        </mesh>
        {THREAT_NODES.map((n) => (
          <mesh
            key={n.id}
            position={latLngToVec3(n.lat, n.lng, 1.68)}
            onClick={(e) => { e.stopPropagation(); onSelect(n); }}
          >
            <sphereGeometry args={[0.075, 12, 12]} />
            <meshBasicMaterial color={n.risk === 'HIGH' ? '#ff2a4b' : colors.secondary} />
          </mesh>
        ))}
        {arcs.map((pts, i) => (
          <Line key={i} points={pts} color={i % 2 === 0 ? colors.primary : '#ff2a4b'} lineWidth={2} transparent opacity={0.85} />
        ))}
      </group>

      {/* Orbiting Spy Satellite + Volumetric Scan Cone */}
      <group ref={satRef}>
        <mesh>
          <octahedronGeometry args={[0.1, 0]} />
          <meshBasicMaterial color={colors.secondary} />
        </mesh>
        <mesh position={[0, 0, -0.55]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.42, 1.1, 18, 1, true]} />
          <meshBasicMaterial color={colors.primary} wireframe transparent opacity={0.32} side={THREE.DoubleSide} />
        </mesh>
      </group>

      {/* 3D Hexagonal Firewall Shield */}
      {(shieldActive || ddosPulse) && (
        <mesh ref={shieldRef}>
          <icosahedronGeometry args={[2.04, 2]} />
          <meshBasicMaterial color={ddosPulse ? '#ff2a4b' : colors.shield} wireframe transparent opacity={0.26} />
        </mesh>
      )}
      <OrbitControls enablePan={false} enableZoom />
    </>
  );
};

export const WarRoomGlobe: React.FC = () => {
  const [selected, setSelected] = useState<(typeof THREAT_NODES)[number]>(THREAT_NODES[3]);
  const [webglOk, setWebglOk] = useState(true);

  if (!webglOk) {
    return (
      <div className="h-full w-full flex items-center justify-center bg-black/70 text-xs font-mono text-[var(--accent-primary)]">
        OFFLINE / 2D FALLBACK RADAR ACTIVE — NODE: {selected.name} ({selected.latency})
      </div>
    );
  }

  return (
    <div className="relative w-full h-full bg-[#02060c]">
      <Canvas
        camera={{ position: [0, 0.8, 4.5], fov: 45 }}
        onCreated={({ gl }) => {
          gl.domElement.addEventListener('webglcontextlost', (e) => { e.preventDefault(); setWebglOk(false); });
        }}
      >
        <GlobeBody onSelect={setSelected} />
      </Canvas>
      <div className="absolute top-2 left-2.5 ghost-panel px-2.5 py-1.5 text-[10px] font-mono">
        <div className="font-hud text-[var(--accent-primary)]">{selected.name.toUpperCase()} NODE</div>
        <div>LATENCY: {selected.latency} · FW: {selected.fw} · RISK: {selected.risk}</div>
      </div>
    </div>
  );
};
