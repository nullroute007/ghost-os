import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGhostStore } from '../../store/useGhostStore';

const Blades: React.FC = () => {
  const groupRef = useRef<THREE.Group>(null);
  const traceLevel = useGhostStore((s) => s.traceLevel);
  const hot = traceLevel > 65;

  useFrame(({ clock }) => {
    if (!groupRef.current) return;
    groupRef.current.rotation.y = Math.sin(clock.getElapsedTime() * 0.5) * 0.35;
  });

  return (
    <group ref={groupRef}>
      {Array.from({ length: 7 }).map((_, i) => (
        <mesh key={i} position={[0, (i - 3) * 0.34, 0]}>
          <boxGeometry args={[2.2, 0.2, 1.1]} />
          <meshStandardMaterial
            color={hot ? '#ff2a4b' : '#00d2ff'}
            emissive={hot ? '#ff2a4b' : '#00ff9d'}
            emissiveIntensity={hot ? 1.4 : 0.45}
            wireframe={i % 2 === 1}
          />
        </mesh>
      ))}
    </group>
  );
};

export const ServerRack3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0.4, 4.4], fov: 45 }}>
      <ambientLight intensity={0.6} />
      <pointLight position={[3, 3, 4]} intensity={1.8} />
      <Blades />
    </Canvas>
  </div>
);
