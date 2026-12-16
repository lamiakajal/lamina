"use client";

import { useRef } from "react";
import { Canvas, useFrame } from "@react-three/fiber";
import { useLowPower } from "@/lib/power";
import { glowU, snowU } from "./fx";
import { Particles, Rays, Rig, Surface } from "./environment";
import Fauna from "./Fauna";
import Followers from "./Followers";

/**
 * Keeps the frame rate steady: if frames run long the picture is drawn with fewer pixels,
 * and if there is plenty of room it climbs back up.
 */
function Governor({ max, min }: { max: number; min: number }) {
  const acc = useRef({ ms: 0, frames: 0, calm: 0 });
  useFrame((state, delta) => {
    const a = acc.current;
    a.ms += delta * 1000;
    a.frames += 1;
    if (a.frames < 45) return;
    const avg = a.ms / a.frames;
    a.ms = 0;
    a.frames = 0;
    const dpr = state.viewport.dpr;
    if (avg > 24 && dpr > min) {
      a.calm = 0;
      state.setDpr(Math.max(min, dpr - 0.25));
    } else if (avg < 15) {
      a.calm += 1;
      if (a.calm >= 4 && dpr < max) {
        a.calm = 0;
        state.setDpr(Math.min(max, dpr + 0.25));
      }
    } else {
      a.calm = 0;
    }
  });
  return null;
}

export default function Scene() {
  const low = useLowPower();
  const n = (full: number) => (low ? Math.ceil(full / 2) : full);
  const maxDpr = low ? 1.25 : 1.5;

  return (
    <Canvas
      dpr={maxDpr}
      camera={{ fov: 55, near: 0.1, far: 140, position: [0, -1.5, 10] }}
      gl={{ antialias: false, powerPreference: "high-performance", alpha: true, stencil: false, depth: true }}
      onCreated={({ gl }) => gl.setClearColor(0x000000, 0)}
    >
      <fogExp2 attach="fog" args={["#1796b3", 0.018]} />

      <Rig />
      <Governor max={maxDpr} min={0.75} />
      <Surface />
      <Rays count={low ? 5 : 10} />

      <Particles count={n(1500)} yMin={-340} yMax={12} size={2.2} tints={["#bcd6e6"]} alpha={snowU} twinkle={0} seed={11} />
      <Particles
        count={n(520)}
        yMin={-330}
        yMax={-110}
        size={5.5}
        tints={["#5ff0ff", "#7dffb0", "#c07bff"]}
        alpha={glowU}
        twinkle={1}
        seed={12}
      />

      <Fauna low={low} />
      <Followers low={low} />
    </Canvas>
  );
}
