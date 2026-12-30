import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

const Helix: React.FC = () => {
  const grp = useRef<THREE.Group>(null);
  useFrame(() => {
    if (grp.current) grp.current.rotation.y += 0.025;
  });
  return (
    <group ref={grp}>
      {Array.from({ length: 18 }).map((_, i) => {
        const angle = i * 0.45;
        const y = (i - 9) * 0.16;
        return (
          <React.Fragment key={i}>
            <mesh position={[Math.cos(angle) * 0.7, y, Math.sin(angle) * 0.7]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshBasicMaterial color="#00ff9d" />
            </mesh>
            <mesh position={[-Math.cos(angle) * 0.7, y, -Math.sin(angle) * 0.7]}>
              <sphereGeometry args={[0.07, 8, 8]} />
              <meshBasicMaterial color="#00d2ff" />
            </mesh>
          </React.Fragment>
        );
      })}
    </group>
  );
};

export const BiometricScanner3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 4.4], fov: 45 }}>
      <Helix />
    </Canvas>
  </div>
);
