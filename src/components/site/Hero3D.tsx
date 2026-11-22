import { Canvas, useFrame, useThree } from "@react-three/fiber";
import { Environment, Lightformer } from "@react-three/drei";
import { useEffect, useMemo, useRef } from "react";
import * as THREE from "three";
import { config } from "@/config";

// Feel constants
const PARALLAX = 0.35;
const SCROLL_SPREAD = 2.4;
const DRIFT = 0.18;

type Grain = { base: THREE.Vector3; rot: THREE.Euler; spin: THREE.Vector3; phase: number; speed: number; scale: number };

function makeGrains(count: number): Grain[] {
  // Seeded PRNG so the field looks the same on every load
  let s = 1337;
  const rnd = () => ((s = (s * 16807) % 2147483647) - 1) / 2147483646;
  return Array.from({ length: count }, () => {
    const r = 1.2 + rnd() * 4.5;
    const a = rnd() * Math.PI * 2;
    return {
      base: new THREE.Vector3(Math.cos(a) * r * 1.3, (rnd() - 0.5) * 6.5, -4 + rnd() * 4.5),
      rot: new THREE.Euler(rnd() * Math.PI, rnd() * Math.PI, rnd() * Math.PI),
      spin: new THREE.Vector3((rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8, (rnd() - 0.5) * 0.8),
      phase: rnd() * Math.PI * 2,
      speed: 0.4 + rnd() * 0.8,
      scale: 0.6 + rnd() * 0.5,
    };
  });
}

function Grains({ count, scrollRef, pointerRef }: { count: number; scrollRef: React.RefObject<number>; pointerRef: React.RefObject<{ x: number; y: number }> }) {
  const mesh = useRef<THREE.InstancedMesh>(null);
  const group = useRef<THREE.Group>(null);
  const grains = useMemo(() => makeGrains(count), [count]);
  const dummy = useMemo(() => new THREE.Object3D(), []);
  const t = useRef(0);
  const ready = useRef(false);
  const gl = useThree((s) => s.gl);

  useFrame((_, delta) => {
    const dt = Math.min(delta, 0.05);
    t.current += dt;
    const scroll = scrollRef.current ?? 0;
    const p = pointerRef.current ?? { x: 0, y: 0 };
    if (group.current) {
      group.current.rotation.y += (p.x * PARALLAX - group.current.rotation.y) * (1 - Math.exp(-3 * dt));
      group.current.rotation.x += (-p.y * PARALLAX * 0.6 - group.current.rotation.x) * (1 - Math.exp(-3 * dt));
      group.current.position.y = scroll * 1.5;
    }
    if (!mesh.current) return;
    grains.forEach((g, i) => {
      const spread = 1 + scroll * SCROLL_SPREAD;
      dummy.position.set(
        g.base.x * spread,
        g.base.y + Math.sin(t.current * g.speed + g.phase) * DRIFT * 2,
        g.base.z + Math.cos(t.current * g.speed * 0.7 + g.phase) * DRIFT,
      );
      dummy.rotation.set(
        g.rot.x + t.current * g.spin.x,
        g.rot.y + t.current * g.spin.y,
        g.rot.z + t.current * g.spin.z,
      );
      dummy.scale.set(g.scale, g.scale * 2.6, g.scale);
      dummy.updateMatrix();
      mesh.current!.setMatrixAt(i, dummy.matrix);
    });
    mesh.current.instanceMatrix.needsUpdate = true;
    if (!ready.current) {
      ready.current = true;
      gl.domElement.parentElement?.parentElement?.setAttribute("data-scene-ready", "true");
    }
  });

  return (
    <group ref={group}>
      <instancedMesh ref={mesh} args={[undefined, undefined, count]}>
        <sphereGeometry args={[0.055, 10, 8]} />
        <meshStandardMaterial color={config.hero3d.grainColor} roughness={0.4} metalness={0.25} emissive={config.hero3d.glowColor} emissiveIntensity={0.12} />
      </instancedMesh>
    </group>
  );
}

export default function Hero3D() {
  const scrollRef = useRef(0);
  const pointerRef = useRef({ x: 0, y: 0 });
  const count = useMemo(() => (window.innerWidth < 768 ? 90 : 180), []);

  useEffect(() => {
    const onScroll = () => {
      scrollRef.current = Math.min(window.scrollY / window.innerHeight, 1.2);
    };
    const onPointer = (e: PointerEvent) => {
      pointerRef.current = { x: (e.clientX / window.innerWidth) * 2 - 1, y: (e.clientY / window.innerHeight) * 2 - 1 };
    };
    window.addEventListener("scroll", onScroll, { passive: true });
    window.addEventListener("pointermove", onPointer, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener("scroll", onScroll);
      window.removeEventListener("pointermove", onPointer);
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.5]}
      camera={{ position: [0, 0, 6], fov: 50 }}
      gl={{ antialias: true, alpha: true, powerPreference: "low-power" }}
      style={{ pointerEvents: "none" }}
    >
      {/* Bright, warm daylight for the light theme; local Lightformers give the gold its reflections */}
      <ambientLight intensity={0.9} />
      <directionalLight position={[4, 5, 3]} intensity={1.8} color="#fff4dc" />
      <directionalLight position={[-4, -2, 2]} intensity={0.7} color={config.hero3d.glowColor} />
      <Environment resolution={64}>
        <Lightformer intensity={2} position={[0, 5, 0]} scale={[10, 10, 1]} />
        <Lightformer intensity={1.2} color={config.hero3d.glowColor} position={[-5, 1, -1]} rotation-y={Math.PI / 2} scale={[20, 1, 1]} />
        <Lightformer intensity={0.8} color="#fff8e8" position={[5, -1, 2]} rotation-y={-Math.PI / 2} scale={[10, 2, 1]} />
      </Environment>
      <Grains count={count} scrollRef={scrollRef} pointerRef={pointerRef} />
    </Canvas>
  );
}
