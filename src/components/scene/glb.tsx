"use client";

import { Component, useEffect, useMemo, useRef, type ReactNode } from "react";
import { useFrame, useLoader } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneModel } from "three/examples/jsm/utils/SkeletonUtils.js";
import { mulberry32 } from "@/lib/rand";
import type { ModelEntry } from "@/lib/models";
import { zoneY } from "./config";
import { timeU } from "./fx";

/** A missing or broken file must never take the whole scene down, so it just draws nothing. */
export class ModelGuard extends Component<{ children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[lamina] a 3D model could not be loaded", err);
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

type Swimmer = { group: THREE.Group; mixer: THREE.AnimationMixer | null; phase: number; dir: 1 | -1; rx: number; rz: number; dy: number; speed: number };

/** A few copies of one real model, swimming slow circles through their zone. */
export function GlbSchool(p: ModelEntry) {
  const gltf = useLoader(GLTFLoader, `/models/${p.file}.glb`);
  const count = p.count ?? 1;

  const swimmers = useMemo<Swimmer[]>(() => {
    const rand = mulberry32(p.file.length * 97 + p.zone);
    // size every model by its longest side, so "length" means the same for every file
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());
    const unit = (p.length ?? 3) / Math.max(size.x, size.y, size.z, 0.0001);
    const turn = ((p.turn ?? 0) * Math.PI) / 180;

    return Array.from({ length: count }, (_, i) => {
      const body = cloneModel(gltf.scene);
      body.position.set(-centre.x, -centre.y, -centre.z);
      const pivot = new THREE.Group();
      pivot.rotation.y = turn;
      pivot.add(body);
      const group = new THREE.Group();
      group.scale.setScalar(unit * (0.85 + rand() * 0.3));
      group.add(pivot);

      let mixer: THREE.AnimationMixer | null = null;
      if (gltf.animations.length) {
        mixer = new THREE.AnimationMixer(body);
        const action = mixer.clipAction(gltf.animations[0]);
        action.timeScale = 0.8 + rand() * 0.4;
        action.time = rand() * action.getClip().duration;
        action.play();
      }
      return {
        group,
        mixer,
        phase: (i / count) * Math.PI * 2 + rand(),
        dir: (rand() > 0.5 ? 1 : -1) as 1 | -1,
        rx: (p.rx ?? 11) * (0.8 + rand() * 0.4),
        rz: (p.rz ?? 6) * (0.8 + rand() * 0.4),
        dy: (rand() - 0.5) * (p.spreadY ?? 5),
        speed: (p.speed ?? 0.06) * (0.85 + rand() * 0.3),
      };
    });
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [gltf]);

  const root = useRef<THREE.Group>(null);

  useFrame((_, dt) => {
    const t = timeU.value;
    for (const s of swimmers) {
      const a = s.dir * t * s.speed + s.phase;
      s.group.position.set(Math.cos(a) * s.rx, zoneY(p.zone) + s.dy + Math.sin(t * 0.4 + s.phase) * 0.6, (p.cz ?? -5) + Math.sin(a) * s.rz);
      // face the way it swims
      const vx = -Math.sin(a) * s.rx * s.dir;
      const vz = Math.cos(a) * s.rz * s.dir;
      s.group.rotation.y = Math.atan2(-vz, vx);
      s.mixer?.update(Math.min(dt, 0.05));
    }
  });

  // free the graphics memory when the zone is left
  useEffect(
    () => () => {
      gltf.scene.traverse((o) => {
        const m = o as THREE.Mesh;
        if (!m.isMesh) return;
        m.geometry?.dispose();
        const mats = Array.isArray(m.material) ? m.material : [m.material];
        mats.forEach((mat) => {
          for (const v of Object.values(mat)) if (v instanceof THREE.Texture) v.dispose();
          mat.dispose();
        });
      });
    },
    [gltf],
  );

  return (
    <group ref={root}>
      {swimmers.map((s, i) => (
        <primitive key={i} object={s.group} />
      ))}
    </group>
  );
}
