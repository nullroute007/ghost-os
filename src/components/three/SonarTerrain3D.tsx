import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const TerrainMesh: React.FC = () => {
  const mesh = useRef<THREE.Mesh>(null);
  useFrame(({ clock }) => {
    if (!mesh.current) return;
    mesh.current.position.z = (clock.getElapsedTime() * 0.6) % 0.5;
  });
  return (
    <mesh ref={mesh} rotation={[-Math.PI / 2.4, 0, 0]}>
      <planeGeometry args={[5.5, 5.5, 22, 22]} />
      <meshBasicMaterial color="#00ff9d" wireframe transparent opacity={0.45} />
    </mesh>
  );
};

export const SonarTerrain3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 2.2, 3.8], fov: 48 }}>
      <TerrainMesh />
    </Canvas>
  </div>
);
