/* eslint-disable react/prop-types, react/no-unknown-property */
import { useEffect, useMemo, useRef, useState } from 'react';
import { Canvas, useFrame } from '@react-three/fiber';
import { Line } from '@react-three/drei';
import * as THREE from 'three';

const RADIUS = 2.35;
const FRONT = new THREE.Vector3(0, 0, 1);
const WHITE = new THREE.Color('#ffffff');
const CYAN = new THREE.Color('#4EC9D1');
const PURPLE = new THREE.Color('#A855F7');

/** Even points on a sphere; contiguous indices form a band, so each collection reads as a region. */
function fibonacci(n, r) {
  const pts = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const theta = golden * i;
    pts.push(new THREE.Vector3(Math.cos(theta) * rad * r, y * r, Math.sin(theta) * rad * r));
  }
  return pts;
}

function labelTexture(text) {
  const font = '600 44px "Hanken Grotesk", system-ui, sans-serif';
  const c = document.createElement('canvas');
  const g = c.getContext('2d');
  g.font = font;
  const w = Math.ceil(g.measureText(text).width) + 24;
  c.width = w;
  c.height = 64;
  g.font = font;
  g.fillStyle = '#ffffff';
  g.textBaseline = 'middle';
  g.fillText(text, 12, 34);
  const tex = new THREE.CanvasTexture(c);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = 4;
  return { tex, aspect: w / 64 };
}

function Label({ item, focus, accent, onHover, onPick, world }) {
  const sprite = useRef();
  const mat = useRef();
  const { tex, aspect } = useMemo(() => labelTexture(item.label), [item.label]);
  useEffect(() => () => tex.dispose(), [tex]);
  const h = 0.2;

  useFrame((_, delta) => {
    const s = sprite.current;
    if (!s || !mat.current) return;
    s.getWorldPosition(world);
    // back of the sphere fades into the dark, like objects outside the lamp's reach
    const depth = THREE.MathUtils.clamp((world.z / RADIUS + 1) / 2, 0, 1);
    const inFocus = focus === item.group;
    const dimmed = focus && !inFocus;
    const target = (0.12 + depth * 0.88) * (dimmed ? 0.28 : 1);
    mat.current.opacity = THREE.MathUtils.damp(mat.current.opacity, target, 8, delta);
    mat.current.color.lerp(inFocus ? accent : WHITE, 0.12);
    const scale = inFocus ? 1.15 : 1;
    const cur = s.scale.y / h;
    const next = THREE.MathUtils.damp(cur, scale, 8, delta);
    s.scale.set(h * aspect * next, h * next, 1);
  });

  return (
    <sprite
      ref={sprite}
      position={item.pos}
      scale={[h * aspect, h, 1]}
      onPointerOver={(e) => {
        e.stopPropagation();
        onHover(item.group);
      }}
      onPointerOut={() => onHover(null)}
      onClick={(e) => {
        e.stopPropagation();
        onPick(item.group);
      }}
    >
      <spriteMaterial ref={mat} map={tex} transparent depthWrite={false} opacity={0} toneMapped={false} />
    </sprite>
  );
}

function Sphere({ groups, focus, onHover, onPick, reduceMotion, arcade, drag }) {
  const root = useRef();
  const sway = useRef();
  const accent = arcade ? PURPLE : CYAN;
  const world = useMemo(() => new THREE.Vector3(), []);
  const aim = useRef({ target: new THREE.Quaternion(), active: false });

  const { items, centroids, paths } = useMemo(() => {
    const flat = groups.flatMap((g) => g.items);
    // each collection claims the free points nearest its own anchor, so it reads as one patch
    const free = fibonacci(flat.length, RADIUS);
    const anchors = fibonacci(groups.length + 2, 1).slice(1, -1);
    const order = groups.map((g, i) => ({ g, a: anchors[i] })).sort((x, y) => y.g.items.length - x.g.items.length);
    const placed = [];
    for (const { g, a } of order) {
      free.sort((p, q) => q.dot(a) - p.dot(a));
      const mine = free.splice(0, g.items.length).sort((p, q) => q.y - p.y);
      g.items.forEach((label, i) => placed.push({ label, group: g.key, pos: mine[i] }));
    }
    const c = {};
    const p = {};
    for (const g of groups) {
      const mine = placed.filter((it) => it.group === g.key);
      const sum = mine.reduce((acc, it) => acc.add(it.pos), new THREE.Vector3());
      c[g.key] = sum.normalize();
      // constellation: each star linked to its nearest unlinked neighbour
      const order = [mine[0]];
      const rest = mine.slice(1);
      while (rest.length) {
        const last = order[order.length - 1].pos;
        let best = 0;
        for (let i = 1; i < rest.length; i++) if (rest[i].pos.distanceTo(last) < rest[best].pos.distanceTo(last)) best = i;
        order.push(rest.splice(best, 1)[0]);
      }
      p[g.key] = order.map((it) => it.pos.clone().multiplyScalar(0.985));
    }
    return { items: placed, centroids: c, paths: p };
  }, [groups]);

  // when a collection is chosen, turn its region toward the visitor
  useEffect(() => {
    if (!focus || !root.current) return;
    const local = centroids[focus];
    aim.current.target.setFromUnitVectors(local, FRONT);
    aim.current.active = true;
    if (reduceMotion) {
      root.current.quaternion.copy(aim.current.target);
      aim.current.active = false;
    }
  }, [focus, centroids, reduceMotion]);

  const spinQ = useMemo(() => new THREE.Quaternion(), []);
  const euler = useMemo(() => new THREE.Euler(), []);

  useFrame(({ clock }, delta) => {
    if (sway.current && !reduceMotion) {
      sway.current.rotation.y = Math.sin(clock.elapsedTime * 0.35) * 0.18;
      sway.current.rotation.x = Math.sin(clock.elapsedTime * 0.27) * 0.06;
    }
    const r = root.current;
    if (!r) return;
    const d = drag.current;
    if (d.dx || d.dy) {
      aim.current.active = false;
      euler.set(d.dy * 0.006, d.dx * 0.006, 0);
      spinQ.setFromEuler(euler);
      r.quaternion.premultiply(spinQ);
      d.vx = d.dx;
      d.vy = d.dy;
      d.dx = 0;
      d.dy = 0;
    } else if (aim.current.active) {
      r.quaternion.slerp(aim.current.target, 1 - Math.exp(-4 * delta));
      if (r.quaternion.angleTo(aim.current.target) < 0.002) aim.current.active = false;
    } else {
      // inertia from the last drag, settling into a slow idle turn that never stops
      d.vx *= 0.92;
      d.vy *= 0.92;
      const idle = d.down ? 0 : (reduceMotion ? 0.06 : 0.16) * delta;
      euler.set(d.vy * 0.006, d.vx * 0.006 + idle, 0);
      spinQ.setFromEuler(euler);
      r.quaternion.premultiply(spinQ);
    }
  });

  return (
    <group ref={sway}>
    <group ref={root}>
      <mesh>
        <icosahedronGeometry args={[RADIUS * 0.92, 2]} />
        <meshBasicMaterial color="#4EC9D1" wireframe transparent opacity={0.045} depthWrite={false} />
      </mesh>
      {items.map((it) => (
        <Label key={`${it.group}-${it.label}`} item={it} focus={focus} accent={accent} onHover={onHover} onPick={onPick} world={world} />
      ))}
      {focus && paths[focus]?.length > 1 && (
        <Line points={paths[focus]} color={arcade ? '#A855F7' : '#4EC9D1'} lineWidth={1} transparent opacity={0.45} />
      )}
    </group>
    </group>
  );
}

function Core({ arcade, reduceMotion }) {
  const ref = useRef();
  useFrame(({ clock }) => {
    if (!ref.current) return;
    const s = reduceMotion ? 1 : 1 + Math.sin(clock.elapsedTime * 1.6) * 0.06;
    ref.current.scale.setScalar(s);
  });
  return (
    <mesh ref={ref}>
      <sphereGeometry args={[0.07, 24, 24]} />
      <meshBasicMaterial color={arcade ? '#A855F7' : '#4EC9D1'} toneMapped={false} />
    </mesh>
  );
}

export default function TechSphere({ groups, focus, onHover, onPick, reduceMotion, arcade, active = true }) {
  const drag = useRef({ dx: 0, dy: 0, vx: 0, vy: 0, down: false, x: 0, y: 0 });
  const [fontsReady, setFontsReady] = useState(false);

  useEffect(() => {
    let alive = true;
    (document.fonts?.ready ?? Promise.resolve()).then(() => alive && setFontsReady(true));
    return () => {
      alive = false;
    };
  }, []);

  const handlers = {
    onPointerDown: (e) => {
      const d = drag.current;
      d.down = true;
      d.x = e.clientX;
      d.y = e.clientY;
      e.currentTarget.setPointerCapture?.(e.pointerId);
    },
    onPointerMove: (e) => {
      const d = drag.current;
      if (!d.down) return;
      d.dx += e.clientX - d.x;
      d.dy += e.clientY - d.y;
      d.x = e.clientX;
      d.y = e.clientY;
    },
    onPointerUp: () => {
      drag.current.down = false;
    },
    onPointerCancel: () => {
      drag.current.down = false;
    },
  };

  return (
    <div className="tech-sphere" {...handlers}>
      {fontsReady && (
        <Canvas dpr={[1, 2]} frameloop={active ? 'always' : 'never'} camera={{ position: [0, 0, 8.4], fov: 40 }} gl={{ antialias: true, alpha: true }}>
          <Sphere groups={groups} focus={focus} onHover={onHover} onPick={onPick} reduceMotion={reduceMotion} arcade={arcade} drag={drag} />
          <Core arcade={arcade} reduceMotion={reduceMotion} />
        </Canvas>
      )}
    </div>
  );
}
