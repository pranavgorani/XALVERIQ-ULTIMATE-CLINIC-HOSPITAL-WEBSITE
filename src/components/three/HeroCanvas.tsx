"use client";

import React, { Component, useEffect, useMemo, useRef, useState } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { Float } from "@react-three/drei";
import * as THREE from "three";

// ErrorBoundary to guarantee zero crashes if WebGL context is lost or unsupported
class CanvasErrorBoundary extends Component<
  { children: React.ReactNode; fallback: React.ReactNode },
  { hasError: boolean }
> {
  state = { hasError: false };
  static getDerivedStateFromError() {
    return { hasError: true };
  }
  render() {
    if (this.state.hasError) return this.props.fallback;
    return this.props.children;
  }
}

/**
 * Sculptural Glowing Human Heart built with smooth parametric 3D ExtrudeGeometry
 * + subtle arterial rings + realistic rhythmic heartbeat scale pulse.
 */
function SculpturalHeart({
  mouse,
  scrollRef,
}: {
  mouse: React.MutableRefObject<{ x: number; y: number }>;
  scrollRef: React.MutableRefObject<number>;
}) {
  const groupRef = useRef<THREE.Group>(null);
  const pulseRef = useRef<THREE.Mesh>(null);

  const heartGeometry = useMemo(() => {
    const shape = new THREE.Shape();
    const x = 0;
    const y = 0;
    shape.moveTo(x, y + 0.35);
    shape.bezierCurveTo(x, y + 0.65, x - 0.55, y + 0.9, x - 0.9, y + 0.45);
    shape.bezierCurveTo(x - 1.25, y, x - 0.85, y - 0.65, x, y - 1.25);
    shape.bezierCurveTo(x + 0.85, y - 0.65, x + 1.25, y, x + 0.9, y + 0.45);
    shape.bezierCurveTo(x + 0.55, y + 0.9, x, y + 0.65, x, y + 0.35);

    const geom = new THREE.ExtrudeGeometry(shape, {
      depth: 0.42,
      bevelEnabled: true,
      bevelSegments: 8,
      steps: 2,
      bevelSize: 0.24,
      bevelThickness: 0.26,
    });
    geom.center();
    return geom;
  }, []);

  useFrame((state, delta) => {
    const t = state.clock.getElapsedTime();
    // Subtle organic double-beat (lub-dub)
    const beat = 1 + Math.pow(Math.max(0, Math.sin(t * 2.8)), 6) * 0.045;
    if (groupRef.current) {
      groupRef.current.rotation.y =
        THREE.MathUtils.lerp(groupRef.current.rotation.y, 0.25 + t * 0.32 + mouse.current.x * 0.45, delta * 3);
      groupRef.current.rotation.x =
        THREE.MathUtils.lerp(groupRef.current.rotation.x, -mouse.current.y * 0.2 + scrollRef.current * 0.35, delta * 3);
      groupRef.current.scale.setScalar(0.76 * beat);
      groupRef.current.position.y = Math.sin(t * 1.1) * 0.09 - scrollRef.current * 0.65;
    }
    if (pulseRef.current) {
      const mat = pulseRef.current.material as THREE.MeshBasicMaterial;
      mat.opacity = 0.12 + Math.pow(Math.max(0, Math.sin(t * 2.8)), 4) * 0.14;
      pulseRef.current.scale.setScalar(1.06 + Math.sin(t * 2.8) * 0.02);
    }
  });

  useEffect(() => () => heartGeometry.dispose(), [heartGeometry]);

  return (
    <group ref={groupRef} position={[0, 0.12, 0]}>
      {/* Main single-pass sleek medical-glass heart (fast 60/120 FPS, no transmission multi-pass) */}
      <mesh geometry={heartGeometry}>
        <meshPhysicalMaterial
          color="#13b8a6"
          emissive="#19c7e8"
          emissiveIntensity={0.42}
          metalness={0.32}
          roughness={0.14}
          transparent
          opacity={0.86}
          clearcoat={1}
          clearcoatRoughness={0.08}
        />
      </mesh>
      {/* Subtle holographic neural wireframe */}
      <mesh ref={pulseRef} geometry={heartGeometry}>
        <meshBasicMaterial
          color="#99e9f8"
          wireframe
          transparent
          opacity={0.14}
        />
      </mesh>
      {/* Holographic orbital rings around heart */}
      <mesh rotation={[Math.PI / 2.6, 0.4, 0]}>
        <torusGeometry args={[1.65, 0.016, 14, 80]} />
        <meshBasicMaterial color="#19c7e8" transparent opacity={0.5} />
      </mesh>
      <mesh rotation={[Math.PI / 1.9, -0.65, 0.2]}>
        <torusGeometry args={[1.92, 0.011, 14, 80]} />
        <meshBasicMaterial color="#8067ff" transparent opacity={0.38} />
      </mesh>
    </group>
  );
}

/**
 * Rotating DNA Double Helix with glowing base-pair rungs.
 */
function DnaHelix({ position }: { position: [number, number, number] }) {
  const ref = useRef<THREE.Group>(null);
  const rungs = useMemo(() => {
    const arr = [];
    const count = 18;
    for (let i = 0; i < count; i++) {
      const y = (i - count / 2) * 0.28;
      const angle = i * 0.55;
      const r = 0.55;
      arr.push({
        y,
        x1: Math.cos(angle) * r,
        z1: Math.sin(angle) * r,
        x2: -Math.cos(angle) * r,
        z2: -Math.sin(angle) * r,
        angle,
      });
    }
    return arr;
  }, []);

  useFrame((_, delta) => {
    if (ref.current) ref.current.rotation.y += delta * 0.38;
  });

  return (
    <group ref={ref} position={position} rotation={[0.15, 0, -0.25]}>
      {rungs.map((r, i) => (
        <group key={i} position={[0, r.y, 0]}>
          <mesh position={[r.x1, 0, r.z1]}>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial
              color="#19c7e8"
              emissive="#19c7e8"
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh position={[r.x2, 0, r.z2]}>
            <sphereGeometry args={[0.068, 12, 12]} />
            <meshStandardMaterial
              color="#13b8a6"
              emissive="#13b8a6"
              emissiveIntensity={0.8}
            />
          </mesh>
          <mesh rotation={[0, -r.angle, Math.PI / 2]}>
            <cylinderGeometry args={[0.016, 0.016, 1.1, 8]} />
            <meshBasicMaterial color="#67e8f9" transparent opacity={0.35} />
          </mesh>
        </group>
      ))}
    </group>
  );
}

/**
 * Hardware-adaptive particle constellation + connected data nodes.
 */
function MedicalParticles({ count }: { count: number }) {
  const ref = useRef<THREE.Points>(null);

  const positions = useMemo(() => {
    const arr = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      // Deterministic pseudo-random distribution
      const seed = (i + 1) * 16807 % 2147483647;
      const r1 = (seed % 1000) / 1000;
      const r2 = ((seed * 7) % 1000) / 1000;
      const r3 = ((seed * 13) % 1000) / 1000;
      arr[i * 3] = (r1 - 0.5) * 10;
      arr[i * 3 + 1] = (r2 - 0.5) * 6.5;
      arr[i * 3 + 2] = (r3 - 0.5) * 5 - 1;
    }
    return arr;
  }, [count]);

  useFrame((state) => {
    if (ref.current) {
      ref.current.rotation.y = state.clock.getElapsedTime() * 0.03;
    }
  });

  return (
    <points ref={ref}>
      <bufferGeometry>
        <bufferAttribute
          attach="attributes-position"
          args={[positions, 3]}
        />
      </bufferGeometry>
      <pointsMaterial
        color="#67e8f9"
        size={0.045}
        transparent
        opacity={0.75}
        sizeAttenuation
      />
    </points>
  );
}

/**
 * Floating medical plus symbol node.
 */
function MedicalCrossNode({ position, color }: { position: [number, number, number]; color: string }) {
  return (
    <Float speed={1.8} rotationIntensity={0.4} floatIntensity={0.4}>
      <group position={position} scale={0.28}>
        <mesh>
          <boxGeometry args={[1, 0.3, 0.25]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
        </mesh>
        <mesh>
          <boxGeometry args={[0.3, 1, 0.25]} />
          <meshStandardMaterial color={color} emissive={color} emissiveIntensity={0.55} />
        </mesh>
      </group>
    </Float>
  );
}

export function HeroCanvas({ reduceMotion }: { reduceMotion: boolean }) {
  const containerRef = useRef<HTMLDivElement>(null);
  const mouse = useRef({ x: 0, y: 0 });
  const scrollRef = useRef(0);
  const [webglReady, setWebglReady] = useState(true);
  const [inView, setInView] = useState(true);
  const [tabVisible, setTabVisible] = useState(true);
  const [isMobile, setIsMobile] = useState(false);

  useEffect(() => {
    setIsMobile(window.innerWidth < 768);
    // Test WebGL support gracefully
    try {
      const c = document.createElement("canvas");
      const gl = c.getContext("webgl2") || c.getContext("webgl");
      if (!gl) setWebglReady(false);
    } catch {
      setWebglReady(false);
    }

    const onMouseMove = (e: MouseEvent) => {
      mouse.current.x = (e.clientX / window.innerWidth - 0.5) * 2;
      mouse.current.y = (e.clientY / window.innerHeight - 0.5) * 2;
    };
    const onScroll = () => {
      scrollRef.current = Math.min(1, window.scrollY / Math.max(1, window.innerHeight));
    };
    const onVis = () => setTabVisible(!document.hidden);

    window.addEventListener("mousemove", onMouseMove, { passive: true });
    window.addEventListener("scroll", onScroll, { passive: true });
    document.addEventListener("visibilitychange", onVis);

    let observer: IntersectionObserver | undefined;
    if (containerRef.current) {
      observer = new IntersectionObserver(
        ([entry]) => setInView(entry.isIntersecting),
        { threshold: 0.05 }
      );
      observer.observe(containerRef.current);
    }

    return () => {
      window.removeEventListener("mousemove", onMouseMove);
      window.removeEventListener("scroll", onScroll);
      document.removeEventListener("visibilitychange", onVis);
      observer?.disconnect();
    };
  }, []);

  const fallback = (
    <div
      className="absolute inset-0 bg-cover bg-center opacity-70"
      style={{ backgroundImage: "url('/images/hero-fallback.jpg')" }}
      aria-hidden="true"
    />
  );

  if (!webglReady || reduceMotion) {
    return (
      <div ref={containerRef} className="absolute inset-0 overflow-hidden pointer-events-none">
        {fallback}
      </div>
    );
  }

  return (
    <div ref={containerRef} className="absolute inset-0 overflow-hidden">
      {/* Subtle backing artwork visible immediately while WebGL initializes */}
      <div
        className="absolute inset-0 bg-cover bg-center opacity-30 pointer-events-none"
        style={{ backgroundImage: "url('/images/hero-fallback.jpg')" }}
        aria-hidden="true"
      />
      <CanvasErrorBoundary fallback={fallback}>
        {inView && tabVisible && (
          <Canvas
            dpr={isMobile ? [1, 1.25] : [1, 1.8]}
            camera={{ position: [0, 0.1, isMobile ? 6.6 : 5.4], fov: 44 }}
            gl={{ antialias: true, alpha: true, powerPreference: "high-performance" }}
            frameloop="always"
            aria-label="Interactive 3D medical heart and DNA visualization"
          >
            <ambientLight intensity={0.65} />
            <directionalLight position={[4, 5, 4]} intensity={1.8} color="#d6f7ff" />
            <pointLight position={[-4, -2, 3]} intensity={1.5} color="#19c7e8" />
            <pointLight position={[3, 2, -2]} intensity={1.1} color="#8067ff" />

            <group position={[isMobile ? 0.65 : 1.35, isMobile ? 0.5 : 0.05, isMobile ? -1.4 : 0]} scale={isMobile ? 0.62 : 0.96}>
              <SculpturalHeart mouse={mouse} scrollRef={scrollRef} />
              {!isMobile && <DnaHelix position={[1.95, -0.05, -0.8]} />}
              <MedicalCrossNode position={[-1.55, 1.1, -0.5]} color="#19c7e8" />
              <MedicalCrossNode position={[1.15, -1.25, 0.35]} color="#13b8a6" />
              <MedicalCrossNode position={[-1.05, -1.1, 0.4]} color="#387bff" />
            </group>

            <MedicalParticles count={isMobile ? 80 : 190} />
          </Canvas>
        )}
      </CanvasErrorBoundary>
    </div>
  );
}
