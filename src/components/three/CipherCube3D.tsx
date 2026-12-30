import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const CipherScene: React.FC = () => {
  const outer = useRef<THREE.Mesh>(null);
  const inner = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (outer.current) outer.current.rotation.y += 0.015;
    if (inner.current) inner.current.rotation.x -= 0.03;
  });
  return (
    <>
      <mesh ref={outer}>
        <boxGeometry args={[1.6, 1.6, 1.6]} />
        <meshBasicMaterial color="#00d2ff" wireframe transparent opacity={0.45} />
      </mesh>
      <mesh ref={inner}>
        <octahedronGeometry args={[0.75, 0]} />
        <meshBasicMaterial color="#00ff9d" wireframe />
      </mesh>
    </>
  );
};

export const CipherCube3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 3.8], fov: 45 }}>
      <CipherScene />
    </Canvas>
  </div>
);
