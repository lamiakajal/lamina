"use client";

import dynamic from "next/dynamic";
import { useEffect, useState } from "react";

// three.js needs the browser, so the scene is never rendered on the server
const Scene = dynamic(() => import("./scene/Scene"), { ssr: false });

function hasWebGL(): boolean {
  try {
    const canvas = document.createElement("canvas");
    return !!(canvas.getContext("webgl2") || canvas.getContext("webgl"));
  } catch {
    return false;
  }
}

export default function SceneLoader() {
  const [ok, setOk] = useState(false);

  // the animals start once the page itself has loaded and the browser has a quiet moment, so the text
  // and buttons can be used first and the browser is not busy with three.js while the page is still arriving
  useEffect(() => {
    if (!hasWebGL()) return;
    let timer = 0;
    const go = () => {
      const ric = (window as Window & { requestIdleCallback?: (cb: () => void, o?: { timeout: number }) => number }).requestIdleCallback;
      if (ric) ric(() => setOk(true), { timeout: 1200 });
      else timer = window.setTimeout(() => setOk(true), 400);
    };
    if (document.readyState === "complete") go();
    else window.addEventListener("load", go, { once: true });
    return () => {
      window.removeEventListener("load", go);
      window.clearTimeout(timer);
    };
  }, []);

  return (
    <>
      {/* the water colour: the scene paints its depth colour here, the video loops sit on top of it */}
      <div id="water" aria-hidden className="fixed inset-0 z-0 bg-[#0b6f8a]" />
      {/* the animals, drawn on a see-through canvas above the videos */}
      <div aria-hidden className="fixed inset-0 z-[2]">
        {ok && <Scene />}
      </div>
    </>
  );
}
