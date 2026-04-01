'use client';

import { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Environment, Float, OrbitControls } from '@react-three/drei';
import * as THREE from 'three';

function FloatingGeometry() {
  const meshRef = useRef<THREE.Group>(null);

  // Subtle rotation
  useFrame((state) => {
    if (meshRef.current) {
      meshRef.current.rotation.y = state.clock.elapsedTime * 0.1;
      meshRef.current.rotation.x = Math.sin(state.clock.elapsedTime * 0.2) * 0.1;
    }
  });

  return (
    <group ref={meshRef}>
      <Float speed={2} rotationIntensity={0.5} floatIntensity={1.5}>
        <mesh position={[0, 0, 0]}>
          <icosahedronGeometry args={[1.5, 0]} />
          <meshPhysicalMaterial 
            color="#6366f1"
            roughness={0.2}
            metalness={0.8}
            transparent={true}
            opacity={0.8}
            wireframe={true}
          />
        </mesh>
      </Float>

      <Float speed={1.5} rotationIntensity={1} floatIntensity={2} position={[2.5, 1, -1]}>
        <mesh>
          <octahedronGeometry args={[0.8, 0]} />
          <meshPhysicalMaterial 
            color="#06b6d4" 
            roughness={0.1}
            metalness={0.9}
            clearcoat={1}
            wireframe={true}
            transparent={true}
            opacity={0.6}
          />
        </mesh>
      </Float>
      
      <Float speed={2.5} rotationIntensity={1.5} floatIntensity={1} position={[-2, -1, 1]}>
        <mesh>
          <torusGeometry args={[0.6, 0.2, 16, 32]} />
          <meshPhysicalMaterial 
            color="#8b5cf6" 
            roughness={0.4}
            metalness={0.6}
            transparent={true}
            opacity={0.7}
          />
        </mesh>
      </Float>
    </group>
  );
}

function Particles() {
  const count = 100;
  const positions = useMemo(() => {
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 10;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 10;
    }
    return pos;
  }, []);

  const pointsRef = useRef<THREE.Points>(null);

  useFrame((state) => {
    if (pointsRef.current) {
      pointsRef.current.rotation.y = state.clock.elapsedTime * 0.05;
    }
  });

  return (
    <points ref={pointsRef}>
      <bufferGeometry>
        {/* @ts-ignore - R3F type mismatch with Three.js BufferAttribute */}
        <bufferAttribute
          attach="attributes-position"
          count={positions.length / 3}
          array={positions}
          itemSize={3}
        />
      </bufferGeometry>
      <pointsMaterial size={0.05} color="#e2e8f0" transparent opacity={0.4} sizeAttenuation />
    </points>
  );
}

export function HeroScene() {
  return (
    <div className="absolute inset-0 w-full h-full pointer-events-none opacity-60">
      <Canvas camera={{ position: [0, 0, 6], fov: 45 }} gl={{ antialias: true, alpha: true }}>
        <ambientLight intensity={0.5} />
        <directionalLight position={[10, 10, 5]} intensity={1} color="#6366f1" />
        <directionalLight position={[-10, -10, -5]} intensity={0.5} color="#06b6d4" />
        
        <FloatingGeometry />
        <Particles />
        
        <Environment preset="city" />
        {/* Optional: Add minimal controls if you want it interactive, but pointer-events-none disables it anyway */}
      </Canvas>
    </div>
  );
}
