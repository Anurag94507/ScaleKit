'use client';

import { useEffect, useRef } from 'react';
import * as THREE from 'three';
import { RoomEnvironment } from 'three/examples/jsm/environments/RoomEnvironment.js';

type Props = {
  progress: { current: number };
  pointer: { current: { x: number; y: number } };
  onUnavailable?: () => void;
};

function createRibbonGeometry(
  curve: THREE.Curve<THREE.Vector3>,
  segments: number,
  width: number,
  thickness: number,
  twists: number
) {
  const frames = curve.computeFrenetFrames(segments, true);
  const positions: number[] = [];
  const indices: number[] = [];
  const ringSize = 4;
  const halfWidth = width * 0.5;
  const halfThickness = thickness * 0.5;
  const point = new THREE.Vector3();
  const side = new THREE.Vector3();
  const up = new THREE.Vector3();

  for (let i = 0; i < segments; i += 1) {
    const t = i / segments;
    curve.getPointAt(t, point);
    const normal = frames.normals[i];
    const binormal = frames.binormals[i];
    const angle = t * Math.PI * 2 * twists;
    const cos = Math.cos(angle);
    const sin = Math.sin(angle);

    side.copy(normal).multiplyScalar(cos).addScaledVector(binormal, sin);
    up.copy(binormal).multiplyScalar(cos).addScaledVector(normal, -sin);

    const corners = [
      point.clone().addScaledVector(side, halfWidth).addScaledVector(up, halfThickness),
      point.clone().addScaledVector(side, -halfWidth).addScaledVector(up, halfThickness),
      point.clone().addScaledVector(side, -halfWidth).addScaledVector(up, -halfThickness),
      point.clone().addScaledVector(side, halfWidth).addScaledVector(up, -halfThickness)
    ];

    corners.forEach((corner) => positions.push(corner.x, corner.y, corner.z));
  }

  for (let i = 0; i < segments; i += 1) {
    const next = (i + 1) % segments;
    for (let face = 0; face < 4; face += 1) {
      const a = i * ringSize + face;
      const b = i * ringSize + ((face + 1) % 4);
      const c = next * ringSize + ((face + 1) % 4);
      const d = next * ringSize + face;
      indices.push(a, b, c, a, c, d);
    }
  }

  const geometry = new THREE.BufferGeometry();
  geometry.setAttribute('position', new THREE.Float32BufferAttribute(positions, 3));
  geometry.setIndex(indices);
  geometry.computeVertexNormals();
  geometry.computeBoundingSphere();
  return geometry;
}

function smoothstep(min: number, max: number, value: number) {
  const x = Math.min(1, Math.max(0, (value - min) / (max - min)));
  return x * x * (3 - 2 * x);
}

// Evenly spaced keyframes across scroll progress (0 → 1).
function sample(keys: number[], p: number) {
  const last = keys.length - 1;
  const x = Math.min(1, Math.max(0, p)) * last;
  const i = Math.min(last - 1, Math.floor(x));
  const f = x - i;
  const s = f * f * (3 - 2 * f);
  return keys[i] + (keys[i + 1] - keys[i]) * s;
}

const KEYS = {
  // Chapters: intro / Attract / Engage / Convert / handoff / portal dive
  theta: [-0.18, -0.34, 0.32, -0.42, 0.12, 0.04, 0, 0],
  radius: [7.0, 6.5, 6.0, 6.2, 6.5, 6.4, 5.2, 3.3],
  camY: [0.3, 0.54, -0.22, 0.64, 0.18, 0.14, 0.04, 0],
  lookY: [0.12, 0.16, 0.0, 0.2, 0.1, 0.06, 0, 0],
  scale: [0.74, 0.8, 0.9, 0.82, 0.86, 0.9, 1.04, 1.55],
  rotX: [0.16, 0.1, -0.26, 0.22, 0.12, 0.1, 0.04, 0],
  rotZ: [-0.12, -0.08, 0.16, -0.14, 0.05, 0, 0, 0],
  groupXDesktop: [0.85, 0.86, 0.8, 0.84, 0.8, 0.72, 0.4, 0],
  groupXMobile: [0, 0, 0.02, 0, 0.02, 0, 0, 0],
  groupYDesktop: [0, 0, -0.04, 0, 0, 0, 0, 0],
  groupYMobile: [-1.0, -0.92, -0.82, -0.88, -0.8, -0.72, -0.42, 0]
};

export default function JourneyCanvas({ progress, pointer, onUnavailable }: Props) {
  const container = useRef<HTMLDivElement>(null);
  const drag = useRef({ active: false, touch: false, lastX: 0, lastY: 0, x: 0, y: 0 });

  useEffect(() => {
    const element = container.current;
    if (!element) return;

    let renderer: THREE.WebGLRenderer;
    try {
      renderer = new THREE.WebGLRenderer({
        antialias: true,
        alpha: false,
        powerPreference: 'high-performance'
      });
    } catch {
      element.dataset.unavailable = 'true';
      onUnavailable?.();
      return;
    }

    const scene = new THREE.Scene();
    scene.background = new THREE.Color('#2444ED');
    scene.fog = new THREE.FogExp2('#152898', 0.02);

    const mobile = window.matchMedia('(max-width: 767px)').matches;
    const coarse = window.matchMedia('(pointer: coarse)').matches;

    const camera = new THREE.PerspectiveCamera(38, 1, 0.1, 100);
    camera.position.set(0, 0.3, 7.8);
    renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, mobile ? 1.25 : 1.75));
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.domElement.setAttribute('aria-hidden', 'true');
    element.appendChild(renderer.domElement);

    const onContextLost = (event: Event) => {
      event.preventDefault();
      element.dataset.unavailable = 'true';
      onUnavailable?.();
    };
    renderer.domElement.addEventListener('webglcontextlost', onContextLost, false);

    const pmrem = new THREE.PMREMGenerator(renderer);
    const room = new RoomEnvironment();
    const environment = pmrem.fromScene(room, 0.04).texture;
    scene.environment = environment;

    const group = new THREE.Group();
    scene.add(group);

    const curvePoints: THREE.Vector3[] = [];
    for (let i = 0; i < 14; i += 1) {
      const angle = (i / 14) * Math.PI * 2;
      curvePoints.push(
        new THREE.Vector3(
          Math.cos(angle) * 2.25,
          Math.sin(angle) * 1.9 + Math.sin(angle * 3) * 0.24,
          Math.sin(angle * 2) * 0.58 + Math.cos(angle * 3) * 0.18
        )
      );
    }

    const curve = new THREE.CatmullRomCurve3(curvePoints, true, 'catmullrom', 0.5);
    const ribbonGeometry = createRibbonGeometry(curve, mobile ? 210 : 340, 0.62, 0.15, 1.25);
    const ribbonMaterial = new THREE.MeshPhysicalMaterial({
      color: new THREE.Color('#FF360F'),
      roughness: 0.26,
      metalness: 0.03,
      clearcoat: 0.85,
      clearcoatRoughness: 0.16,
      envMapIntensity: 0.72,
      fog: false,
      side: THREE.DoubleSide
    });
    const sculpture = new THREE.Mesh(ribbonGeometry, ribbonMaterial);
    sculpture.castShadow = true;
    group.add(sculpture);

    const haloGeometry = new THREE.TorusGeometry(3.12, 0.007, 6, mobile ? 96 : 160);
    const haloMaterial = new THREE.MeshBasicMaterial({
      color: '#F7F6F2',
      transparent: true,
      opacity: 0.2
    });
    const halo = new THREE.Mesh(haloGeometry, haloMaterial);
    halo.rotation.x = Math.PI * 0.34;
    halo.rotation.z = -0.2;
    group.add(halo);

    const ambient = new THREE.AmbientLight('#ffe2d2', 0.3);
    scene.add(ambient);

    const key = new THREE.DirectionalLight('#fff1e8', 1.9);
    key.position.set(3.8, 5.6, 4.8);
    scene.add(key);

    const rim = new THREE.DirectionalLight('#ffb590', 1.5);
    rim.position.set(-5, 1.2, -3.2);
    scene.add(rim);

    const orangeBounce = new THREE.PointLight('#FF4D2E', 26, 12, 1.6);
    orangeBounce.position.set(-2.6, -2.2, 3);
    scene.add(orangeBounce);

    const particlesCount = mobile ? 70 : 200;
    const positions = new Float32Array(particlesCount * 3);
    for (let i = 0; i < particlesCount; i += 1) {
      positions[i * 3] = (Math.random() - 0.5) * 13;
      positions[i * 3 + 1] = (Math.random() - 0.5) * 9;
      positions[i * 3 + 2] = (Math.random() - 0.5) * 8 - 1;
    }
    const particleGeometry = new THREE.BufferGeometry();
    particleGeometry.setAttribute('position', new THREE.BufferAttribute(positions, 3));
    const particleMaterial = new THREE.PointsMaterial({
      color: '#d9deff',
      size: mobile ? 0.032 : 0.024,
      transparent: true,
      opacity: 0.48,
      depthWrite: false,
      sizeAttenuation: true
    });
    const particles = new THREE.Points(particleGeometry, particleMaterial);
    scene.add(particles);

    let disposed = false;
    let inView = true;
    let running = false;
    let frame = 0;

    function resize() {
      if (!element) return;
      const width = element.clientWidth;
      const height = element.clientHeight;
      if (!width || !height) return;
      renderer.setSize(width, height, false);
      camera.aspect = width / Math.max(1, height);
      camera.fov = width < 700 ? 46 : 38;
      camera.updateProjectionMatrix();
    }

    const resizeObserver = new ResizeObserver(resize);
    resizeObserver.observe(element);
    resize();

    const onDown = (event: PointerEvent) => {
      drag.current.active = true;
      drag.current.touch = event.pointerType === 'touch';
      drag.current.lastX = event.clientX;
      drag.current.lastY = event.clientY;
      if (!coarse) renderer.domElement.style.cursor = 'grabbing';
    };
    const onMove = (event: PointerEvent) => {
      if (!drag.current.active) return;
      const dx = event.clientX - drag.current.lastX;
      const dy = event.clientY - drag.current.lastY;
      drag.current.x += dx * 0.005;
      // Touch uses horizontal swipes only so vertical scroll stays native.
      if (event.pointerType !== 'touch') drag.current.y += dy * 0.003;
      drag.current.lastX = event.clientX;
      drag.current.lastY = event.clientY;
    };
    const onUp = () => {
      drag.current.active = false;
      if (!coarse) renderer.domElement.style.cursor = 'grab';
    };

    renderer.domElement.style.cursor = coarse ? 'default' : 'grab';
    renderer.domElement.addEventListener('pointerdown', onDown);
    window.addEventListener('pointermove', onMove, { passive: true });
    window.addEventListener('pointerup', onUp);
    window.addEventListener('pointercancel', onUp);

    const bgBase = new THREE.Color('#2444ed');
    const bgWarm = new THREE.Color('#1b2fb4');
    const bgDeep = new THREE.Color('#0c1a68');
    const bgPortal = new THREE.Color('#5f234f');
    const currentBg = new THREE.Color();

    function render() {
      if (disposed) return;
      frame += 1;
      const p = THREE.MathUtils.clamp(progress.current, 0, 1);
      const px = pointer.current.x;
      const py = pointer.current.y;

      const intro = 1 - smoothstep(0.02, 0.16, p);
      const engage = smoothstep(0.26, 0.37, p) * (1 - smoothstep(0.47, 0.57, p));
      const convert = smoothstep(0.48, 0.58, p) * (1 - smoothstep(0.74, 0.84, p));
      const portal = smoothstep(0.78, 0.98, p);

      const theta = sample(KEYS.theta, p);
      const radius = sample(KEYS.radius, p);
      const camY = sample(KEYS.camY, p);
      const lookY = sample(KEYS.lookY, p);

      const gx = sample(mobile ? KEYS.groupXMobile : KEYS.groupXDesktop, p);
      const gy = sample(mobile ? KEYS.groupYMobile : KEYS.groupYDesktop, p);

      group.position.set(
        gx + px * 0.08,
        gy + Math.sin(frame * 0.012) * 0.035 - py * 0.06,
        0
      );
      group.rotation.y =
        -0.5 + p * 6.4 + px * 0.26 + drag.current.x + Math.sin(frame * 0.007) * 0.04;
      group.rotation.x = sample(KEYS.rotX, p) + py * 0.14 + drag.current.y;
      group.rotation.z = sample(KEYS.rotZ, p) + Math.sin(frame * 0.009) * 0.02;
      group.scale.setScalar(
        sample(KEYS.scale, p) *
          (mobile ? 0.62 : 1) *
          (1 + Math.sin(frame * 0.02) * 0.012 + intro * 0.03)
      );

      const camReach = mobile ? 1.22 : 1;
      camera.position.set(
        Math.sin(theta) * radius * camReach + px * 0.22,
        camY + py * 0.16 + (mobile ? 0.35 : 0),
        Math.cos(theta) * radius * camReach + 0.8
      );
      camera.lookAt(gx * 0.45, mobile ? gy - 1.15 : lookY, 0);

      key.intensity = 1.65 + engage * 0.4 + portal * 0.65;
      rim.intensity = 1.35 + convert * 0.6 + portal * 0.4;
      ambient.intensity = 0.28 + intro * 0.08;
      orangeBounce.intensity = 13 + (1 - engage) * 6 + portal * 50;
      orangeBounce.position.set(
        -2.6 + Math.sin(p * 6.28) * 1.4,
        -2.2 + Math.cos(p * 4.2) * 0.8,
        3 + portal * 2
      );

      halo.rotation.z = -0.2 + p * 0.7;
      halo.rotation.x = Math.PI * 0.34 + Math.sin(p * Math.PI) * 0.18;
      haloMaterial.opacity = 0.16 + Math.max(engage, convert) * 0.1 + portal * 0.1;

      particles.rotation.y = frame * 0.0002 + p * 0.3;
      particles.rotation.x = Math.sin(frame * 0.00016) * 0.04;
      particles.position.z = portal * 2.2;
      particleMaterial.opacity = 0.42 + portal * 0.25;
      particleMaterial.size = (mobile ? 0.032 : 0.024) * (1 + portal * 0.8);

      currentBg
        .copy(bgBase)
        .lerp(bgWarm, engage * 0.55)
        .lerp(bgDeep, convert * 0.75)
        .lerp(bgPortal, portal * 0.25);
      if (scene.background instanceof THREE.Color) scene.background.copy(currentBg);
      if (scene.fog instanceof THREE.FogExp2) scene.fog.color.copy(currentBg);

      renderer.render(scene, camera);
    }

    function start() {
      if (running || disposed || !inView || document.hidden) return;
      running = true;
      renderer.setAnimationLoop(render);
    }
    function stop() {
      running = false;
      renderer.setAnimationLoop(null);
    }

    const observer = new IntersectionObserver(
      ([entry]) => {
        inView = entry.isIntersecting;
        if (inView) start();
        else stop();
      },
      { rootMargin: '12% 0px' }
    );
    observer.observe(element);

    const onVisibility = () => {
      if (document.hidden) stop();
      else if (inView) start();
    };
    document.addEventListener('visibilitychange', onVisibility);

    return () => {
      disposed = true;
      stop();
      resizeObserver.disconnect();
      observer.disconnect();
      document.removeEventListener('visibilitychange', onVisibility);
      renderer.domElement.removeEventListener('pointerdown', onDown);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost, false);
      window.removeEventListener('pointermove', onMove);
      window.removeEventListener('pointerup', onUp);
      window.removeEventListener('pointercancel', onUp);
      scene.traverse((object) => {
        if (object instanceof THREE.Mesh || object instanceof THREE.Points) {
          object.geometry.dispose();
          if (Array.isArray(object.material)) {
            object.material.forEach((material) => material.dispose());
          } else {
            object.material.dispose();
          }
        }
      });
      environment.dispose();
      pmrem.dispose();
      room.dispose();
      renderer.dispose();
      renderer.domElement.remove();
    };
  }, [pointer, progress, onUnavailable]);

  return (
    <div
      ref={container}
      className="journey-canvas"
      aria-hidden="true"
      data-scene="scalekit-ribbon"
    />
  );
}
