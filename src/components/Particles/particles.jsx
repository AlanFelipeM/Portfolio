/* eslint-disable react/prop-types, react/no-unknown-property, react-refresh/only-export-components */
import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import { useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

export const CYAN = new THREE.Color('#4EC9D1');
export const PURPLE = new THREE.Color('#A855F7');

export function softDot() {
  const c = document.createElement('canvas');
  c.width = c.height = 64;
  const g = c.getContext('2d');
  const grd = g.createRadialGradient(32, 32, 0, 32, 32, 32);
  grd.addColorStop(0, 'rgba(255,255,255,1)');
  grd.addColorStop(0.35, 'rgba(255,255,255,0.55)');
  grd.addColorStop(1, 'rgba(255,255,255,0)');
  g.fillStyle = grd;
  g.fillRect(0, 0, 64, 64);
  return new THREE.CanvasTexture(c);
}

/* ---------- the living sculpture: one cloud, many forms ---------- */

export function sphereForm(n) {
  const out = new Float32Array(n * 3);
  const golden = Math.PI * (3 - Math.sqrt(5));
  for (let i = 0; i < n; i++) {
    // a shell with a few points inside, like a neural globe
    const shell = Math.random() < 0.85;
    const r = shell ? 1.4 + (Math.random() - 0.5) * 0.06 : Math.cbrt(Math.random()) * 1.3;
    const y = 1 - (i / (n - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    out[i * 3] = Math.cos(th) * rad * r;
    out[i * 3 + 1] = y * r;
    out[i * 3 + 2] = Math.sin(th) * rad * r;
  }
  return out;
}

/**
 * Neural network globe: neurons on a shell (and a few inside) wired to their nearest
 * neighbours. Some particles cluster on the neurons; the rest travel along the synapses
 * as signals, so the targets of this form move over time.
 */
export function neuralForm(n) {
  const nodes = [];
  const golden = Math.PI * (3 - Math.sqrt(5));
  const shell = 58;
  for (let i = 0; i < shell; i++) {
    const y = 1 - (i / (shell - 1)) * 2;
    const rad = Math.sqrt(1 - y * y);
    const th = golden * i;
    const r = 1.4 + (Math.random() - 0.5) * 0.12;
    nodes.push(new THREE.Vector3(Math.cos(th) * rad * r, y * r, Math.sin(th) * rad * r));
  }
  for (let i = 0; i < 14; i++) {
    const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize();
    nodes.push(v.multiplyScalar(0.35 + Math.random() * 0.6));
  }
  // synapses: each neuron to its three nearest neighbours
  const seen = new Set();
  const edges = [];
  nodes.forEach((p, i) => {
    nodes
      .map((q, j) => ({ j, d: p.distanceToSquared(q) }))
      .filter((o) => o.j !== i)
      .sort((x, y) => x.d - y.d)
      .slice(0, 3)
      .forEach(({ j }) => {
        const key = i < j ? `${i}-${j}` : `${j}-${i}`;
        if (!seen.has(key)) {
          seen.add(key);
          edges.push([i, j]);
        }
      });
  });

  const a = new Float32Array(n * 3);
  const b = new Float32Array(n * 3);
  const u = new Float32Array(n);
  const speed = new Float32Array(n);
  const nodeCount = Math.floor(n * 0.16);
  for (let i = 0; i < n; i++) {
    const k = i * 3;
    if (i < nodeCount) {
      // a dense, bright soma around each neuron
      const p = nodes[i % nodes.length];
      const r = 0.07 * Math.random() ** 2;
      const v = new THREE.Vector3(Math.random() - 0.5, Math.random() - 0.5, Math.random() - 0.5).normalize().multiplyScalar(r);
      a[k] = b[k] = p.x + v.x;
      a[k + 1] = b[k + 1] = p.y + v.y;
      a[k + 2] = b[k + 2] = p.z + v.z;
    } else {
      // a signal on its way along a synapse
      const [i0, i1] = edges[Math.floor(Math.random() * edges.length)];
      const flip = Math.random() < 0.5;
      const p = nodes[flip ? i1 : i0];
      const q = nodes[flip ? i0 : i1];
      const j = 0.012;
      a[k] = p.x + (Math.random() - 0.5) * j;
      a[k + 1] = p.y + (Math.random() - 0.5) * j;
      a[k + 2] = p.z + (Math.random() - 0.5) * j;
      b[k] = q.x + (Math.random() - 0.5) * j;
      b[k + 1] = q.y + (Math.random() - 0.5) * j;
      b[k + 2] = q.z + (Math.random() - 0.5) * j;
      u[i] = Math.random();
      speed[i] = (0.12 + Math.random() * 0.28) / Math.max(0.3, p.distanceTo(q));
    }
  }
  const lines = new Float32Array(edges.length * 6);
  edges.forEach(([i0, i1], e) => {
    lines.set([nodes[i0].x, nodes[i0].y, nodes[i0].z, nodes[i1].x, nodes[i1].y, nodes[i1].z], e * 6);
  });
  const somas = new Float32Array(nodes.length * 3);
  nodes.forEach((p, i) => somas.set([p.x, p.y, p.z], i * 3));
  return { neural: true, a, b, u, speed, nodeCount, lines, somas };
}

/** Double helix: two strands and the rungs between them. */
export function helixForm(n) {
  const out = new Float32Array(n * 3);
  const turns = 2.2;
  const height = 3.2;
  const radius = 0.62;
  for (let i = 0; i < n; i++) {
    const u = Math.random();
    const a = u * turns * Math.PI * 2;
    const y = (u - 0.5) * height;
    const kind = Math.random();
    let x;
    let z;
    if (kind < 0.78) {
      // strands
      const phase = kind < 0.39 ? 0 : Math.PI;
      const j = 0.05;
      x = Math.cos(a + phase) * radius + (Math.random() - 0.5) * j;
      z = Math.sin(a + phase) * radius + (Math.random() - 0.5) * j;
    } else {
      // rungs, at regular steps
      const step = Math.round(u * 26) / 26;
      const ar = step * turns * Math.PI * 2;
      const t = Math.random() * 2 - 1;
      x = Math.cos(ar) * radius * t;
      z = Math.sin(ar) * radius * t;
      out[i * 3 + 1] = (step - 0.5) * height;
      out[i * 3] = x;
      out[i * 3 + 2] = z;
      continue;
    }
    out[i * 3] = x;
    out[i * 3 + 1] = y;
    out[i * 3 + 2] = z;
  }
  return out;
}

/** Rasterise text and scatter the cloud over its ink. */
export function textForm(n, text, font, width) {
  const c = document.createElement('canvas');
  c.width = 1024;
  c.height = 512;
  const g = c.getContext('2d');
  g.fillStyle = '#fff';
  g.font = font;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(text, 512, 270);
  const data = g.getImageData(0, 0, 1024, 512).data;
  const ink = [];
  let minX = 1024;
  let maxX = 0;
  for (let y = 0; y < 512; y += 2) {
    for (let x = 0; x < 1024; x += 2) {
      if (data[(y * 1024 + x) * 4 + 3] > 140) {
        ink.push(x, y);
        if (x < minX) minX = x;
        if (x > maxX) maxX = x;
      }
    }
  }
  const out = new Float32Array(n * 3);
  if (!ink.length) return sphereForm(n);
  const s = width / Math.max(1, maxX - minX);
  const cx = (minX + maxX) / 2;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(Math.random() * (ink.length / 2)) * 2;
    out[i * 3] = (ink[k] - cx + Math.random() * 2) * s;
    out[i * 3 + 1] = -(ink[k + 1] - 270 + Math.random() * 2) * s;
    out[i * 3 + 2] = (Math.random() - 0.5) * 0.35;
  }
  return out;
}


/** Colour emoji rasterised and sampled with their own pixel colours (dark pixels vanish under additive light). */
export function emojiForm(n, emoji, width = 2.8) {
  const S = 512;
  const c = document.createElement('canvas');
  c.width = c.height = S;
  const g = c.getContext('2d', { willReadFrequently: true });
  g.font = `380px "Segoe UI Emoji", "Apple Color Emoji", "Noto Color Emoji", sans-serif`;
  g.textAlign = 'center';
  g.textBaseline = 'middle';
  g.fillText(emoji, S / 2, S / 2 + 20);
  const d = g.getImageData(0, 0, S, S).data;
  const px = [];
  for (let y = 0; y < S; y += 2) {
    for (let x = 0; x < S; x += 2) {
      const k = (y * S + x) * 4;
      if (d[k + 3] > 140) px.push(x, y, d[k], d[k + 1], d[k + 2]);
    }
  }
  const pos = new Float32Array(n * 3);
  const col = new Float32Array(n * 3);
  if (!px.length) return null;
  const s = width / 380;
  for (let i = 0; i < n; i++) {
    const k = Math.floor(Math.random() * (px.length / 5)) * 5;
    pos[i * 3] = (px[k] - S / 2 + Math.random() * 2) * s;
    pos[i * 3 + 1] = -(px[k + 1] - S / 2 - 20 + Math.random() * 2) * s;
    pos[i * 3 + 2] = (Math.random() - 0.5) * 0.3;
    col[i * 3] = Math.min(1, (px[k + 2] / 255) * 1.1);
    col[i * 3 + 1] = Math.min(1, (px[k + 3] / 255) * 1.1);
    col[i * 3 + 2] = Math.min(1, (px[k + 4] / 255) * 1.1);
  }
  return { pos, col };
}

/**
 * One cloud, many forms. Particles spring toward the current form, the pointer parts them,
 * a click bursts them into the next form. With `secrets`, words typed on the page
 * (see gallery.jsx) borrow the cloud for a few seconds as a colour emoji.
 */
export function Cloud({
  count, arcade, reduceMotion, onHit, buildForms, cycle = 5.5, secrets = false,
  size = 0.065, hitRadius = 1.8, baseY = 0, sway = 0.38,
}) {
  const group = useRef();
  const points = useRef();
  const synapses = useRef();
  const halos = useRef();
  const hitPlane = useMemo(() => new THREE.Plane(new THREE.Vector3(0, 0, 1), 0), []);
  const hit = useMemo(() => new THREE.Vector3(), []);
  const local = useMemo(() => new THREE.Vector3(), []);
  const map = useMemo(softDot, []);
  const [hovered, setHovered] = useState(false);
  const state = useRef({ form: 0, since: 0 });
  const special = useRef(null);
  const emojiCache = useRef({});
  // only part the cloud while the pointer is really over the canvas
  // (until then R3F reports it at the centre, which would carve a permanent hole)
  const inside = useRef(false);
  const gl = useThree((st) => st.gl);
  useEffect(() => {
    const el = gl.domElement;
    const enter = () => {
      inside.current = true;
    };
    const leave = () => {
      inside.current = false;
    };
    el.addEventListener('pointermove', enter);
    el.addEventListener('pointerleave', leave);
    el.addEventListener('pointercancel', leave);
    return () => {
      el.removeEventListener('pointermove', enter);
      el.removeEventListener('pointerleave', leave);
      el.removeEventListener('pointercancel', leave);
    };
  }, [gl]);

  const forms = useMemo(() => buildForms(count), [buildForms, count]);
  const neural = forms.find((f) => f.neural);

  const { positions, velocity, delays, seeds, colors } = useMemo(() => {
    const p = new Float32Array(count * 3);
    for (let i = 0; i < count * 3; i++) p[i] = (Math.random() - 0.5) * 9; // begins as scattered dust
    const d = new Float32Array(count);
    const s = new Float32Array(count);
    for (let i = 0; i < count; i++) {
      d[i] = Math.random() * 0.9;
      s[i] = Math.random() * 100;
    }
    return { positions: p, velocity: new Float32Array(count * 3), delays: d, seeds: s, colors: new Float32Array(count * 3) };
  }, [count]);

  // palette: mostly lamp cyan, a share of reflected purple, a few white sparks; neurons burn hotter
  const applyPalette = useCallback(() => {
    const white = new THREE.Color('#ffffff');
    const nodeCount = neural ? neural.nodeCount : 0;
    for (let i = 0; i < count; i++) {
      const r = (seeds[i] * 7.31) % 1;
      let c;
      if (i < nodeCount) c = r < 0.45 ? white : arcade ? PURPLE : CYAN;
      else if (arcade) c = r < 0.8 ? PURPLE : r < 0.92 ? CYAN : white;
      else c = r < 0.74 ? CYAN : r < 0.92 ? PURPLE : white;
      colors[i * 3] = c.r;
      colors[i * 3 + 1] = c.g;
      colors[i * 3 + 2] = c.b;
    }
    if (points.current) points.current.geometry.attributes.color.needsUpdate = true;
  }, [arcade, count, colors, seeds, neural]);

  useEffect(() => {
    if (!special.current) applyPalette();
  }, [applyPalette]);

  useEffect(() => {
    document.body.style.cursor = hovered ? 'var(--cursor-hand)' : '';
    return () => {
      document.body.style.cursor = '';
    };
  }, [hovered]);

  const burst = useCallback(
    (strength = 1) => {
      for (let i = 0; i < count; i++) {
        const k = i * 3;
        const len = Math.hypot(positions[k], positions[k + 1], positions[k + 2]) || 1;
        const f = (0.6 + Math.random() * 0.9) * strength;
        velocity[k] += (positions[k] / len) * f;
        velocity[k + 1] += (positions[k + 1] / len) * f;
        velocity[k + 2] += (positions[k + 2] / len) * f;
      }
    },
    [count, positions, velocity],
  );

  const next = (withBurst) => {
    const st = state.current;
    st.form = (st.form + 1) % forms.length;
    st.since = 0;
    if (withBurst) burst();
  };

  useEffect(() => {
    if (!secrets) return undefined;
    const onSecret = (e) => {
      const emoji = e.detail?.emoji;
      if (!emoji) return;
      if (!emojiCache.current[emoji]) emojiCache.current[emoji] = emojiForm(count, emoji);
      const form = emojiCache.current[emoji];
      if (!form) return;
      special.current = { ...form, since: 0 };
      colors.set(form.col);
      if (points.current) points.current.geometry.attributes.color.needsUpdate = true;
      state.current.since = 0;
      if (!reduceMotion) burst(0.8);
    };
    window.addEventListener('site:secret', onSecret);
    return () => window.removeEventListener('site:secret', onSecret);
  }, [secrets, count, colors, burst, reduceMotion]);

  useFrame(({ clock, raycaster, pointer, camera }, delta) => {
    const g = group.current;
    if (!g || !points.current) return;
    const dt = Math.min(delta, 1 / 30);
    const t = clock.elapsedTime;
    const st = state.current;
    st.since += dt;
    const sp = special.current;
    if (sp) {
      sp.since += dt;
      if (sp.since > 8) {
        special.current = null;
        applyPalette();
        next(false);
      }
    } else if (cycle && st.since > cycle && !reduceMotion) {
      next(false);
    }

    // gentle sway keeps the text forms facing the visitor
    g.rotation.y = Math.sin(t * 0.35) * (reduceMotion ? sway * 0.3 : sway) + (arcade ? t * 0.8 : 0);
    g.position.y = baseY + Math.sin(t / 1.6) * 0.06;

    // where the pointer meets the cloud's plane, in the cloud's own space
    raycaster.setFromCamera(pointer, camera);
    hitPlane.constant = -g.getWorldPosition(local).z;
    const has = inside.current && raycaster.ray.intersectPlane(hitPlane, hit);
    if (has) g.worldToLocal(local.copy(hit));

    const target = special.current ? special.current.pos : forms[st.form];
    const live = !special.current && target.neural;
    const lineTarget = live && st.since > 0.8;
    if (synapses.current) {
      const m = synapses.current.material;
      m.opacity = THREE.MathUtils.damp(m.opacity, lineTarget ? 0.22 : 0, 4, dt);
      m.color.lerp(arcade ? PURPLE : CYAN, 0.08);
      synapses.current.visible = m.opacity > 0.005;
    }
    if (halos.current) {
      const m = halos.current.material;
      m.opacity = THREE.MathUtils.damp(m.opacity, live && st.since > 0.6 ? 0.85 : 0, 4, dt);
      m.size = 0.2 + Math.sin(t * 2.1) * 0.025;
      m.color.lerp(arcade ? PURPLE : CYAN, 0.08);
      halos.current.visible = m.opacity > 0.005;
    }

    const pull = reduceMotion ? 3 : 5.5;
    const damping = Math.exp(-3.4 * dt);
    for (let i = 0; i < count; i++) {
      const k = i * 3;
      const ready = st.since > delays[i];
      const sd = seeds[i];
      let bx;
      let by;
      let bz;
      let wobble = 0.025;
      let signal = false;
      if (live) {
        signal = target.speed[i] !== 0;
        const fr = signal ? (((target.u[i] + t * target.speed[i]) % 1) + 1) % 1 : 0;
        const A = target.a;
        const B = target.b;
        bx = A[k] + (B[k] - A[k]) * fr;
        by = A[k + 1] + (B[k + 1] - A[k + 1]) * fr;
        bz = A[k + 2] + (B[k + 2] - A[k + 2]) * fr;
        wobble = signal ? 0.004 : 0.012;
      } else {
        bx = target[k];
        by = target[k + 1];
        bz = target[k + 2];
      }
      const tx = bx + Math.sin(t * 0.7 + sd) * wobble;
      const ty = by + Math.cos(t * 0.6 + sd) * wobble;
      const tz = bz + Math.sin(t * 0.5 + sd * 2) * wobble;
      // signals ride their synapse tightly; everything else settles softly
      const kf = ready ? (signal ? pull * 2.2 : pull) : 0.25;
      velocity[k] += (tx - positions[k]) * kf * dt;
      velocity[k + 1] += (ty - positions[k + 1]) * kf * dt;
      velocity[k + 2] += (tz - positions[k + 2]) * kf * dt;
      if (has) {
        // the pointer parts the cloud like a hand through smoke
        const dx = positions[k] - local.x;
        const dy = positions[k + 1] - local.y;
        const d2 = dx * dx + dy * dy;
        if (d2 < 0.36) {
          const d = Math.sqrt(d2) || 0.001;
          const f = (0.6 - d) * 22 * dt;
          velocity[k] += (dx / d) * f;
          velocity[k + 1] += (dy / d) * f;
          velocity[k + 2] += f * 0.6 * (sd % 1 > 0.5 ? 1 : -1);
        }
      }
      velocity[k] *= damping;
      velocity[k + 1] *= damping;
      velocity[k + 2] *= damping;
      positions[k] += velocity[k] * dt * 4;
      positions[k + 1] += velocity[k + 1] * dt * 4;
      positions[k + 2] += velocity[k + 2] * dt * 4;
    }
    points.current.geometry.attributes.position.needsUpdate = true;
  });

  const handleClick = (e) => {
    e.stopPropagation();
    onHit?.();
    if (special.current) {
      special.current = null;
      applyPalette();
    }
    next(!reduceMotion);
  };

  return (
    <group ref={group} position={[0, baseY, 0]}>
      <points ref={points}>
        <bufferGeometry>
          <bufferAttribute attach="attributes-position" count={count} array={positions} itemSize={3} />
          <bufferAttribute attach="attributes-color" count={count} array={colors} itemSize={3} />
        </bufferGeometry>
        <pointsMaterial map={map} size={size} sizeAttenuation vertexColors transparent opacity={0.95} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
      </points>
      {neural && (
        <>
          <lineSegments ref={synapses}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={neural.lines.length / 3} array={neural.lines} itemSize={3} />
            </bufferGeometry>
            <lineBasicMaterial color="#4EC9D1" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </lineSegments>
          <points ref={halos}>
            <bufferGeometry>
              <bufferAttribute attach="attributes-position" count={neural.somas.length / 3} array={neural.somas} itemSize={3} />
            </bufferGeometry>
            <pointsMaterial map={map} size={0.2} sizeAttenuation color="#4EC9D1" transparent opacity={0} depthWrite={false} blending={THREE.AdditiveBlending} toneMapped={false} />
          </points>
        </>
      )}
      {/* invisible hit area: clicks and hover anywhere on the cloud */}
      <mesh onClick={handleClick} onPointerOver={() => setHovered(true)} onPointerOut={() => setHovered(false)}>
        <sphereGeometry args={[hitRadius, 16, 16]} />
        <meshBasicMaterial transparent opacity={0} depthWrite={false} />
      </mesh>
    </group>
  );
}
