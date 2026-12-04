"use client";

import { useEffect, useMemo, useRef } from "react";
import { useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { registerFinder } from "@/lib/pick";
import { mulberry32 } from "@/lib/rand";
import { pointer, store } from "@/lib/store";
import { ZONE_H, zoneY } from "./config";
import { glowU, sstep, sunU, timeU } from "./fx";

type Props = {
  file: string; // name in public/creatures, without extension
  mode: "alpha" | "additive"; // cut-outs are blended normally, glowing animals additively
  zone: number;
  count: number;
  height?: number; // world height of one sprite (jellies and other tall animals)
  length?: number; // world width of one sprite; wins over height, so long fish keep their proportions
  speed: number;
  rx: number;
  rz: number;
  cx?: number;
  cz?: number;
  spreadY: number;
  spreadA?: number;
  dir?: 1 | -1;
  seed?: number;
  flip?: boolean; // mirror the picture when the animal turns around (swimmers)
  pulse?: number; // gentle squash and stretch (jellyfish)
  fixed?: boolean; // keep to the spreadY band instead of roaming the whole zone (used near the surface)
};

// how far from the middle of a zone a roaming animal may be, so every scroll position has company
const ROAM = ZONE_H / 2 - 3;

// one flat, finely cut plane shared by every school: the tail bends along its length
const PLANE = new THREE.PlaneGeometry(1, 1, 24, 1);
// how close the cursor has to be, and how far a fish slides away, in world units
const SHY_RADIUS = 3.4;
const SHY_PUSH = 2.6;
const clamp = (x: number, a: number, b: number) => Math.min(b, Math.max(a, x));

/**
 * Photographic animals as flat pictures that float through the scene.
 * They always face the camera, so the pictures should be shot side-on (swimmers)
 * or front-on (jellyfish).
 */
export function SpriteSchool(p: Props) {
  const ref = useRef<THREE.InstancedMesh>(null);
  const url = `/creatures/${p.file}.webp`;
  const texture = useLoader(THREE.TextureLoader, url);

  const { material, items, aspect } = useMemo(() => {
    texture.colorSpace = THREE.SRGBColorSpace;
    // the pictures are drawn close to their real size, so skipping mipmaps saves a third of the memory
    texture.generateMipmaps = false;
    texture.minFilter = THREE.LinearFilter;
    const img = texture.image as { width: number; height: number };
    const aspect = img.width / img.height;
    const swimmer = p.flip !== false;

    const r = mulberry32(p.seed ?? 1);
    // the zone is tall, so roaming animals are multiplied to keep it from feeling empty
    const big = (p.length ?? 0) > 6;
    const mult = p.fixed ? 1 : p.zone === 0 ? 1.6 : big ? 2 : 2.5;
    const total = p.fixed ? p.count : Math.max(2, Math.ceil(p.count * mult));
    // schools start bunched together and keep a similar pace, singles are spread right across
    const school = total > 3;
    const spread = school ? Math.min(1, Math.max(p.spreadA ?? 0.5, 3) / (Math.PI * 2)) : 1;
    const items = Array.from({ length: total }, () => {
      const s = 0.85 + r() * 0.3;
      const z = (p.cz ?? -2) + (r() - 0.5) * p.rz * 1.2;
      // half the width of the view at that distance, so animals leave and enter just outside the screen
      const halfW = 0.52 * (10 - z) * 2.3;
      const wlen = (p.length ?? (p.height ?? 1) * aspect) * s;
      return {
        x0: 0.5 + (r() - 0.5) * spread,
        L: 2 * (halfW + wlen / 2 + 1),
        z,
        dy: (r() - 0.5) * 2 * (p.fixed ? p.spreadY : ROAM),
        sp: school ? 0.93 + r() * 0.14 : 0.8 + r() * 0.45,
        s,
        bob: r() * Math.PI * 2,
      };
    });

    const additive = p.mode === "additive";
    const material = new THREE.MeshBasicMaterial({
      map: texture,
      transparent: true,
      depthWrite: false,
      side: THREE.DoubleSide,
      alphaTest: additive ? 0 : 0.02,
      blending: additive ? THREE.AdditiveBlending : THREE.NormalBlending,
      // no fog on pictures: in the deep zones it turned every animal into the colour of the water
    });
    // bend the flat picture like a swimming body: the tail swings, the head hardly moves
    material.onBeforeCompile = (shader) => {
      shader.uniforms.uTime = timeU;
      shader.uniforms.uAmp = { value: swimmer ? Math.min(0.32, 0.055 * aspect) : 0 };
      shader.uniforms.uFreq = { value: 3.2 + p.speed * 14 };
      shader.vertexShader =
        "uniform float uTime;\nuniform float uAmp;\nuniform float uFreq;\n" +
        shader.vertexShader.replace(
          "#include <begin_vertex>",
          /* glsl */ `
          vec3 transformed = vec3(position);
          #ifdef USE_INSTANCING
            float ph = instanceMatrix[3].x * 0.37 + instanceMatrix[3].y * 0.61;
          #else
            float ph = 0.0;
          #endif
          float tail = smoothstep(0.2, -0.5, position.x);
          transformed.y += sin(uTime * uFreq + ph - position.x * 6.0) * uAmp * tail;
          `,
        );
    };
    return { material, items, aspect };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const o = useMemo(() => new THREE.Object3D(), []);
  const camera = useThree((st) => st.camera);
  // where every picture was drawn last frame: x, y, z, width, height. Only read when someone taps.
  const spots = useMemo(() => new Float32Array(items.length * 5), [items.length]);

  useEffect(() => {
    const centre = new THREE.Vector3();
    const edge = new THREE.Vector3();
    return registerFinder((nx, ny) => {
      let best: { file: string; depth: number } | null = null;
      for (let i = 0; i < items.length; i++) {
        const k = i * 5;
        centre.set(spots[k], spots[k + 1], spots[k + 2]).project(camera);
        if (centre.z > 1 || Math.abs(centre.x) > 1.3 || Math.abs(centre.y) > 1.3) continue;
        edge.set(spots[k] + spots[k + 3] / 2, spots[k + 1] + spots[k + 4] / 2, spots[k + 2]).project(camera);
        // a little generous, and never smaller than a fingertip
        const hx = Math.max(0.06, Math.abs(edge.x - centre.x) * 1.1);
        const hy = Math.max(0.06, Math.abs(edge.y - centre.y) * 1.1);
        if (Math.abs(nx - centre.x) > hx || Math.abs(ny - centre.y) > hy) continue;
        const depth = -spots[k + 2];
        if (!best || depth < best.depth) best = { file: p.file, depth };
      }
      return best;
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [items, spots, camera]);

  // small fish are shy: they slide out of the way of the cursor or a finger
  const shy = !p.pulse && p.flip !== false && !p.file.startsWith("legend") && (p.length ?? 99) < 3.6;
  const away = useMemo(() => new Float32Array(items.length * 2), [items.length]);
  const ray = useMemo(() => new THREE.Vector3(), []);

  useFrame((_, delta) => {
    const mesh = ref.current;
    if (!mesh) return;
    const t = timeU.value;
    const dir = p.dir ?? 1;
    const cy = zoneY(p.zone);
    const swimmer = p.flip !== false;
    const pace = p.speed * p.rx * 1.4; // world units per second

    // pictures are unlit, so dim them by hand as the light goes away
    if (p.mode === "alpha") {
      // dimmer as the light goes, but never so dark that they vanish against the water
      const b = Math.min(1, 0.55 + 0.45 * sunU.value + 0.2 * sstep(1.0, 2.4, store.current));
      material.color.setScalar(b);
    } else {
      material.color.setScalar(0.35 + 0.65 * Math.max(glowU.value, 0.4));
    }

    // the cursor as a point in the world, at the depth of each fish
    const nearby = shy && pointer.seen && performance.now() - pointer.last < 2500 && !store.reduced;
    if (nearby) ray.set(pointer.x, pointer.y, 0.5).unproject(camera).sub(camera.position).normalize();
    const settle = 1 - Math.exp(-Math.min(delta, 0.1) * 4);

    for (let i = 0; i < items.length; i++) {
      const f = items[i];
      const squash = p.pulse ? 1 + p.pulse * Math.sin(t * 1.6 + f.bob) : 1;
      const h = (p.length ? p.length / aspect : (p.height ?? 1)) * f.s;

      // always swimming the same way: out of one side of the screen, back in from the other
      const travelled = f.x0 * f.L + dir * pace * f.sp * t;
      const x = (((travelled % f.L) + f.L) % f.L) - f.L / 2;

      // a lazy rise and fall, with the nose following the climb
      const y = cy + f.dy + Math.sin(t * 0.45 + f.bob) * 0.9 + Math.sin(t * 0.8 + f.bob * 2) * 0.3;
      const vy = 0.9 * 0.45 * Math.cos(t * 0.45 + f.bob) + 0.3 * 0.8 * Math.cos(t * 0.8 + f.bob * 2);
      const lean = swimmer ? clamp(vy * 0.2, -0.2, 0.2) * dir : 0;

      let px = (p.cx ?? 0) + x;
      let py = y;
      if (shy) {
        let tx = 0;
        let ty = 0;
        if (nearby) {
          const k = (f.z - camera.position.z) / ray.z;
          const dx = px - (camera.position.x + ray.x * k);
          const dy = py - (camera.position.y + ray.y * k);
          const d = Math.hypot(dx, dy) || 0.001;
          if (d < SHY_RADIUS) {
            const push = (1 - d / SHY_RADIUS) ** 2 * SHY_PUSH;
            tx = (dx / d) * push;
            ty = (dy / d) * push;
          }
        }
        away[i * 2] += (tx - away[i * 2]) * settle;
        away[i * 2 + 1] += (ty - away[i * 2 + 1]) * settle;
        px += away[i * 2];
        py += away[i * 2 + 1];
      }
      o.position.set(px, py, f.z);
      o.rotation.set(0, 0, lean + Math.sin(t * 0.7 + f.bob) * 0.03);
      o.scale.set(h * aspect * (swimmer ? dir : 1) * (2 - squash), h * squash, 1);
      o.updateMatrix();
      mesh.setMatrixAt(i, o.matrix);
      spots[i * 5] = o.position.x;
      spots[i * 5 + 1] = o.position.y;
      spots[i * 5 + 2] = f.z;
      spots[i * 5 + 3] = o.scale.x;
      spots[i * 5 + 4] = o.scale.y;
    }
    mesh.instanceMatrix.needsUpdate = true;
  });

  // a school can leave the scene when you scroll far away, so give its memory back
  useEffect(
    () => () => {
      material.dispose();
      texture.dispose();
      useLoader.clear(THREE.TextureLoader, url);
    },
    [material, texture, url],
  );

  return <instancedMesh ref={ref} args={[PLANE, material, items.length]} frustumCulled={false} />;
}
