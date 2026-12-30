import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const SphereMesh: React.FC = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const t = clock.getElapsedTime();
    const s = 1 + Math.abs(Math.sin(t * 3.2)) * 0.22;
    ref.current.scale.set(s, s, s);
    ref.current.rotation.y += 0.015;
    ref.current.rotation.x += 0.007;
  });
  return (
    <mesh ref={ref}>
      <icosahedronGeometry args={[1.35, 2]} />
      <meshBasicMaterial color="#00ff9d" wireframe transparent opacity={0.75} />
    </mesh>
  );
};

export const AudioSphere: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 3.6], fov: 45 }}>
      <SphereMesh />
    </Canvas>
  </div>
);
