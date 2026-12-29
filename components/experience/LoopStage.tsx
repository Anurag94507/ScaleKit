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

type RingSpec = {
  color: string;
  rotation: [number, number, number];
  rough: number;
  metal: number;
};

const rings: RingSpec[] = [
  { color: '#3455EB', rotation: [Math.PI / 2, 0, 0.1], rough: 0.16, metal: 0.7 },
  { color: '#F8F6F0', rotation: [0.45, Math.PI / 2, 0.3], rough: 0.1, metal: 0.92 },
  { color: '#8FA7FF', rotation: [0.9, 0.35, Math.PI / 3], rough: 0.2, metal: 0.6 }
];

function GrowthRings({ progressRef }: { progressRef: { current: number } }) {
  const group = useRef<THREE.Group>(null);
  const ringRefs = useRef<(THREE.Mesh | null)[]>([]);
  const nodes = useRef<THREE.Group>(null);
  const pointer = useRef({ x: 0, y: 0, tx: 0, ty: 0 });
  const { camera, size } = useThree();

  const nodeData = useMemo(() => {
    const list: { position: [number, number, number]; color: string; size: number }[] = [];
    for (let i = 0; i < 9; i += 1) {
      const angle = (i / 9) * Math.PI * 2;
      const radius = i % 3 === 0 ? 1.82 : 1.5;
      list.push({
        position: [Math.cos(angle) * radius, Math.sin(angle * 1.35) * 1.15, Math.sin(angle) * radius * 0.85],
        color: i % 3 === 0 ? '#F8F6F0' : i % 3 === 1 ? '#8FA7FF' : '#3455EB',
        size: i % 3 === 0 ? 0.09 : 0.065
      });
    }
    return list;
  }, []);

  useEffect(() => {
    const onPointer = (event: PointerEvent) => {
      if (event.pointerType === 'touch') return;
      pointer.current.tx = Math.max(-1, Math.min(1, (event.clientX / window.innerWidth - 0.5) * 2));
      pointer.current.ty = Math.max(-1, Math.min(1, (event.clientY / window.innerHeight - 0.5) * 2));
    };
    window.addEventListener('pointermove', onPointer, { passive: true });
    return () => window.removeEventListener('pointermove', onPointer);
  }, []);

  useFrame((state, delta) => {
    if (!group.current) return;
    const dt = Math.min(delta, 0.05);
    const t = state.clock.elapsedTime;
    const p = Math.max(0, Math.min(1, progressRef.current));
    const ptr = pointer.current;
    ptr.x += (ptr.tx - ptr.x) * Math.min(1, dt * 3);
    ptr.y += (ptr.ty - ptr.y) * Math.min(1, dt * 3);

    group.current.rotation.y = p * Math.PI * 1.15 + ptr.x * 0.34 + t * 0.12;
    group.current.rotation.x = 0.28 + p * 0.42 - ptr.y * 0.24;
    group.current.position.y = Math.sin(t * 0.5) * 0.06;

    ringRefs.current.forEach((ring, index) => {
      if (!ring) return;
      ring.rotation.z += dt * (0.12 + index * 0.05);
      ring.rotation.y += dt * (0.06 - index * 0.02);
    });

    if (nodes.current) {
      nodes.current.rotation.y = -p * Math.PI * 0.9 + t * 0.16;
      nodes.current.rotation.x = Math.sin(t * 0.24) * 0.12;
    }

    const cam = camera as THREE.PerspectiveCamera;
    cam.position.x += (ptr.x * 0.4 - cam.position.x) * Math.min(1, dt * 2.2);
    cam.position.y += (-ptr.y * 0.25 - cam.position.y) * Math.min(1, dt * 2.2);
    cam.position.z += (6.4 + p * 0.7 - cam.position.z) * Math.min(1, dt * 2.2);
    cam.lookAt(0, 0, 0);
    cam.fov = size.width < 760 ? 46 : 38;
    cam.updateProjectionMatrix();
  });

  return (
    <>
      <ambientLight intensity={0.3} />
      <directionalLight position={[4, 5, 6]} intensity={2.2} />
      <directionalLight position={[-4, -2, -3]} intensity={0.9} color="#8FA7FF" />
      <pointLight position={[-3, 2, 3]} intensity={26} distance={16} color="#3455EB" />
      <pointLight position={[3, -2, 4]} intensity={10} distance={12} color="#F8F6F0" />

      <group ref={group}>
        {rings.map((ring, index) => (
          <mesh
            key={ring.color}
            ref={(node) => {
              ringRefs.current[index] = node;
            }}
            rotation={ring.rotation}
          >
            <torusGeometry args={[1.72 - index * 0.12, 0.075, 22, 180]} />
            <meshPhysicalMaterial
              color={ring.color}
              metalness={ring.metal}
              roughness={ring.rough}
              clearcoat={1}
              clearcoatRoughness={0.14}
              envMapIntensity={1.5}
            />
          </mesh>
        ))}

        <mesh>
          <sphereGeometry args={[0.46, 48, 48]} />
          <meshPhysicalMaterial
            color="#F8F6F0"
            metalness={0.94}
            roughness={0.06}
            clearcoat={1}
            envMapIntensity={1.8}
          />
        </mesh>

        <group ref={nodes}>
          {nodeData.map((node, index) => (
            <mesh key={index} position={node.position}>
              <sphereGeometry args={[node.size, 24, 24]} />
              <meshPhysicalMaterial
                color={node.color}
                metalness={0.75}
                roughness={0.14}
                clearcoat={1}
                envMapIntensity={1.5}
              />
            </mesh>
          ))}
        </group>
      </group>
    </>
  );
}

export default function LoopStage({
  progressRef,
  active
}: {
  progressRef: { current: number };
  active: boolean;
}) {
  return (
    <Canvas
      frameloop={active ? 'always' : 'never'}
      dpr={[1, 1.6]}
      gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
      camera={{ position: [0, 0, 6.4], fov: 38, near: 0.1, far: 60 }}
      style={{ pointerEvents: 'none' }}
      aria-hidden="true"
    >
      <StudioEnvironment />
      <GrowthRings progressRef={progressRef} />
    </Canvas>
  );
}
