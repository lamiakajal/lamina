"use client";

import { useEffect, useRef } from "react";
import { pose } from "@/lib/diverPose";
import type { DiverPhotoEntry } from "@/lib/diverPhotos";

const STRIPS = 72;

/**
 * A photo of a diver that swims. The picture is cut into thin upright strips and each strip is moved up and down
 * a little, more towards the fins than the head, so a wave runs along the body from the head to the feet,
 * the way a diver's kick moves through the whole body. Swimming makes the wave faster and bigger.
 */
export default function DiverPhoto({ cfg, onReady, onFail }: { cfg: DiverPhotoEntry; onReady: () => void; onFail: () => void }) {
  const canvas = useRef<HTMLCanvasElement>(null);

  useEffect(() => {
    const cv = canvas.current;
    const ctx = cv?.getContext("2d");
    if (!cv || !ctx) {
      onFail();
      return;
    }
    const img = new Image();
    let loaded = false;
    let raf = 0;
    let dead = false;
    let phase = 0;
    let wave = 0.05; // share of the picture height the fins swing, eased between idle and swimming
    let speed = 2.2;
    let last = performance.now();
    let sized = "";

    img.onload = () => {
      loaded = true;
      onReady();
    };
    img.onerror = () => onFail();
    img.src = cfg.src;

    const frame = (now: number) => {
      if (dead) return;
      raf = requestAnimationFrame(frame);
      if (!loaded) return;
      const dt = Math.min(0.05, (now - last) / 1000);
      last = now;

      const vw = window.innerWidth;
      const vh = window.innerHeight;
      const W = Math.max(150, Math.min(520, Math.min(vw, vh) * cfg.size));
      const H = W / cfg.aspect;
      const CH = H * 1.5; // room above and below for the wave
      const dpr = Math.min(2, window.devicePixelRatio || 1);
      const key = `${Math.round(W)}x${Math.round(CH)}x${dpr}`;
      if (key !== sized) {
        sized = key;
        cv.width = Math.round(W * dpr);
        cv.height = Math.round(CH * dpr);
        cv.style.width = `${W}px`;
        cv.style.height = `${CH}px`;
        ctx.setTransform(dpr, 0, 0, dpr, 0, 0);
      }

      const goalWave = pose.swim ? 0.11 : 0.045;
      const goalSpeed = pose.swim ? 6.2 : 2.2;
      wave += (goalWave - wave) * Math.min(1, dt * 3);
      speed += (goalSpeed - speed) * Math.min(1, dt * 3);
      phase += dt * speed;

      ctx.clearRect(0, 0, W, CH);
      const sw = img.naturalWidth / STRIPS;
      const top = (CH - H) / 2;
      for (let i = 0; i < STRIPS; i++) {
        // s is 0 at the head (right) and 1 at the fins (left)
        const s = 1 - i / (STRIPS - 1);
        const dy = Math.sin(phase - 4.2 * s) * wave * H * Math.pow(s, 1.5);
        ctx.drawImage(img, i * sw, 0, sw + 1, img.naturalHeight, (i * W) / STRIPS, top + dy, W / STRIPS + 1, H);
      }

      // put the picture where the swimming loop says, turned the way it swims
      const face = pose.face === -1 ? -1 : 1;
      cv.style.transform = `translate3d(${pose.px - W / 2}px, ${pose.py - CH / 2}px, 0) rotate(${(pose.heading * face).toFixed(3)}rad) scaleX(${face})`;
    };
    raf = requestAnimationFrame(frame);
    return () => {
      dead = true;
      cancelAnimationFrame(raf);
    };
    // the picture and callbacks do not change while this diver is on screen
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [cfg.src]);

  return <canvas ref={canvas} aria-hidden className="pointer-events-none fixed left-0 top-0 z-[21]" />;
}
