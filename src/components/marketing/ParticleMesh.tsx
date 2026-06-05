'use client';

import React, { useRef, useMemo } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import * as THREE from 'three';

/* ─── Particle System Component ─────────────────────── */
function ParticleField() {
  const meshRef = useRef<THREE.Points>(null);
  const lineRef = useRef<THREE.LineSegments>(null);
  const mouseRef = useRef({ x: 0, y: 0 });

  const PARTICLE_COUNT = 1200;
  const CONNECTION_DISTANCE = 2.5;

  const color1 = useMemo(() => new THREE.Color('#7C3AED'), []);
  const color2 = useMemo(() => new THREE.Color('#10B981'), []);
  const tempColor = useMemo(() => new THREE.Color(), []);

  // Generate initial particle positions
  const { positions, velocities } = useMemo(() => {
    const pos = new Float32Array(PARTICLE_COUNT * 3);
    const vel = new Float32Array(PARTICLE_COUNT * 3);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      // Sphere distribution
      const theta = Math.random() * Math.PI * 2;
      const phi = Math.acos(2 * Math.random() - 1);
      const r = 6 + Math.random() * 4;
      pos[i3] = r * Math.sin(phi) * Math.cos(theta);
      pos[i3 + 1] = r * Math.sin(phi) * Math.sin(theta);
      pos[i3 + 2] = r * Math.cos(phi);
      // Slow drift velocities
      vel[i3] = (Math.random() - 0.5) * 0.003;
      vel[i3 + 1] = (Math.random() - 0.5) * 0.003;
      vel[i3 + 2] = (Math.random() - 0.5) * 0.003;
    }
    return { positions: pos, velocities: vel };
  }, []);

  // Particle colors (violet to emerald gradient)
  const colors = useMemo(() => {
    const cols = new Float32Array(PARTICLE_COUNT * 3);
    const violet = new THREE.Color('#7C3AED');
    const emerald = new THREE.Color('#10B981');
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      const mix = Math.random();
      const c = new THREE.Color().lerpColors(violet, emerald, mix);
      cols[i3] = c.r;
      cols[i3 + 1] = c.g;
      cols[i3 + 2] = c.b;
    }
    return cols;
  }, []);

  // Sizes
  const sizes = useMemo(() => {
    const s = new Float32Array(PARTICLE_COUNT);
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      s[i] = 0.02 + Math.random() * 0.04;
    }
    return s;
  }, []);

  // Line geometry for connections
  const lineGeometry = useMemo(() => {
    const geo = new THREE.BufferGeometry();
    // Pre-allocate max possible connections
    const maxLines = 3000;
    const linePos = new Float32Array(maxLines * 6);
    const lineCol = new Float32Array(maxLines * 6);
    geo.setAttribute('position', new THREE.BufferAttribute(linePos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(lineCol, 3));
    geo.setDrawRange(0, 0);
    return geo;
  }, []);

  // Handle mouse move
  React.useEffect(() => {
    const handleMouseMove = (e: MouseEvent) => {
      mouseRef.current.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouseRef.current.y = -(e.clientY / window.innerHeight) * 2 + 1;
    };
    window.addEventListener('mousemove', handleMouseMove);
    return () => window.removeEventListener('mousemove', handleMouseMove);
  }, []);

  useFrame((state) => {
    if (!meshRef.current) return;

    const posArray = meshRef.current.geometry.attributes.position.array as Float32Array;
    const time = state.clock.elapsedTime;

    // Update particle positions with drift + mouse parallax
    for (let i = 0; i < PARTICLE_COUNT; i++) {
      const i3 = i * 3;
      posArray[i3] += velocities[i3] + mouseRef.current.x * 0.001;
      posArray[i3 + 1] += velocities[i3 + 1] + mouseRef.current.y * 0.001;
      posArray[i3 + 2] += velocities[i3 + 2] + Math.sin(time * 0.3 + i) * 0.0005;

      // Boundary wrap
      const dist = Math.sqrt(posArray[i3] ** 2 + posArray[i3 + 1] ** 2 + posArray[i3 + 2] ** 2);
      if (dist > 12) {
        const scale = 6 / dist;
        posArray[i3] *= scale;
        posArray[i3 + 1] *= scale;
        posArray[i3 + 2] *= scale;
      }
    }
    meshRef.current.geometry.attributes.position.needsUpdate = true;

    // Slow rotation
    meshRef.current.rotation.y = time * 0.03;
    meshRef.current.rotation.x = Math.sin(time * 0.05) * 0.1;

    // Update connections
    if (lineRef.current) {
      const linePos = lineRef.current.geometry.attributes.position.array as Float32Array;
      const lineCol = lineRef.current.geometry.attributes.color.array as Float32Array;
      let lineCount = 0;
      const maxLines = 3000;

      for (let i = 0; i < PARTICLE_COUNT && lineCount < maxLines; i++) {
        for (let j = i + 1; j < PARTICLE_COUNT && lineCount < maxLines; j++) {
          const i3 = i * 3;
          const j3 = j * 3;
          const dx = posArray[i3] - posArray[j3];
          const dy = posArray[i3 + 1] - posArray[j3 + 1];
          const dz = posArray[i3 + 2] - posArray[j3 + 2];
          const d = dx * dx + dy * dy + dz * dz;

          if (d < CONNECTION_DISTANCE * CONNECTION_DISTANCE) {
            const idx = lineCount * 6;
            linePos[idx] = posArray[i3];
            linePos[idx + 1] = posArray[i3 + 1];
            linePos[idx + 2] = posArray[i3 + 2];
            linePos[idx + 3] = posArray[j3];
            linePos[idx + 4] = posArray[j3 + 1];
            linePos[idx + 5] = posArray[j3 + 2];

            const alpha = 1 - Math.sqrt(d) / CONNECTION_DISTANCE;
            // Violet-to-emerald gradient line with fading alpha
            tempColor.copy(color1).lerp(color2, alpha);
            lineCol[idx] = tempColor.r * alpha;
            lineCol[idx + 1] = tempColor.g * alpha;
            lineCol[idx + 2] = tempColor.b * alpha;
            lineCol[idx + 3] = tempColor.r * alpha;
            lineCol[idx + 4] = tempColor.g * alpha;
            lineCol[idx + 5] = tempColor.b * alpha;
            lineCount++;
          }
        }
      }

      lineRef.current.geometry.attributes.position.needsUpdate = true;
      lineRef.current.geometry.attributes.color.needsUpdate = true;
      lineRef.current.geometry.setDrawRange(0, lineCount * 2);

      lineRef.current.rotation.y = time * 0.03;
      lineRef.current.rotation.x = Math.sin(time * 0.05) * 0.1;
    }
  });

  return (
    <>
      <points ref={meshRef}>
        <bufferGeometry>
          <bufferAttribute
            attach="attributes-position"
            args={[positions, 3]}
          />
          <bufferAttribute
            attach="attributes-color"
            args={[colors, 3]}
          />
        </bufferGeometry>
        <pointsMaterial
          size={0.04}
          vertexColors
          transparent
          opacity={0.85}
          sizeAttenuation
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </points>
      <lineSegments ref={lineRef} geometry={lineGeometry}>
        <lineBasicMaterial
          vertexColors
          transparent
          opacity={0.15}
          blending={THREE.AdditiveBlending}
          depthWrite={false}
        />
      </lineSegments>
    </>
  );
}

/* ─── Exported Canvas Wrapper ───────────────────────── */
export default function ParticleMesh() {
  return (
    <div
      style={{
        position: 'absolute',
        top: 0,
        left: 0,
        width: '100%',
        height: '100%',
        zIndex: 0,
        pointerEvents: 'none',
      }}
    >
      <Canvas
        camera={{ position: [0, 0, 10], fov: 60 }}
        dpr={[1, 1.5]}
        gl={{
          antialias: false,
          alpha: true,
          powerPreference: 'high-performance',
        }}
        style={{ background: 'transparent' }}
      >
        <ParticleField />
      </Canvas>
    </div>
  );
}
