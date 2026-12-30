import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGhostStore } from '../../store/useGhostStore';

const ShieldDome: React.FC = () => {
  const meshRef = useRef<THREE.Mesh>(null);
  const traceLevel = useGhostStore((s) => s.traceLevel);
  const breached = traceLevel >= 90;

  useFrame(() => {
    if (!meshRef.current) return;
    meshRef.current.rotation.y += breached ? 0.06 : 0.008;
    meshRef.current.rotation.x += 0.004;
  });

  return (
    <mesh ref={meshRef}>
      <dodecahedronGeometry args={[1.45, 1]} />
      <meshBasicMaterial
        color={breached ? '#ff2a4b' : '#00d2ff'}
        wireframe
        transparent
        opacity={breached ? 0.9 : 0.55}
      />
    </mesh>
  );
};

export const FirewallShield: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 3.8], fov: 45 }}>
      <ShieldDome />
    </Canvas>
  </div>
);
