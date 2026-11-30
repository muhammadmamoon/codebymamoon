'use client';

import { useEffect, useMemo, useRef } from 'react';
import { Canvas, useFrame, useThree } from '@react-three/fiber';
import * as THREE from 'three';

/* ------------------------------------------------------------------ */
/* Glyph wireframes: 2D polylines extruded into front/back edges + depth */
/* ------------------------------------------------------------------ */

type Poly = [number, number][];
const G: Record<string, Poly[]> = {
  lt: [[[0.42, 0.62], [-0.42, 0], [0.42, -0.62]]],
  gt: [[[-0.42, 0.62], [0.42, 0], [-0.42, -0.62]]],
  slash: [[[0.26, 0.74], [-0.26, -0.74]]],
  lbrace: [[[0.34, 0.82], [0.1, 0.82], [0, 0.72], [0, 0.16], [-0.16, 0], [0, -0.16], [0, -0.72], [0.1, -0.82], [0.34, -0.82]]],
  rbrace: [[[-0.34, 0.82], [-0.1, 0.82], [0, 0.72], [0, 0.16], [0.16, 0], [0, -0.16], [0, -0.72], [-0.1, -0.82], [-0.34, -0.82]]],
  m: [[[-0.62, -0.72], [-0.62, 0.72], [0, 0.02], [0.62, 0.72], [0.62, -0.72]]],
};

function shift(polys: Poly[], dx: number): Poly[] {
  return polys.map((p) => p.map(([x, y]) => [x + dx, y] as [number, number]));
}

const SYMBOLS: Record<string, Poly[]> = {
  code: [...shift(G.lt, -0.95), ...G.slash, ...shift(G.gt, 0.95)], // </>
  braces: [...shift(G.lbrace, -0.72), ...shift(G.rbrace, 0.72)], // { }
  monogram: G.m, // M
};

const WHITE = new THREE.Color('#EDEDED');
const RED = new THREE.Color('#FF2D2D');
const GREY = new THREE.Color('#5a5a63');

/** Builds LineSegments geometry: front outline (light), back outline (red rim), and depth connectors. */
function glyphGeometry(polys: Poly[], depth = 0.32) {
  const pos: number[] = [];
  const col: number[] = [];
  const push = (a: THREE.Vector3, b: THREE.Vector3, ca: THREE.Color, cb: THREE.Color) => {
    pos.push(a.x, a.y, a.z, b.x, b.y, b.z);
    col.push(ca.r, ca.g, ca.b, cb.r, cb.g, cb.b);
  };
  const z = depth / 2;
  for (const poly of polys) {
    for (let i = 0; i < poly.length; i++) {
      const [x, y] = poly[i];
      const f = new THREE.Vector3(x, y, z);
      const b = new THREE.Vector3(x, y, -z);
      push(f, b, GREY, RED); // depth connector fades into the red rim
      if (i < poly.length - 1) {
        const [x2, y2] = poly[i + 1];
        push(f, new THREE.Vector3(x2, y2, z), WHITE, WHITE);
        push(b, new THREE.Vector3(x2, y2, -z), RED, RED);
      }
    }
  }
  const g = new THREE.BufferGeometry();
  g.setAttribute('position', new THREE.Float32BufferAttribute(pos, 3));
  g.setAttribute('color', new THREE.Float32BufferAttribute(col, 3));
  return g;
}

/* ------------------------------------------------------------------ */
/* Floating object helper                                               */
/* ------------------------------------------------------------------ */

type FloatSpec = { pos: [number, number, number]; rot: [number, number, number]; speed: number; amp: number; phase: number; scale: number };

function useFloat(spec: FloatSpec) {
  const ref = useRef<THREE.Object3D>(null);
  useFrame(({ clock }) => {
    const o = ref.current;
    if (!o) return;
    const t = clock.elapsedTime * spec.speed + spec.phase;
    o.position.y = spec.pos[1] + Math.sin(t) * spec.amp;
    o.position.x = spec.pos[0] + Math.cos(t * 0.7) * spec.amp * 0.4;
    o.rotation.x = spec.rot[0] + Math.sin(t * 0.6) * 0.25;
    o.rotation.y = spec.rot[1] + t * 0.18;
    o.rotation.z = spec.rot[2] + Math.cos(t * 0.5) * 0.08;
  });
  return ref;
}

function Glyph({ name, spec }: { name: keyof typeof SYMBOLS; spec: FloatSpec }) {
  const ref = useFloat(spec);
  const geo = useMemo(() => glyphGeometry(SYMBOLS[name]), [name]);
  const mat = useMemo(() => new THREE.LineBasicMaterial({ vertexColors: true, transparent: true, opacity: 0.95 }), []);
  useEffect(() => () => {
    geo.dispose();
    mat.dispose();
  }, [geo, mat]);
  return <lineSegments ref={ref as React.MutableRefObject<THREE.LineSegments>} geometry={geo} material={mat} position={spec.pos} scale={spec.scale} />;
}

function Polyhedron({ kind, spec }: { kind: 'ico' | 'oct' | 'dod'; spec: FloatSpec }) {
  const ref = useFloat(spec);
  const { geo, edges, solid, line } = useMemo(() => {
    const geo =
      kind === 'ico' ? new THREE.IcosahedronGeometry(0.7, 0) : kind === 'oct' ? new THREE.OctahedronGeometry(0.7, 0) : new THREE.DodecahedronGeometry(0.7, 0);
    return {
      geo,
      edges: new THREE.EdgesGeometry(geo),
      solid: new THREE.MeshStandardMaterial({ color: '#0c0c0f', roughness: 0.35, metalness: 0.75, flatShading: true }),
      line: new THREE.LineBasicMaterial({ color: '#6b6b75', transparent: true, opacity: 0.7 }),
    };
  }, [kind]);
  useEffect(() => () => {
    geo.dispose();
    edges.dispose();
    solid.dispose();
    line.dispose();
  }, [geo, edges, solid, line]);
  return (
    <group ref={ref as React.MutableRefObject<THREE.Group>} position={spec.pos} scale={spec.scale}>
      <mesh geometry={geo} material={solid} />
      <lineSegments geometry={edges} material={line} scale={1.002} />
    </group>
  );
}

/* ------------------------------------------------------------------ */
/* Particles                                                            */
/* ------------------------------------------------------------------ */

function Particles({ count = 650 }) {
  const ref = useRef<THREE.Points>(null);
  const { geo, mat } = useMemo(() => {
    const pos = new Float32Array(count * 3);
    const col = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 22;
      pos[i * 3 + 1] = (Math.random() - 0.5) * 12;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 14 - 3;
      const c = Math.random() < 0.07 ? RED : new THREE.Color().setScalar(0.35 + Math.random() * 0.4);
      col.set([c.r, c.g, c.b], i * 3);
    }
    const geo = new THREE.BufferGeometry();
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    geo.setAttribute('color', new THREE.BufferAttribute(col, 3));
    const mat = new THREE.PointsMaterial({ size: 0.035, vertexColors: true, transparent: true, opacity: 0.8, sizeAttenuation: true, depthWrite: false });
    return { geo, mat };
  }, [count]);
  useEffect(() => () => {
    geo.dispose();
    mat.dispose();
  }, [geo, mat]);
  useFrame((_, dt) => {
    if (ref.current) {
      ref.current.rotation.y += dt * 0.012;
      ref.current.position.z = (ref.current.position.z + dt * 0.08) % 2;
    }
  });
  return <points ref={ref} geometry={geo} material={mat} />;
}

/* ------------------------------------------------------------------ */
/* Film grain: a screen-space plane in front of the camera (no post-processing pass) */
/* ------------------------------------------------------------------ */

function Grain() {
  const mat = useMemo(
    () =>
      new THREE.ShaderMaterial({
        transparent: true,
        depthTest: false,
        depthWrite: false,
        uniforms: { uTime: { value: 0 } },
        vertexShader: 'varying vec2 vUv; void main(){ vUv = uv; gl_Position = vec4(position.xy, 0.0, 1.0); }',
        fragmentShader: `
          varying vec2 vUv; uniform float uTime;
          float h(vec2 p){ return fract(sin(dot(p, vec2(12.9898,78.233)) + uTime) * 43758.5453); }
          void main(){
            float n = h(floor(gl_FragCoord.xy));
            float v = smoothstep(0.95, 0.25, distance(vUv, vec2(0.6, 0.5)));
            gl_FragColor = vec4(vec3(n * 0.14), 0.05 + (1.0 - v) * 0.32);
          }`,
      }),
    [],
  );
  const geo = useMemo(() => new THREE.PlaneGeometry(2, 2), []);
  useEffect(() => () => {
    geo.dispose();
    mat.dispose();
  }, [geo, mat]);
  useFrame(({ clock }) => {
    mat.uniforms.uTime.value = Math.floor(clock.elapsedTime * 24) * 0.37; // 24fps grain
  });
  return <mesh geometry={geo} material={mat} renderOrder={999} frustumCulled={false} />;
}

/* ------------------------------------------------------------------ */
/* Scene                                                                */
/* ------------------------------------------------------------------ */

function Rig({ children }: { children: React.ReactNode }) {
  const group = useRef<THREE.Group>(null);
  const { viewport } = useThree();
  const offsetX = viewport.aspect > 1.35 ? viewport.width * 0.2 : viewport.width * 0.12;
  useFrame(({ pointer }, dt) => {
    const g = group.current;
    if (!g) return;
    const k = 1 - Math.pow(0.04, dt); // frame-rate independent easing
    g.rotation.y += (pointer.x * 0.28 - g.rotation.y) * k;
    g.rotation.x += (-pointer.y * 0.18 - g.rotation.x) * k;
    g.position.x += (offsetX + pointer.x * 0.35 - g.position.x) * k;
  });
  return <group ref={group}>{children}</group>;
}

const S = (pos: [number, number, number], scale: number, speed: number, phase: number, amp = 0.22, rot: [number, number, number] = [0, 0, 0]): FloatSpec => ({
  pos,
  scale,
  speed,
  phase,
  amp,
  rot,
});

function Scene() {
  return (
    <>
      <ambientLight intensity={0.15} />
      <directionalLight position={[-4, 3, 6]} intensity={0.55} color="#d8d8e0" />
      {/* Red rim light from behind-right */}
      <pointLight position={[4.5, 1.5, -3]} intensity={60} distance={18} color="#FF2D2D" />
      <pointLight position={[-3, -2, -4]} intensity={18} distance={14} color="#FF2D2D" />
      <Rig>
        <Glyph name="code" spec={S([0.4, 0.9, 0.6], 1.1, 0.5, 0, 0.18, [0.1, -0.3, 0])} />
        <Glyph name="braces" spec={S([-1.7, -1.2, -0.8], 1.0, 0.42, 1.7, 0.24, [0, 0.15, 0])} />
        <Glyph name="monogram" spec={S([2.3, -0.9, -0.4], 0.8, 0.46, 3.1, 0.2, [0, -0.5, 0.05])} />
        <Polyhedron kind="ico" spec={S([-1.4, 1.6, -2.6], 0.9, 0.3, 0.6, 0.25)} />
        <Polyhedron kind="oct" spec={S([1.7, 2.1, -3.6], 0.65, 0.36, 2.2, 0.2)} />
        <Polyhedron kind="dod" spec={S([0.6, -2.3, -2.2], 0.6, 0.33, 4.2, 0.18)} />
        <Polyhedron kind="ico" spec={S([3.6, 0.6, -5.5], 0.5, 0.28, 5.0, 0.22)} />
      </Rig>
      <Particles />
      <Grain />
    </>
  );
}

/** Full-mode hero backdrop. Pauses off-screen / in hidden tabs; R3F disposes the renderer on unmount. */
export default function HeroScene({ onReady }: { onReady?: () => void }) {
  const wrap = useRef<HTMLDivElement>(null);
  const frameloop = useRef<'always' | 'never'>('always');
  const setLoop = useRef<((v: 'always' | 'never') => void) | null>(null);

  useEffect(() => {
    const el = wrap.current;
    if (!el) return;
    let onScreen = true;
    const apply = () => setLoop.current?.(onScreen && !document.hidden ? 'always' : 'never');
    const io = new IntersectionObserver(([e]) => {
      onScreen = e.isIntersecting;
      apply();
    });
    io.observe(el);
    document.addEventListener('visibilitychange', apply);
    return () => {
      io.disconnect();
      document.removeEventListener('visibilitychange', apply);
    };
  }, []);

  return (
    <div ref={wrap} className="absolute inset-0">
      <Canvas
        dpr={[1, 1.5]}
        frameloop={frameloop.current}
        camera={{ position: [0, 0, 9], fov: 40, near: 0.1, far: 60 }}
        gl={{ antialias: true, alpha: true, powerPreference: 'high-performance' }}
        onCreated={(state) => {
          setLoop.current = (v) => state.setFrameloop(v);
          state.gl.setClearColor(0x000000, 0);
          requestAnimationFrame(() => onReady?.());
        }}
      >
        <Scene />
      </Canvas>
    </div>
  );
}
