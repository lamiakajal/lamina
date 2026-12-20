"use client";

import {
  Component,
  Suspense,
  useEffect,
  useMemo,
  useRef,
  type ReactNode,
} from "react";
import { Canvas, useFrame, useLoader, useThree } from "@react-three/fiber";
import * as THREE from "three";
import { GLTFLoader } from "three/examples/jsm/loaders/GLTFLoader.js";
import { clone as cloneModel } from "three/examples/jsm/utils/SkeletonUtils.js";
import { pose } from "@/lib/diverPose";
import type { DiverModelEntry } from "@/lib/diverModelList";

/** If the file cannot be loaded, tell the page so it can keep the drawn diver. */
class Guard extends Component<
  { onFail: () => void; children: ReactNode },
  { failed: boolean }
> {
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

// Both models stand upright and face the viewer (+Z). To swim, the head turns to the right of the screen
// and the belly points down. In this basis: model X goes back, model Y goes right, model Z goes down.
const LIE_DOWN = new THREE.Quaternion().setFromRotationMatrix(
  new THREE.Matrix4().makeBasis(
    new THREE.Vector3(0, 0, -1),
    new THREE.Vector3(1, 0, 0),
    new THREE.Vector3(0, -1, 0),
  ),
);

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

    const orient = new THREE.Group();
    orient.quaternion.copy(LIE_DOWN);
    orient.add(body);
    const turn = new THREE.Group();
    turn.add(orient);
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

  const spin = useRef(0);
  useFrame((state, dt) => {
    const { root, turn, mixer, height } = rig;
    const target = Math.min(view.width, view.height) * cfg.size;
    root.scale.setScalar(target / height);
    // one unit is one pixel, so the diver sits exactly where the swimming loop says
    root.position.set(
      pose.px - view.width / 2,
      -(pose.py - view.height / 2),
      0,
    );

    // turning round is a quick half-turn about the upright axis, not a sudden flip
    const goal = pose.face === 1 ? 0 : Math.PI;
    spin.current += (goal - spin.current) * Math.min(1, dt * 9);
    turn.rotation.y = spin.current;

    // the body tilts a little with the climb or dive, and breathes slowly even when still
    const t = state.clock.elapsedTime;
    root.rotation.z = -pose.vy * 0.5 * pose.face + Math.sin(t * 1.3) * 0.03;
    mixer?.update(dt * (pose.moving ? 1 : 0.45));
  });

  return <primitive object={rig.root} />;
}

/** The real 3D diver, drawn on its own see-through canvas right over the page. */
export default function DiverModel({
  cfg,
  onReady,
  onFail,
}: {
  cfg: DiverModelEntry;
  onReady: () => void;
  onFail: () => void;
}) {
  return (
    <Guard onFail={onFail}>
      <Canvas
        orthographic
        flat
        dpr={[1, 1.5]}
        gl={{ alpha: true, antialias: true }}
        camera={{ zoom: 1, position: [0, 0, 600], near: 0.1, far: 2000 }}
        style={{
          position: "fixed",
          inset: 0,
          zIndex: 21,
          pointerEvents: "none",
        }}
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
