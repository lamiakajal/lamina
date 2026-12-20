"use client";

import { Component, Suspense, useEffect, useMemo, type ReactNode } from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneModel } from "three/examples/jsm/utils/SkeletonUtils.js";
import { pose } from "@/lib/diverPose";
import type { DiverModelEntry } from "@/lib/diverModelList";

/** If the file cannot be loaded, tell the page so it can keep the drawn diver. */
class Guard extends Component<{ onFail: () => void; children: ReactNode }, { failed: boolean }> {
  state = { failed: false };
  static getDerivedStateFromError() {
    return { failed: true };
  }
  componentDidCatch(err: unknown) {
    console.warn("[lamina] the diver model could not be loaded", err);
    this.props.onFail();
  }
  render() {
    return this.state.failed ? null : this.props.children;
  }
}

function Rig({ cfg, onReady }: { cfg: DiverModelEntry; onReady: () => void }) {
  const gltf = useLoader(GLTFLoader, `/models/${cfg.file}.glb`);
  const view = useThree((s) => s.size);

  const rig = useMemo(() => {
    gltf.scene.updateWorldMatrix(true, true);
    const box = new THREE.Box3().setFromObject(gltf.scene);
    const size = box.getSize(new THREE.Vector3());
    const centre = box.getCenter(new THREE.Vector3());

    const body = cloneModel(gltf.scene);
    body.position.set(-centre.x, -centre.y, -centre.z);
    // the skin moves outside its resting box, so never hide the model because of it
    body.traverse((o) => {
      o.frustumCulled = false;
    });

    // both models stand upright and look straight at the viewer (+Z)
    const turn = new THREE.Group();
    turn.add(body);
    const root = new THREE.Group();
    root.add(turn);

    let mixer: THREE.AnimationMixer | null = null;
    if (gltf.animations.length) {
      mixer = new THREE.AnimationMixer(body);
      mixer.clipAction(gltf.animations[0]).play();
    }
    return { root, turn, mixer, height: Math.max(size.y, 0.0001) };
  }, [gltf]);

  useEffect(() => {
    onReady();
    return () => {
      rig.mixer?.stopAllAction();
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig]);

  useFrame((state, dt) => {
    const { root, turn, mixer, height } = rig;
    const target = Math.min(view.width, view.height) * cfg.size;
    root.scale.setScalar(target / height);
    // one unit is one pixel, so the diver sits exactly where the swimming loop says
    root.position.set(pose.px - view.width / 2, -(pose.py - view.height / 2), 0);

    const t = state.clock.elapsedTime;
    // screen angle is clockwise, three.js turns counter-clockwise, hence the minus
    root.rotation.z = -pose.theta + (pose.swim ? Math.sin(t * 6) * 0.04 : 0);
    // floating, the diver sways a little as it looks at the viewer
    turn.rotation.y = pose.yaw + (pose.swim ? 0 : Math.sin(t * 0.8) * 0.12);
    mixer?.update(dt * (pose.swim ? 1.7 : 0.7));
  });

  return <primitive object={rig.root} />;
}

/** The real 3D diver, drawn on its own see-through canvas right over the page. */
export default function DiverModel({ cfg, onReady, onFail }: { cfg: DiverModelEntry; onReady: () => void; onFail: () => void }) {
  return (
    <Guard onFail={onFail}>
      <Canvas
        orthographic
        flat
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        camera={{ zoom: 1, position: [0, 0, 600], near: 0.1, far: 2000 }}
        style={{ position: "fixed", inset: 0, zIndex: 21, pointerEvents: "none" }}
        aria-hidden
      >
        <ambientLight intensity={1.6} />
        <directionalLight position={[120, 260, 400]} intensity={2.2} />
        <Suspense fallback={null}>
          <Rig cfg={cfg} onReady={onReady} />
        </Suspense>
      </Canvas>
    </Guard>
  );
}
