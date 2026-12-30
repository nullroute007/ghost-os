import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const ConeScene: React.FC = () => {
  const cone = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!cone.current) return;
    const t = clock.getElapsedTime();
    cone.current.rotation.y += 0.03;
    const s = 0.55 + (Math.sin(t * 2) + 1) * 0.25;
    cone.current.scale.set(s, 1, s);
  });
  return (
    <mesh ref={cone} position={[0, 0.2, 0]}>
      <coneGeometry args={[1.3, 2.4, 24, 1, true]} />
      <meshBasicMaterial color="#00ff9d" wireframe transparent opacity={0.55} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const GpsCone3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 1.2, 3.8], fov: 45 }}>
      <ConeScene />
    </Canvas>
  </div>
);
