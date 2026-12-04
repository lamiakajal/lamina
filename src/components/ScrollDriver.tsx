"use client";

import { useEffect } from "react";
import { store } from "@/lib/store";
import { ZONE_COUNT } from "@/lib/zones";

/**
 * Turns the page scroll into store.target and eases store.current toward it.
 * The zones block (#zones) is mapped onto 0..ZONE_COUNT, so the middle of
 * zone i sits at exactly i + 0.5.
 */
export default function ScrollDriver() {
  useEffect(() => {
    const media = window.matchMedia("(prefers-reduced-motion: reduce)");
    store.reduced = media.matches;
    const onMedia = () => {
      store.reduced = media.matches;
    };
    media.addEventListener("change", onMedia);

    // where the zones block starts and ends on the page. Measured on load and resize only,
    // so scrolling never forces the browser to recalculate the layout.
    let start = 0;
    let end = 1;
    const measure = () => {
      const zones = document.getElementById("zones");
      if (!zones) return;
      start = zones.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.5;
      end = start + zones.offsetHeight;
    };
    const update = () => {
      const y = window.scrollY;
      const p = Math.min(1, Math.max(0, (y - start) / Math.max(1, end - start)));
      store.target = p * ZONE_COUNT;
      store.after = Math.min(1, Math.max(0, (y - end) / (window.innerHeight * 0.9)));
    };
    const remeasure = () => {
      measure();
      update();
    };

    remeasure();
    window.addEventListener("scroll", update, { passive: true });
    window.addEventListener("resize", remeasure);
    // the page can grow after fonts and images arrive
    const zonesEl = document.getElementById("zones");
    const watcher = zonesEl && typeof ResizeObserver !== "undefined" ? new ResizeObserver(remeasure) : null;
    if (zonesEl) watcher?.observe(zonesEl);
    window.addEventListener("load", remeasure);

    let raf = 0;
    let last = performance.now();
    const loop = (now: number) => {
      const dt = Math.min(0.1, (now - last) / 1000);
      last = now;
      if (store.reduced) store.current = store.target;
      else store.current += (store.target - store.current) * (1 - Math.exp(-dt * 3.5));
      if (store.current > store.deepest) store.deepest = store.current;
      raf = requestAnimationFrame(loop);
    };
    raf = requestAnimationFrame(loop);

    return () => {
      cancelAnimationFrame(raf);
      window.removeEventListener("scroll", update);
      window.removeEventListener("resize", remeasure);
      window.removeEventListener("load", remeasure);
      watcher?.disconnect();
      media.removeEventListener("change", onMedia);
    };
  }, []);

  return null;
}
