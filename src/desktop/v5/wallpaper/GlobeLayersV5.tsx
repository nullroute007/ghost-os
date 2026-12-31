import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line, Html } from '@react-three/drei';
import * as THREE from 'three';
import { ambientSynth } from '../audio/AmbientSynthEngine';

export interface CityNodeV5 {
  id: string;
  name: string;
  lat: number;
  lon: number;
  latencyMs: number;
  threat: 'LOW' | 'ELEVATED' | 'CRITICAL';
  firewall: string;
}

export const CITY_NODES_V5: CityNodeV5[] = [
  { id: 'khi', name: 'Karachi Relay', lat: 24.86, lon: 67.0, latencyMs: 18, threat: 'LOW', firewall: 'ACTIVE' },
  { id: 'zrh', name: 'Zurich Vault', lat: 47.37, lon: 8.54, latencyMs: 42, threat: 'LOW', firewall: 'HARDENED' },
  { id: 'rek', name: 'Reykjavik Node', lat: 64.14, lon: -21.94, latencyMs: 61, threat: 'ELEVATED', firewall: 'SCRUBBING' },
  { id: 'tyo', name: 'Tokyo Edge', lat: 35.67, lon: 139.65, latencyMs: 29, threat: 'CRITICAL', firewall: 'AUTO-MITIGATE' },
];

function latLonToVec3(lat: number, lon: number, radius: number): THREE.Vector3 {
  const phi = (90 - lat) * (Math.PI / 180);
  const theta = (lon + 180) * (Math.PI / 180);
  return new THREE.Vector3(
    -radius * Math.sin(phi) * Math.cos(theta),
    radius * Math.cos(phi),
    radius * Math.sin(phi) * Math.sin(theta)
  );
}

interface GlobeLayersV5Props {
  accent: string;
  shieldOn: boolean;
  cablesOn: boolean;
  dayNightOn: boolean;
  selectedNode: CityNodeV5 | null;
  onSelectNode: (node: CityNodeV5) => void;
}

export const GlobeLayersV5: React.FC<GlobeLayersV5Props> = ({
  accent,
  shieldOn,
  cablesOn,
  dayNightOn,
  selectedNode,
  onSelectNode,
}) => {
  const earthGroup = useRef<THREE.Group>(null);
  const satPivot = useRef<THREE.Group>(null);
  const shieldMesh = useRef<THREE.Mesh>(null);

  const cityVectors = useMemo(
    () => CITY_NODES_V5.map((n) => ({ node: n, pos: latLonToVec3(n.lat, n.lon, 1.68) })),
    []
  );

  const cableArcs = useMemo(() => {
    const pairs: Array<[CityNodeV5, CityNodeV5]> = [
      [CITY_NODES_V5[0], CITY_NODES_V5[1]],
      [CITY_NODES_V5[1], CITY_NODES_V5[2]],
      [CITY_NODES_V5[1], CITY_NODES_V5[3]],
    ];
    return pairs.map(([a, b]) => {
      const start = latLonToVec3(a.lat, a.lon, 1.67);
      const end = latLonToVec3(b.lat, b.lon, 1.67);
      const mid = start.clone().add(end).multiplyScalar(0.5).normalize().multiplyScalar(2.05);
      return new THREE.QuadraticBezierCurve3(start, mid, end).getPoints(24);
    });
  }, []);

  useFrame((_, delta) => {
    const energy = ambientSynth.getEnergy();
    if (earthGroup.current) {
      earthGroup.current.rotation.y += delta * (0.07 + energy * 0.14);
    }
    if (satPivot.current) {
      satPivot.current.rotation.y += delta * 0.42;
      satPivot.current.rotation.z = Math.sin(performance.now() * 0.0004) * 0.35;
    }
    if (shieldMesh.current) {
      const s = 1.98 + energy * 0.06;
      shieldMesh.current.scale.set(s, s, s);
    }
  });

  const solarUtcHour = new Date().getUTCHours();
  const terminatorAngle = (solarUtcHour / 24) * Math.PI * 2;

  return (
    <>
      <ambientLight intensity={0.7} />
      <directionalLight position={[Math.cos(terminatorAngle) * 6, 3, Math.sin(terminatorAngle) * 6]} intensity={1.8} />

      <group ref={earthGroup}>
        <mesh>
          <sphereGeometry args={[1.65, 36, 28]} />
          <meshStandardMaterial color="#0b1d2e" wireframe transparent opacity={0.34} emissive={accent} emissiveIntensity={0.25} />
        </mesh>

        {dayNightOn && (
          <mesh rotation={[0, terminatorAngle, 0]}>
            <sphereGeometry args={[1.66, 24, 24, 0, Math.PI]} />
            <meshBasicMaterial color="#02050b" transparent opacity={0.42} side={THREE.DoubleSide} />
          </mesh>
        )}

        {cablesOn &&
          cableArcs.map((pts, idx) => (
            <Line key={idx} points={pts} color="#38bdf8" lineWidth={1.4} transparent opacity={0.85} />
          ))}

        {cityVectors.map(({ node, pos }) => {
          const active = selectedNode?.id === node.id;
          return (
            <group key={node.id} position={pos}>
              <mesh onClick={() => onSelectNode(node)}>
                <sphereGeometry args={[active ? 0.08 : 0.055, 12, 12]} />
                <meshBasicMaterial color={node.threat === 'CRITICAL' ? '#fb7185' : accent} />
              </mesh>
              <Html distanceFactor={7} center>
                <button
                  onClick={() => onSelectNode(node)}
                  className="px-1.5 py-0.5 rounded bg-black/80 border border-white/20 text-[9px] text-white whitespace-nowrap"
                >
                  {node.name}
                </button>
              </Html>
            </group>
          );
        })}

        {shieldOn && (
          <mesh ref={shieldMesh}>
            <icosahedronGeometry args={[1.98, 2]} />
            <meshBasicMaterial color={accent} wireframe transparent opacity={0.28} />
          </mesh>
        )}
      </group>

      <group ref={satPivot}>
        <mesh position={[2.45, 0.55, 0]}>
          <boxGeometry args={[0.16, 0.09, 0.12]} />
          <meshBasicMaterial color="#f8fafc" />
        </mesh>
        <mesh position={[2.05, 0.2, 0]} rotation={[0, 0, 0.55]}>
          <coneGeometry args={[0.42, 0.9, 16, 1, true]} />
          <meshBasicMaterial color={accent} transparent opacity={0.14} side={THREE.DoubleSide} />
        </mesh>
      </group>
    </>
  );
};
