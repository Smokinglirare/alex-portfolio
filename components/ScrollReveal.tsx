"use client";

import { useEffect } from "react";

const SELECTOR = "[data-reveal]";

/**
 * Lightweight scroll reveals via IntersectionObserver.
 * Marks [data-reveal] nodes as in/out; CSS handles the motion.
 */
export default function ScrollReveal() {
  useEffect(() => {
    const root = document.documentElement;
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const seen = new WeakSet<Element>();

    const activateStatic = () => {
      root.classList.add("reveal-static");
      document.querySelectorAll(SELECTOR).forEach((el) => {
        el.setAttribute("data-reveal-state", "in");
        el.removeAttribute("data-reveal-dir");
      });
    };

    if (reduce.matches) {
      activateStatic();
      const onChange = () => {
        if (reduce.matches) activateStatic();
        else {
          root.classList.remove("reveal-static");
          root.classList.add("reveal-enabled");
        }
      };
      reduce.addEventListener("change", onChange);
      return () => reduce.removeEventListener("change", onChange);
    }

    root.classList.remove("reveal-static");
    root.classList.add("reveal-enabled");

    /* Thresholds tuned for Lenis-smoothed scroll — still uses native IO root. */
    const observer = new IntersectionObserver(
      (entries) => {
        for (const entry of entries) {
          const el = entry.target;
          const isClip = el.getAttribute("data-reveal") === "clip";
          const enterRatio = isClip ? 0.08 : 0.12;
          if (entry.isIntersecting && entry.intersectionRatio >= enterRatio) {
            el.setAttribute("data-reveal-state", "in");
            el.removeAttribute("data-reveal-dir");
            continue;
          }

          if (!entry.isIntersecting && el.getAttribute("data-reveal-state") === "in") {
            const leavingUp = entry.boundingClientRect.top < 0;
            el.setAttribute("data-reveal-state", "out");
            el.setAttribute("data-reveal-dir", leavingUp ? "up" : "down");
          }
        }
      },
      {
        threshold: [0, 0.08, 0.12, 0.28, 0.45],
        rootMargin: "0px 0px -5% 0px",
      },
    );

    const observeAll = () => {
      document.querySelectorAll(SELECTOR).forEach((el) => {
        if (seen.has(el)) return;
        seen.add(el);
        observer.observe(el);
      });
    };

    observeAll();

    const mo = new MutationObserver(() => observeAll());
    mo.observe(document.body, { childList: true, subtree: true });

    return () => {
      observer.disconnect();
      mo.disconnect();
    };
  }, []);

  return null;
}
