import { useEffect, useState } from 'react';

export function useParallax(strength = 10) {
  const [offset, setOffset] = useState({ x: 0, y: 0 });
  useEffect(() => {
    const onMove = (e: MouseEvent) => {
      const nx = (e.clientX / window.innerWidth - 0.5) * -strength;
      const ny = (e.clientY / window.innerHeight - 0.5) * -strength;
      setOffset({ x: Number(nx.toFixed(2)), y: Number(ny.toFixed(2)) });
    };
    window.addEventListener('mousemove', onMove);
    return () => window.removeEventListener('mousemove', onMove);
  }, [strength]);
  return offset;
}
