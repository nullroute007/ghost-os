import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGhostStore } from '../../store/useGhostStore';

const HeapGrid: React.FC = () => {
  const grp = useRef<THREE.Group>(null);
  const traceLevel = useGhostStore((s) => s.traceLevel);
  const activeCount = Math.max(4, Math.min(27, Math.floor((traceLevel / 100) * 27) + 6));

  useFrame(() => {
    if (grp.current) grp.current.rotation.y += 0.009;
  });

  const cubes: [number, number, number][] = [];
  for (let x = -1; x <= 1; x++) {
    for (let y = -1; y <= 1; y++) {
      for (let z = -1; z <= 1; z++) {
        cubes.push([x * 0.65, y * 0.65, z * 0.65]);
      }
    }
  }

  return (
    <group ref={grp}>
      {cubes.slice(0, activeCount).map((pos, i) => (
        <mesh key={i} position={pos}>
          <boxGeometry args={[0.42, 0.42, 0.42]} />
          <meshBasicMaterial color={i > 20 ? '#ff2a4b' : '#00ff9d'} wireframe />
        </mesh>
      ))}
    </group>
  );
};

export const MemoryHeap3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [2.8, 2.2, 3.2], fov: 45 }}>
      <HeapGrid />
    </Canvas>
  </div>
);
