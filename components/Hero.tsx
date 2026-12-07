"use client";

import { useEffect, useRef } from "react";
import Magnetic from "./Magnetic";
import { SCROLL_EVENT, canUseParallax } from "@/lib/motion";
import styles from "./Hero.module.css";

export default function Hero() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    if (!section || !media) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");

    const apply = () => {
      if (!canUseParallax() || reduce.matches) {
        media.style.transform = "translate3d(0,0,0) scale(1.02)";
        media.style.setProperty("--hero-parallax", "0");
        return;
      }

      const rect = section.getBoundingClientRect();
      const total = Math.max(section.offsetHeight - window.innerHeight, 1);
      const scrolled = Math.min(Math.max(-rect.top, 0), total);
      const progress = scrolled / total;
      /* Media drifts up under sticky type — cinematic, not jumpy. */
      const amplitude = coarse.matches ? 28 : 72;
      const y = progress * amplitude;
      const scale = 1.02 + progress * (coarse.matches ? 0.015 : 0.035);
      media.style.transform = `translate3d(0, ${y.toFixed(2)}px, 0) scale(${scale.toFixed(4)})`;
      media.style.setProperty("--hero-parallax", progress.toFixed(4));
    };

    apply();
    window.addEventListener(SCROLL_EVENT, apply);
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    reduce.addEventListener("change", apply);

    return () => {
      window.removeEventListener(SCROLL_EVENT, apply);
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      reduce.removeEventListener("change", apply);
    };
  }, []);

  return (
    <section
      id="top"
      ref={sectionRef}
      className={styles.hero}
      aria-label="Introduction"
    >
      <div className={styles.stage}>
        <div ref={mediaRef} className={styles.media} aria-hidden="true">
          <div className={`${styles.image} ${styles.imageDark}`} />
          <div className={`${styles.image} ${styles.imageLight}`} />
          <div className={`${styles.veil} ${styles.veilDark}`} />
          <div className={`${styles.veil} ${styles.veilLight}`} />
        </div>

        <div className={`section-shell ${styles.content}`}>
          <h1 className={`${styles.name} theme-ink theme-dissolve`}>
            Alexander Klondiras
          </h1>
          <p className={`${styles.role} theme-ink theme-dissolve`}>
            Freelance Film Editor
          </p>
          <Magnetic strength={0.36} radius={88}>
            <a href="#work" className={`${styles.cta} theme-ink`}>
              View Work <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
