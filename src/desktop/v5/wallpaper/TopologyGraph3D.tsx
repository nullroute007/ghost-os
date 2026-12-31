import React, { useMemo, useRef } from 'react';
import { useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

interface TopologyGraph3DProps {
  accent: string;
}

export const TopologyGraph3D: React.FC<TopologyGraph3DProps> = ({ accent }) => {
  const root = useRef<THREE.Group>(null);
  const nodes = useMemo(
    () => [
      new THREE.Vector3(0, 0, 0),
      new THREE.Vector3(-1.5, 0.9, 0.5),
      new THREE.Vector3(1.5, 0.8, -0.4),
      new THREE.Vector3(-1.2, -1.0, -0.6),
      new THREE.Vector3(1.4, -0.9, 0.7),
      new THREE.Vector3(0, 1.5, -0.5),
    ],
    []
  );

  useFrame((_, d) => {
    if (root.current) root.current.rotation.y += d * 0.14;
  });

  return (
    <group ref={root}>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <octahedronGeometry args={[i === 0 ? 0.26 : 0.16, 0]} />
          <meshBasicMaterial color={i === 0 ? '#34d399' : accent} wireframe />
        </mesh>
      ))}
      {nodes.slice(1).map((pos, i) => (
        <Line key={i} points={[nodes[0], pos]} color={accent} lineWidth={1.3} transparent opacity={0.65} />
      ))}
    </group>
  );
};
