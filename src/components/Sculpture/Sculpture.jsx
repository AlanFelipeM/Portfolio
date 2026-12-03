/* eslint-disable react/prop-types, react/no-unknown-property */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import { MeshReflectorMaterial, SpotLight } from '@react-three/drei';
import * as THREE from 'three';
import { CYAN, Cloud, PURPLE, helixForm, neuralForm, softDot, textForm } from '../Particles/particles';

const heroForms = (n) => [
  neuralForm(n),
  textForm(n, 'AF', '400 400px "Bodoni Moda", Didot, serif', 3.1),
  textForm(n, '</>', '600 330px "Hanken Grotesk", system-ui, sans-serif', 3.4),
  helixForm(n),
];

const FLOOR_Y = -2.2;
const CLOUD_Y = 0.25;
const CYCLE = 5.5; // seconds each form holds before the next one assembles

/** Gallery lamp: flickers on once, then holds; dims as the visitor scrolls away. */
function Lamp({ arcade, reduceMotion, scroll }) {
  const light = useRef();
  const start = useRef(null);
  const target = useMemo(() => {
    const o = new THREE.Object3D();
    o.position.set(0, FLOOR_Y, 0);
    return o;
  }, []);

  useFrame(({ clock }) => {
    if (!light.current) return;
    if (start.current === null) start.current = clock.elapsedTime;
    const t = clock.elapsedTime - start.current;
    let level = 1;
    if (!reduceMotion && t < 1.1) {
      level = t < 0.18 ? 0 : t < 0.26 ? 0.7 : t < 0.38 ? 0.08 : t < 0.46 ? 0.9 : t < 0.56 ? 0.3 : Math.min(1, 0.3 + (t - 0.56) * 1.6);
    }
    light.current.intensity = 60 * level * (1 - scroll.current * 0.55);
    light.current.color.lerp(arcade ? PURPLE : CYAN, 0.06);
  });

  return (
    <>
      <primitive object={target} />
      <SpotLight
        ref={light}
        target={target}
        position={[0, 5.2, 0]}
        angle={0.38}
        penumbra={0.7}
        distance={11}
        attenuation={8}
        anglePower={4.5}
        radiusTop={0.1}
        radiusBottom={2.6}
        opacity={0.5}
        color="#4EC9D1"
        intensity={0}
      />
    </>
  );
}

/** Dust drifting inside the light cone: what makes the beam read as air, not a gradient. */
function Dust({ count = 320, arcade }) {
  const points = useRef();
  const material = useRef();
  const map = useMemo(softDot, []);
  const { positions, seeds } = useMemo(() => {
    const p = new Float32Array(count * 3);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      const y = Math.random() * 7 - 2;
      const spread = 0.15 + ((5.2 - y) / 7.2) * 2.3;
      const r = Math.sqrt(Math.random()) * spread;
      const a = Math.random() * Math.PI * 2;
      p[i * 3] = Math.cos(a) * r;
      p[i * 3 + 1] = y;
      p[i * 3 + 2] = Math.sin(a) * r;
      s[i] = Math.random() * 100;
    }
    return { positions: p, seeds: s };
  }, [count]);

  useFrame(({ clock }, delta) => {
    if (material.current) material.current.color.lerp(arcade ? PURPLE : CYAN, 0.05);
    if (!points.current) return;
    const arr = points.current.geometry.attributes.position.array;
    const t = clock.elapsedTime;
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      arr[k + 1] -= delta * (0.04 + (seeds[i] % 1) * 0.05);
      arr[k] += Math.sin(t * 0.3 + seeds[i]) * delta * 0.03;
      arr[k + 2] += Math.cos(t * 0.25 + seeds[i]) * delta * 0.03;
      if (arr[k + 1] < -2.1) arr[k + 1] = 5;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  return (
    <points ref={points}>
      <bufferGeometry>
        <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
      </bufferGeometry>
      <pointsMaterial ref={material} map={map} size={0.04} sizeAttenuation transparent opacity={0.6} color="#4EC9D1" depthWrite={false} blending={THREE.AdditiveBlending} />
    </points>
  );
}

function lightPool() {
  const c = document.createElement('canvas');
  c.width = c.height = 256;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(128, 128, 0, 128, 128, 128);
  grd.addColorStop(0, 'rgba(255,255,255,0.6)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.2)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 256, 256);
  return new THREE.CanvasTexture(c);
}

/** Hairline grid + pool of lamp light on the floor: gives the room a depth the eye can measure. */
function FloorDetail({ arcade }) {
  const pool = useMemo(lightPool, []);
  const poolMat = useRef();
  const grid = useMemo(() => {
    const gh = new THREE.GridHelper(40, 40, '#4EC9D1', '#4EC9D1');
    gh.material.transparent = true;
    gh.material.opacity = 0.07;
    gh.material.depthWrite = false;
    return gh;
  }, []);
  useFrame(() => poolMat.current?.color.lerp(arcade ? PURPLE : CYAN, 0.05));
  return (
    <group position={[0, FLOOR_Y + 0.002, 0]}>
      <primitive object={grid} />
      <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, 0.002, 0]}>
        <planeGeometry args={[7, 7]} />
        <meshBasicMaterial ref={poolMat} map={pool} color="#4EC9D1" transparent opacity={0.55} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </mesh>
    </group>
  );
}

function Floor() {
  return (
    <mesh rotation={[-Math.PI / 2, 0, 0]} position={[0, FLOOR_Y, 0]}>
      <planeGeometry args={[40, 40]} />
      <MeshReflectorMaterial
        resolution={512}
        blur={[300, 100]}
        mixBlur={1}
        mixStrength={6}
        roughness={0.7}
        depthScale={1}
        minDepthThreshold={0.4}
        maxDepthThreshold={1.4}
        color="#0b0b20"
        metalness={0.5}
      />
    </mesh>
  );
}

/** Places the piece beside the copy on wide screens; parallax and scroll dolly on the camera. */
function Rig({ wide, scroll, reduceMotion, children }) {
  const group = useRef();
  const { size, viewport, camera } = useThree();
  const look = useMemo(() => new THREE.Vector3(), []);

  useFrame(({ pointer }, delta) => {
    const p = Math.min(1, Math.max(0, window.scrollY / window.innerHeight));
    scroll.current = p;
    if (group.current) {
      const offsetPx = wide ? Math.min(size.width * 0.21, 360) : 0;
      group.current.position.x = (offsetPx / size.width) * viewport.width;
    }
    // reduced motion keeps a small pointer response but drops the scroll dolly
    const k = reduceMotion ? 0.3 : 1;
    const dolly = reduceMotion ? 0 : p;
    camera.position.x = THREE.MathUtils.damp(camera.position.x, pointer.x * 0.45 * k, 3, delta);
    camera.position.y = THREE.MathUtils.damp(camera.position.y, 0.2 + pointer.y * 0.25 * k + dolly * 1.4, 3, delta);
    camera.position.z = THREE.MathUtils.damp(camera.position.z, (wide ? 11 : 12.5) + dolly * 2.6, 3, delta);
    look.set(0, -0.3 + dolly * 0.4, 0);
    camera.lookAt(look);
  });

  return <group ref={group}>{children}</group>;
}

export default function Sculpture({ arcade, reduceMotion, onHit, active = true, wide = true }) {
  const scroll = useRef(0);
  const [fontsReady, setFontsReady] = useState(false);
  const count = wide ? 5200 : 4200;

  useEffect(() => {
    let alive = true;
    const load = document.fonts
      ? Promise.all([document.fonts.load('400 100px "Bodoni Moda"'), document.fonts.load('600 100px "Hanken Grotesk"')])
      : Promise.resolve();
    load.catch(() => {}).finally(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  return (
    <Canvas
      dpr={[1, 1.75]}
      frameloop={active ? 'always' : 'never'}
      camera={{ position: [0, 0.2, 11], fov: 32 }}
      gl={{ antialias: true, powerPreference: 'high-performance' }}
    >
      <color attach="background" args={['#090916']} />
      <fog attach="fog" args={['#090916', 11, 26]} />
      <ambientLight intensity={0.1} />
      <Rig wide={wide} scroll={scroll} reduceMotion={reduceMotion}>
        <Lamp arcade={arcade} reduceMotion={reduceMotion} scroll={scroll} />
        {fontsReady && <Cloud key={count} count={count} arcade={arcade} reduceMotion={reduceMotion} onHit={onHit} buildForms={heroForms} cycle={CYCLE} baseY={CLOUD_Y} secrets />}
        <Dust arcade={arcade} />
        <FloorDetail arcade={arcade} />
      </Rig>
      <Floor />
    </Canvas>
  );
}
