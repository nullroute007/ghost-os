import React, { useEffect, useRef } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';
import { useDesktopStore } from '../store/useDesktopStore';

const GlobeBg: React.FC<{ color: string }> = ({ color }) => {
  const grp = useRef<THREE.Group>(null);
  useFrame((_, d) => { if (grp.current) grp.current.rotation.y += d * 0.08; });
  const arc = [new THREE.Vector3(-1.5, 0.4, 0.8), new THREE.Vector3(0, 1.9, 0.6), new THREE.Vector3(1.5, -0.3, 0.8)];
  return (
    <group ref={grp}>
      <mesh><sphereGeometry args={[1.65, 32, 24]} /><meshBasicMaterial color={color} wireframe transparent opacity={0.22} /></mesh>
      <Line points={arc} color={color} lineWidth={1.6} />
    </group>
  );
};

const MatrixCanvas: React.FC<{ color: string }> = ({ color }) => {
  const ref = useRef<HTMLCanvasElement>(null);
  useEffect(() => {
    const c = ref.current; if (!c) return;
    const ctx = c.getContext('2d')!;
    c.width = window.innerWidth; c.height = window.innerHeight;
    const cols = Math.floor(c.width / 18);
    const drops = Array(cols).fill(1);
    const id = window.setInterval(() => {
      ctx.fillStyle = 'rgba(4,7,13,0.12)';
      ctx.fillRect(0, 0, c.width, c.height);
      ctx.fillStyle = color; ctx.font = '14px monospace';
      drops.forEach((y, i) => {
        ctx.fillText(String.fromCharCode(0x30A0 + Math.random() * 96), i * 18, y * 18);
        drops[i] = y * 18 > c.height && Math.random() > 0.975 ? 0 : y + 1;
      });
    }, 55);
    return () => clearInterval(id);
  }, [color]);
  return <canvas ref={ref} className="fixed inset-0 w-full h-full opacity-45" />;
};

export const DesktopWallpaper: React.FC = () => {
  const { wallpaper, customAccent } = useDesktopStore();
  if (wallpaper === 'matrix') return <MatrixCanvas color={customAccent} />;
  if (wallpaper === 'grid') {
    return <div className="fixed inset-0" style={{ backgroundImage: 'linear-gradient(to right, rgba(255,255,255,0.04) 1px, transparent 1px), linear-gradient(to bottom, rgba(255,255,255,0.04) 1px, transparent 1px)', backgroundSize: '42px 42px' }} />;
  }
  return (
    <div className="fixed inset-0 pointer-events-none">
      <Canvas camera={{ position: [0, 0.4, 4.4], fov: 45 }}>
        <GlobeBg color={customAccent} />
      </Canvas>
    </div>
  );
};
