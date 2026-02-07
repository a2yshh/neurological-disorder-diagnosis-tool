import { useRef, useMemo, useState, useEffect } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { OrbitControls, Sphere, Html } from '@react-three/drei';
import * as THREE from 'three';
import type { SpikeEvent, BrainRegion } from '@/types/eeg';

interface BrainVisualizationProps {
  spikes: SpikeEvent[];
  isAnimating: boolean;
}

const REGION_POSITIONS: Record<BrainRegion, [number, number, number]> = {
  frontal_left: [-0.6, 0.8, 0.5],
  frontal_right: [0.6, 0.8, 0.5],
  temporal_left: [-1.1, 0.1, 0],
  temporal_right: [1.1, 0.1, 0],
  parietal_left: [-0.5, 0.7, -0.4],
  parietal_right: [0.5, 0.7, -0.4],
  occipital_left: [-0.4, 0.3, -0.9],
  occipital_right: [0.4, 0.3, -0.9],
  central: [0, 0.9, 0]
};

function NeuronSpike({ position, intensity, type, delay }: { 
  position: [number, number, number]; 
  intensity: number;
  type: 'normal' | 'abnormal' | 'seizure';
  delay: number;
}) {
  const meshRef = useRef<THREE.Mesh>(null);
  const [scale, setScale] = useState(0);
  const [opacity, setOpacity] = useState(0);
  
  const color = useMemo(() => {
    switch (type) {
      case 'seizure': return '#ff4444';
      case 'abnormal': return '#ffaa00';
      default: return '#00ffff';
    }
  }, [type]);

  useFrame((state) => {
    const time = state.clock.getElapsedTime();
    const cycleTime = ((time - delay) % 3);
    
    if (cycleTime > 0 && cycleTime < 0.5) {
      const progress = cycleTime / 0.5;
      setScale(Math.sin(progress * Math.PI) * (intensity / 50));
      setOpacity(Math.sin(progress * Math.PI) * 0.8);
    } else {
      setScale(0);
      setOpacity(0);
    }
  });

  return (
    <group position={position}>
      <Sphere ref={meshRef} args={[0.08 + scale * 0.15, 16, 16]}>
        <meshBasicMaterial 
          color={color} 
          transparent 
          opacity={opacity}
        />
      </Sphere>
      {scale > 0.3 && (
        <Sphere args={[0.15 + scale * 0.3, 8, 8]}>
          <meshBasicMaterial 
            color={color} 
            transparent 
            opacity={opacity * 0.3}
            wireframe
          />
        </Sphere>
      )}
    </group>
  );
}

function Brain({ spikes, isAnimating }: { spikes: SpikeEvent[]; isAnimating: boolean }) {
  const brainRef = useRef<THREE.Group>(null);
  const [activeSpikes, setActiveSpikes] = useState<SpikeEvent[]>([]);

  useEffect(() => {
    if (isAnimating && spikes.length > 0) {
      setActiveSpikes(spikes);
    }
  }, [spikes, isAnimating]);

  useFrame((state) => {
    if (brainRef.current) {
      brainRef.current.rotation.y = Math.sin(state.clock.getElapsedTime() * 0.2) * 0.1;
    }
  });

  // Create brain geometry using multiple spheres
  const brainPoints = useMemo(() => {
    const points: [number, number, number][] = [];
    const phi = Math.PI * (3 - Math.sqrt(5));
    
    for (let i = 0; i < 200; i++) {
      const y = 1 - (i / 199) * 2;
      const radius = Math.sqrt(1 - y * y);
      const theta = phi * i;
      
      // Brain-like shape modulation
      const r = 1 + 0.1 * Math.sin(y * 4) + 0.05 * Math.sin(theta * 3);
      
      points.push([
        Math.cos(theta) * radius * r,
        y * 0.8 + 0.2,
        Math.sin(theta) * radius * r
      ]);
    }
    
    return points;
  }, []);

  return (
    <group ref={brainRef}>
      {/* Brain surface */}
      {brainPoints.map((point, i) => (
        <Sphere key={i} args={[0.06, 8, 8]} position={point}>
          <meshStandardMaterial 
            color="#334155"
            roughness={0.8}
            metalness={0.2}
            transparent
            opacity={0.6}
          />
        </Sphere>
      ))}
      
      {/* Brain center glow */}
      <Sphere args={[0.8, 32, 32]}>
        <meshBasicMaterial 
          color="#1e293b"
          transparent
          opacity={0.3}
        />
      </Sphere>
      
      {/* Neural connections */}
      {Object.values(REGION_POSITIONS).map((pos, i) => (
        <group key={i}>
          <Sphere args={[0.05, 16, 16]} position={pos}>
            <meshBasicMaterial color="#0ea5e9" transparent opacity={0.6} />
          </Sphere>
        </group>
      ))}
      
      {/* Spike visualizations */}
      {isAnimating && activeSpikes.map((spike, i) => (
        <NeuronSpike
          key={i}
          position={REGION_POSITIONS[spike.region]}
          intensity={spike.amplitude}
          type={spike.type}
          delay={i * 0.15}
        />
      ))}
      
      {/* Ambient particles */}
      {Array.from({ length: 50 }).map((_, i) => (
        <FloatingParticle key={i} index={i} />
      ))}
    </group>
  );
}

function FloatingParticle({ index }: { index: number }) {
  const meshRef = useRef<THREE.Mesh>(null);
  const startPos = useMemo(() => [
    (Math.random() - 0.5) * 3,
    (Math.random() - 0.5) * 2 + 0.5,
    (Math.random() - 0.5) * 3
  ] as [number, number, number], []);
  
  useFrame((state) => {
    if (meshRef.current) {
      const time = state.clock.getElapsedTime();
      meshRef.current.position.y = startPos[1] + Math.sin(time + index) * 0.2;
      meshRef.current.position.x = startPos[0] + Math.cos(time * 0.5 + index) * 0.1;
    }
  });

  return (
    <Sphere ref={meshRef} args={[0.015, 8, 8]} position={startPos}>
      <meshBasicMaterial color="#0ea5e9" transparent opacity={0.4} />
    </Sphere>
  );
}

export default function BrainVisualization({ spikes, isAnimating }: BrainVisualizationProps) {
  return (
    <div className="w-full h-full min-h-[400px] rounded-lg overflow-hidden bg-gradient-to-b from-card to-background">
      <Canvas
        camera={{ position: [0, 0, 4], fov: 50 }}
        gl={{ antialias: true, alpha: true }}
      >
        <ambientLight intensity={0.5} />
        <pointLight position={[10, 10, 10]} intensity={1} />
        <pointLight position={[-10, -10, -10]} intensity={0.5} color="#0ea5e9" />
        
        <Brain spikes={spikes} isAnimating={isAnimating} />
        
        <OrbitControls 
          enableZoom={true}
          enablePan={false}
          minDistance={2.5}
          maxDistance={6}
          autoRotate={!isAnimating}
          autoRotateSpeed={0.5}
        />
      </Canvas>
    </div>
  );
}