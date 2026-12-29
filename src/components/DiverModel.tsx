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

/** One limb that can be turned about the body's side-to-side axis (a forward-and-back swing) and a little sideways. */
type Limb = { move: (swing: number, sway: number) => void };

const AX = new THREE.Vector3(1, 0, 0);
const AZ = new THREE.Vector3(0, 0, 1);
const qBody = new THREE.Quaternion();
const qParent = new THREE.Quaternion();
const qSwing = new THREE.Quaternion();
const qSway = new THREE.Quaternion();

const findBone = (body: THREE.Object3D, prefix: string): THREE.Object3D | null => {
  let hit: THREE.Object3D | null = null;
  body.traverse((o) => {
    if (!hit && o.name.startsWith(prefix)) hit = o;
  });
  return hit;
};

/**
 * A bone of the woman's skeleton. Its turn is worked out in the body's own space, so it does not
 * matter which way the bone's own axes happen to point.
 */
function boneLimb(body: THREE.Object3D, prefix: string): Limb | null {
  const bone = findBone(body, prefix);
  if (!bone || !bone.parent) return null;
  const parent = bone.parent;
  body.getWorldQuaternion(qBody);
  const rest = bone.getWorldQuaternion(new THREE.Quaternion()).premultiply(qBody.clone().invert());
  return {
    move: (swing, sway) => {
      body.getWorldQuaternion(qBody);
      parent.getWorldQuaternion(qParent);
      qParent.premultiply(qBody.clone().invert()).invert(); // the parent's turn in body space, undone
      qSwing.setFromAxisAngle(AX, swing);
      qSway.setFromAxisAngle(AZ, sway);
      bone.quaternion.copy(qParent).multiply(qSwing).multiply(qSway).multiply(rest);
    },
  };
}

/**
 * The man is a static suit made of separate parts, so a limb is a group of parts that turns about its top
 * (the hip or the shoulder).
 */
function partLimb(body: THREE.Object3D, names: string[]): Limb | null {
  const parts = names.map((n) => body.getObjectByName(n)).filter((o): o is THREE.Object3D => !!o);
  if (!parts.length) return null;
  body.updateWorldMatrix(true, true);
  const box = new THREE.Box3();
  parts.forEach((o) => box.expandByObject(o));
  const centre = box.getCenter(new THREE.Vector3());
  const pivot = body.worldToLocal(new THREE.Vector3(centre.x, box.max.y, centre.z));
  const group = new THREE.Group();
  group.position.copy(pivot);
  body.add(group);
  group.updateWorldMatrix(true, false);
  parts.forEach((o) => group.attach(o));
  return { move: (swing, sway) => group.rotation.set(swing, 0, sway) };
}

type Limbs = { legL: Limb | null; legR: Limb | null; kneeL: Limb | null; kneeR: Limb | null; armL: Limb | null; armR: Limb | null };

function buildLimbs(body: THREE.Object3D): Limbs {
  if (findBone(body, "LLeg01")) {
    return {
      legL: boneLimb(body, "LLeg01"),
      legR: boneLimb(body, "RLeg01"),
      kneeL: boneLimb(body, "LLeg02"),
      kneeR: boneLimb(body, "RLeg02"),
      armL: boneLimb(body, "LArm01"),
      armR: boneLimb(body, "RArm01"),
    };
  }
  return {
    legL: partLimb(body, ["Armor_Leg_L", "Armor_Leg_L_Pipe", "Boots_L"]),
    legR: partLimb(body, ["Armor_Leg_R", "Armor_Leg_R_Pipe", "Boots_R"]),
    kneeL: null,
    kneeR: null,
    armL: partLimb(body, ["Armor_Arm_L", "Armor_Biceps_L", "Armor_Hand_L"]),
    armR: partLimb(body, ["Armor_Arm_R", "Armor_Biceps_R", "Armor_Hand_R"]),
  };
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
    root.updateMatrixWorld(true);

    // a clip is only used to put the skeleton in its starting pose; after that the limbs are moved by hand
    if (gltf.animations.length) {
      const mixer = new THREE.AnimationMixer(body);
      mixer.clipAction(gltf.animations[0]).play();
      mixer.update(0);
      mixer.stopAllAction();
      root.updateMatrixWorld(true);
    }
    return { root, turn, limbs: buildLimbs(body), height: Math.max(size.y, 0.0001), phase: 0, power: 0 };
  }, [gltf]);

  useEffect(() => {
    onReady();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [rig]);

  useFrame((state, dt) => {
    const { root, turn, limbs } = rig;
    const target = Math.min(view.width, view.height) * cfg.size;
    root.scale.setScalar(target / rig.height);
    // one unit is one pixel, so the diver sits exactly where the swimming loop says
    root.position.set(pose.px - view.width / 2, -(pose.py - view.height / 2), 0);

    const t = state.clock.elapsedTime;
    // screen angle is clockwise, three.js turns counter-clockwise, hence the minus
    root.rotation.z = -pose.theta + (pose.swim ? Math.sin(t * 2.4) * 0.03 : 0);
    // floating, the diver faces the viewer and only sways a little
    turn.rotation.y = pose.yaw + (pose.swim ? 0 : Math.sin(t * 0.8) * 0.12);

    // kicking: the legs swing against each other, the knees bend, the arms swing the other way
    const step = Math.min(dt, 0.05);
    // the effort eases in and out, and the kick is a slow, steady stroke (about 0.7 per second at a normal pace)
    rig.power += ((pose.swim ? (pose.boost ? 1.4 : 1) : 0) - rig.power) * Math.min(1, step * 2.2);
    rig.phase += step * (1.1 + rig.power * 3.3);
    const p = rig.phase;
    const kick = 0.1 + 0.42 * rig.power;
    const bend = 0.12 + 0.34 * rig.power;
    const armSwing = 0.08 + 0.26 * rig.power;
    const side = 0.1 + 0.05 * Math.sin(p * 0.5);
    limbs.legL?.move(Math.sin(p) * kick, 0.03);
    limbs.legR?.move(-Math.sin(p) * kick, -0.03);
    limbs.kneeL?.move(Math.sin(p) * kick + bend * (0.5 + 0.5 * Math.sin(p - 1.3)), 0);
    limbs.kneeR?.move(-Math.sin(p) * kick + bend * (0.5 - 0.5 * Math.sin(p - 1.3)), 0);
    limbs.armL?.move(-Math.sin(p) * armSwing, side);
    limbs.armR?.move(Math.sin(p) * armSwing, -side);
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
