import React, { useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { Line, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';
import gsap from 'gsap';
import { GLOBE_NODES, type GlobeNode } from '../../data/v6Data';
import { useGhostStore, type VisionMode } from '../../store/useGhostStore';
import { v6Synth } from '../../audio/v6Synth';

const COLORS: Record<VisionMode, string> = {
  cyan: '#00f0ff',
  red: '#ff2a4b',
  amber: '#ffb300',
  monochrome: '#f8fafc',
};

function toVec3(lat: number, lng: number, r = 1.66) {
  const phi = ((90 - lat) * Math.PI) / 180;
  const th = ((lng + 180) * Math.PI) / 180;
  return new THREE.Vector3(-r * Math.sin(phi) * Math.cos(th), r * Math.cos(phi), r * Math.sin(phi) * Math.sin(th));
}

const Rig: React.FC<{ onPick: (n: GlobeNode) => void }> = ({ onPick }) => {
  const { camera } = useThree();
  const grp = useRef<THREE.Group>(null);
  const sat = useRef<THREE.Group>(null);
  const { visionMode, shieldActive, ddosPulse, addAuditEvent } = useGhostStore();
  const accent = COLORS[visionMode];

  const arcs = useMemo(() => {
    const pairs: [number, number][] = [[0, 1], [1, 3], [3, 4], [4, 2], [2, 0]];
    return pairs.map(([a, b]) => {
      const p1 = toVec3(GLOBE_NODES[a].lat, GLOBE_NODES[a].lng, 1.67);
      const p2 = toVec3(GLOBE_NODES[b].lat, GLOBE_NODES[b].lng, 1.67);
      return new THREE.CubicBezierCurve3(p1, p1.clone().multiplyScalar(1.36), p2.clone().multiplyScalar(1.36), p2).getPoints(32);
    });
  }, []);

  useFrame(({ clock }) => {
    const t = clock.getElapsedTime();
    if (grp.current) grp.current.rotation.y += 0.002;
    if (sat.current) {
      sat.current.position.set(Math.cos(t * 0.65) * 2.3, Math.sin(t * 0.4) * 0.8, Math.sin(t * 0.65) * 2.3);
      sat.current.lookAt(0, 0, 0);
    }
  });

  return (
    <>
      <ambientLight intensity={0.8} />
      <group ref={grp}>
        <mesh>
          <sphereGeometry args={[1.64, 36, 28]} />
          <meshStandardMaterial color="#051929" wireframe transparent opacity={0.45} />
        </mesh>
        {arcs.map((pts, i) => (
          <Line key={i} points={pts} color={i % 2 ? '#ff2a4b' : accent} lineWidth={2} />
        ))}
        {GLOBE_NODES.map((n) => (
          <mesh
            key={n.id}
            position={toVec3(n.lat, n.lng, 1.68)}
            onClick={(e) => {
              e.stopPropagation();
              onPick(n);
              v6Synth.tone(680, 0.12, 'sine');
              addAuditEvent(`GLOBE_LOCK ${n.city}`);
              const p = toVec3(n.lat, n.lng, 3.6);
              gsap.to(camera.position, { x: p.x, y: p.y, z: p.z, duration: 0.9 });
            }}
          >
            <sphereGeometry args={[0.07, 12, 12]} />
            <meshBasicMaterial color={n.threat === 'CRITICAL' ? '#ff2a4b' : '#00ff9d'} />
          </mesh>
        ))}
      </group>
      <group ref={sat}>
        <mesh><octahedronGeometry args={[0.1, 0]} /><meshBasicMaterial color="#fff" /></mesh>
        <mesh position={[0, 0, -0.6]} rotation={[Math.PI / 2, 0, 0]}>
          <coneGeometry args={[0.45, 1.2, 16, 1, true]} />
          <meshBasicMaterial color={accent} wireframe transparent opacity={0.35} side={THREE.DoubleSide} />
        </mesh>
      </group>
      {(shieldActive || ddosPulse) && (
        <mesh>
          <icosahedronGeometry args={[2.06, 2]} />
          <meshBasicMaterial color={ddosPulse ? '#ff2a4b' : accent} wireframe transparent opacity={ddosPulse ? 0.55 : 0.24} />
        </mesh>
      )}
      <OrbitControls enablePan={false} />
    </>
  );
};

export const V6WarGlobe: React.FC = () => {
  const [node, setNode] = useState(GLOBE_NODES[0]);
  return (
    <div className="relative w-full h-full bg-[#02060c]">
      <Canvas camera={{ position: [0, 1.1, 4.6], fov: 44 }}>
        <Rig onPick={setNode} />
      </Canvas>
      <div className="absolute top-2 left-2.5 ghost-panel px-2.5 py-1 text-[10px] font-mono">
        {node.city.toUpperCase()} · {node.latencyMs}ms · {node.firewall}
      </div>
    </div>
  );
};
