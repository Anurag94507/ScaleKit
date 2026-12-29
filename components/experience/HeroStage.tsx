'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

function StudioEnvironment() {
  const gl = useThree((state) => state.gl);
  const scene = useThree((state) => state.scene);

  useEffect(() => {
    const pmrem = new THREE.PMREMGenerator(gl);
    const room = new RoomEnvironment();
    const texture = pmrem.fromScene(room, 0.04).texture;
    scene.environment = texture;
    return () => {
      scene.environment = null;
      texture.dispose();
      room.dispose();
      pmrem.dispose();
    };
  }, [gl, scene]);

  return null;
}

type Shard = { position: [number, number, number]; rotation: [number, number, number]; scale: number; tone: number };

function HeroSculpture({ active }: { active: boolean }) {
  const group = useRef<THREE.Group>(null);
  const sculpture = useRef<THREE.Group>(null);
  const knot = useRef<THREE.Mesh>(null);
  const ringA = useRef<THREE.Mesh>(null);
  const ringB = useRef<THREE.Mesh>(null);
  const shards = useRef<THREE.Group>(null);
  const dust = useRef<THREE.Points>(null);
  const { size, camera } = useThree();
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const scroll = useRef(0);

  const shardData = useMemo<Shard[]>(() => {
    const values: Shard[] = [];
    for (let i = 0; i < 18; i += 1) {
      const angle = (i / 18) * Math.PI * 2.4;
      const radius = 2.05 + (i % 5) * 0.26;
      values.push({
        position: [Math.cos(angle) * radius, Math.sin(angle * 1.6) * 1.9, Math.sin(angle) * radius],
        rotation: [angle * 0.7, angle, angle * 0.4],
        scale: 0.45 + (i % 4) * 0.18,
        tone: i % 3
      });
    }
    return values;
  }, []);

  const dustPositions = useMemo(() => {
    // Stable noise for consistent rendering across reloads.
    let seed = 52;
    const random = () => { seed = (Math.imul(seed, 1664525) + 1013904223) >>> 0; return seed / 4294967296; };
    const count = 420;
    const positions = new Float32Array(count * 3);
    for (let i = 0; i < count; i += 1) {
      const radius = 4 + random() * 7;
      const theta = random() * Math.PI * 2;
      const phi = Math.acos(2 * random() - 1);
      positions[i * 3] = Math.sin(phi) * Math.cos(theta) * radius;
      positions[i * 3 + 1] = Math.cos(phi) * radius * 0.65;
      positions[i * 3 + 2] = Math.sin(phi) * Math.sin(theta) * radius - 2;
    }
    return positions;
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.current.tx = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2));
      pointer.current.ty = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2));
    };
    const onScroll = () => {
      scroll.current = Math.min(1.2, window.scrollY / Math.max(1, window.innerHeight));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    return () => {
      window.removeEventListener('pointermove', onPointer);
      window.removeEventListener('scroll', onScroll);
    };
  }, []);

  useFrame((state, delta) => {
    if (!group.current || !sculpture.current || !knot.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = pointer.current;
    p.x += (p.tx - p.x) * Math.min(1, dt * 3.4);
    p.y += (p.ty - p.y) * Math.min(1, dt * 3.4);
    const s = Math.min(1, scroll.current);
    const mobile = size.width < 860;

    const targetX = mobile ? 1.15 : 2.7;
    const targetY = mobile ? 1.45 : 0.02;
    group.current.position.x += (targetX - group.current.position.x) * Math.min(1, dt * 3);
    group.current.position.y += (targetY - group.current.position.y + (mobile ? 0 : -s * 0.35)) * Math.min(1, dt * 3);
    group.current.rotation.y = p.x * 0.2 + s * 0.4;
    group.current.rotation.x = -p.y * 0.12;
    group.current.scale.setScalar(mobile ? 0.46 : 0.86 - s * 0.08);

    knot.current.rotation.y += dt * 0.22;
    knot.current.rotation.x = -0.32 + p.y * 0.32 + s * 0.3 + Math.sin(t * 0.3) * 0.05;
    knot.current.rotation.z = 0.18 + p.x * 0.16 + s * 0.5;

    sculpture.current.position.y = Math.sin(t * 0.55) * 0.1;

    if (ringA.current) {
      ringA.current.rotation.z += dt * 0.06;
      ringA.current.rotation.x = 1.12 + Math.sin(t * 0.2) * 0.06 + p.y * 0.1;
    }
    if (ringB.current) {
      ringB.current.rotation.z -= dt * 0.04;
      ringB.current.rotation.y = 0.55 + p.x * 0.12 - s * 0.4;
    }
    if (shards.current) {
      shards.current.rotation.y -= dt * 0.045;
      shards.current.rotation.x = p.y * 0.12;
    }
    if (dust.current) {
      dust.current.rotation.y += dt * 0.012;
    }

    const cam = camera as THREE.PerspectiveCamera;
    const baseZ = mobile ? 9.2 : 7.7;
    cam.position.x += (p.x * 0.42 - cam.position.x) * Math.min(1, dt * 2.4);
    cam.position.y += (-p.y * 0.28 - cam.position.y) * Math.min(1, dt * 2.4);
    cam.position.z += (baseZ + s * 0.9 - cam.position.z) * Math.min(1, dt * 2.4);
    cam.lookAt(mobile ? 0 : 1.7, mobile ? 0.4 : 0.05, 0);
  });

  useEffect(() => {
    // Pausing the loop when the hero is offscreen or the tab is hidden keeps the page fast.
    if (!active) return;
  }, [active]);

  return (
    <>
      <ambientLight intensity={0.28} />
      <directionalLight position={[4, 6, 6]} intensity={2.4} color="#ffffff" />
      <directionalLight position={[-5, -3, 2]} intensity={1.1} color="#8FA7FF" />
      <pointLight position={[-5, 2, 4]} intensity={38} distance={18} color="#3455EB" />
      <pointLight position={[3.5, 3, 5]} intensity={16} distance={14} color="#F8F6F0" />

      <group ref={group} position={[2.7, 0.02, 0]}>
        <group ref={sculpture}>
          <mesh ref={knot} castShadow={false}>
            <torusKnotGeometry args={[1.48, 0.42, 220, 36, 2, 3]} />
            <meshPhysicalMaterial
              color="#3455EB"
              metalness={0.62}
              roughness={0.16}
              clearcoat={1}
              clearcoatRoughness={0.12}
              iridescence={0.85}
              iridescenceIOR={1.35}
              envMapIntensity={1.5}
            />
          </mesh>

          <mesh position={[0.55, -0.2, 0.35]}>
            <sphereGeometry args={[0.54, 48, 48]} />
            <meshPhysicalMaterial
              color="#F8F6F0"
              metalness={0.92}
              roughness={0.08}
              clearcoat={1}
              clearcoatRoughness={0.06}
              envMapIntensity={1.7}
            />
          </mesh>

          <mesh position={[-1.05, 0.9, 0.5]}>
            <sphereGeometry args={[0.17, 32, 32]} />
            <meshPhysicalMaterial
              color="#8FA7FF"
              metalness={0.85}
              roughness={0.1}
              clearcoat={1}
              envMapIntensity={1.5}
            />
          </mesh>

          <mesh ref={ringA} rotation={[1.12, 0.2, 0]}>
            <torusGeometry args={[2.55, 0.012, 8, 220]} />
            <meshBasicMaterial color="#8FA7FF" transparent opacity={0.5} />
          </mesh>
          <mesh ref={ringB} rotation={[0.4, 0.55, 0.3]}>
            <torusGeometry args={[2.95, 0.008, 6, 220]} />
            <meshBasicMaterial color="#F8F6F0" transparent opacity={0.24} />
          </mesh>

          <group ref={shards}>
            {shardData.map((shard, index) => (
              <mesh
                key={index}
                position={shard.position}
                rotation={shard.rotation}
                scale={shard.scale}
              >
                <octahedronGeometry args={[0.22, 0]} />
                <meshPhysicalMaterial
                  color={shard.tone === 0 ? '#3455EB' : shard.tone === 1 ? '#8FA7FF' : '#F8F6F0'}
                  metalness={0.8}
                  roughness={shard.tone === 2 ? 0.22 : 0.12}
                  clearcoat={1}
                  clearcoatRoughness={0.15}
                  envMapIntensity={1.4}
                  transparent
                  opacity={shard.tone === 2 ? 0.85 : 0.95}
                />
              </mesh>
            ))}
          </group>
        </group>
      </group>

      <points ref={dust} position={[0.8, 0, 0]}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" args={[dustPositions, 3]} />
        </bufferGeometry>
        <pointsMaterial
          color="#9FB4FF"
          size={0.028}
          sizeAttenuation
          transparent
          opacity={0.7}
          depthWrite={false}
        />
      </points>
    </>
  );
}

export default function HeroStage({ active }: { active: boolean }) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.75]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 7.4], fov: 38, near: 0.1, far: 60 }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <StudioEnvironment />
      <HeroSculpture active={active} />
    </Canvas>
  );
}
