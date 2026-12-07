"use client";

import { useEffect } from "react";
import Lenis from "lenis";
import {
  LENIS_EVENT,
  SCROLL_EVENT,
  canUseLenis,
  prefersReducedMotion,
  type LenisLike,
} from "@/lib/motion";
import "lenis/dist/lenis.css";

/**
 * Desktop Lenis smooth scroll. Native scroll on coarse pointer / reduced-motion.
 * Dispatches `ak:scroll` so parallax/reveals stay in sync without fighting Lenis.
 */
export default function SmoothScroll() {
  useEffect(() => {
    const root = document.documentElement;
    const fine = window.matchMedia("(pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    let lenis: Lenis | null = null;

    const broadcastScroll = () => {
      window.dispatchEvent(
        new CustomEvent(SCROLL_EVENT, {
          detail: { scroll: window.__akLenis?.scroll ?? window.scrollY },
        }),
      );
    };

    const teardown = () => {
      if (lenis) {
        lenis.destroy();
        lenis = null;
      }
      window.__akLenis = null;
      root.classList.remove("lenis-active");
      window.dispatchEvent(
        new CustomEvent(LENIS_EVENT, { detail: { active: false } }),
      );
    };

    const setup = () => {
      teardown();

      if (!canUseLenis()) {
        root.classList.remove("lenis-active");
        return;
      }

      lenis = new Lenis({
        autoRaf: true,
        anchors: true,
        lerp: 0.09,
        smoothWheel: true,
        syncTouch: false,
        touchMultiplier: 1.4,
        wheelMultiplier: 0.92,
        respectReducedMotion: true,
      });

      window.__akLenis = lenis as unknown as LenisLike;
      root.classList.add("lenis-active");

      lenis.on("scroll", () => {
        broadcastScroll();
      });

      window.dispatchEvent(
        new CustomEvent(LENIS_EVENT, { detail: { active: true } }),
      );
      broadcastScroll();
    };

    setup();

    const onChange = () => setup();
    fine.addEventListener("change", onChange);
    reduce.addEventListener("change", onChange);
    window.addEventListener("scroll", broadcastScroll, { passive: true });

    return () => {
      fine.removeEventListener("change", onChange);
      reduce.removeEventListener("change", onChange);
      window.removeEventListener("scroll", broadcastScroll);
      teardown();
    };
  }, []);

  useEffect(() => {
    /* Mark reduced-motion early for CSS gates that don't need Lenis. */
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const sync = () => {
      document.documentElement.classList.toggle(
        "motion-static",
        reduce.matches || prefersReducedMotion(),
      );
    };
    sync();
    reduce.addEventListener("change", sync);
    return () => reduce.removeEventListener("change", sync);
  }, []);

  return null;
}
