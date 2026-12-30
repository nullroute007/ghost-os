import React, { useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const TopologyScene: React.FC = () => {
  const grp = useRef<THREE.Group>(null);
  const nodes: [number, number, number][] = [
    [0, 0, 0],
    [-1.4, 0.7, 0.4],
    [1.4, 0.6, -0.3],
    [-0.9, -1.0, -0.5],
    [1.1, -0.9, 0.5],
  ];
  useFrame(() => {
    if (grp.current) grp.current.rotation.y += 0.008;
  });
  return (
    <group ref={grp}>
      {nodes.map((pos, i) => (
        <mesh key={i} position={pos}>
          <octahedronGeometry args={[i === 0 ? 0.28 : 0.17, 0]} />
          <meshBasicMaterial color={i === 0 ? '#00ff9d' : '#00d2ff'} wireframe />
        </mesh>
      ))}
      {nodes.slice(1).map((pos, i) => (
        <Line key={i} points={[nodes[0], pos]} color="#00ff9d" lineWidth={1.4} transparent opacity={0.7} />
      ))}
    </group>
  );
};

export const NetworkTopology3D: React.FC = () => (
  <div className="w-full h-full bg-black/50">
    <Canvas camera={{ position: [0, 0, 4.2], fov: 45 }}>
      <TopologyScene />
    </Canvas>
  </div>
);
