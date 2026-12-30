import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';
import { useGhostStore } from '../../store/useGhostStore';

const BlueprintMesh: React.FC = () => {
  const mesh = useRef<THREE.Mesh>(null);
  const activeId = useGhostStore((s) => s.activeTargetId);
  useFrame(() => {
    if (!mesh.current) return;
    mesh.current.rotation.y += 0.012;
    mesh.current.rotation.x += 0.004;
  });
  return (
    <mesh ref={mesh}>
      {activeId === 'sat9' ? <torusKnotGeometry args={[0.85, 0.24, 90, 12]} /> : <boxGeometry args={[1.5, 1.5, 1.5]} />}
      <meshBasicMaterial color="#00d2ff" wireframe transparent opacity={0.75} />
    </mesh>
  );
};

export const TargetBlueprint3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 3.6], fov: 45 }}>
      <BlueprintMesh />
    </Canvas>
  </div>
);
