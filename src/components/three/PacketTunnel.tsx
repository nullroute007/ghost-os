import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TunnelMesh: React.FC = () => {
  const ref = useRef<THREE.Mesh>(null);
  useFrame(() => {
    if (!ref.current) return;
    ref.current.rotation.z += 0.025;
  });
  return (
    <mesh ref={ref} rotation={[Math.PI / 2, 0, 0]}>
      <cylinderGeometry args={[1.1, 1.1, 6, 18, 1, true]} />
      <meshBasicMaterial color="#00ff9d" wireframe transparent opacity={0.45} side={THREE.DoubleSide} />
    </mesh>
  );
};

export const PacketTunnel: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 2.2], fov: 65 }}>
      <TunnelMesh />
    </Canvas>
  </div>
);
