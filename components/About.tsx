"use client";

import { useEffect, useRef, type CSSProperties } from "react";
import Magnetic from "./Magnetic";
import { SCROLL_EVENT, canUseParallax } from "@/lib/motion";
import styles from "./About.module.css";

export default function About() {
  const sectionRef = useRef<HTMLElement>(null);
  const mediaRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    const section = sectionRef.current;
    const media = mediaRef.current;
    if (!section || !media) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const desktop = window.matchMedia("(min-width: 880px)");

    const apply = () => {
      if (reduce.matches || !canUseParallax() || !desktop.matches) {
        /* Reduced-motion / mobile: static non-overlapping layout. */
        section.style.setProperty("--about-grow", "0");
        media.style.removeProperty("transform");
        return;
      }

      const rect = section.getBoundingClientRect();
      const vh = window.innerHeight;
      /* 0 when section enters lower third → 1 when media is mid-frame. */
      const start = vh * 0.92;
      const end = vh * 0.28;
      const raw = (start - rect.top) / Math.max(start - end, 1);
      const t = Math.min(Math.max(raw, 0), 1);
      /* Ease-out so the grow feels decisive once it starts. */
      const eased = 1 - Math.pow(1 - t, 2.2);
      section.style.setProperty("--about-grow", eased.toFixed(4));

      const scale = 1 + eased * (coarse.matches ? 0.14 : 0.22);
      const shiftX = eased * (coarse.matches ? 28 : 58);
      const shiftY = eased * (coarse.matches ? -8 : -16);
      media.style.transform = `translate3d(${shiftX.toFixed(1)}px, ${shiftY.toFixed(1)}px, 0) scale(${scale.toFixed(4)})`;
    };

    apply();
    window.addEventListener(SCROLL_EVENT, apply);
    window.addEventListener("scroll", apply, { passive: true });
    window.addEventListener("resize", apply);
    reduce.addEventListener("change", apply);
    desktop.addEventListener("change", apply);

    return () => {
      window.removeEventListener(SCROLL_EVENT, apply);
      window.removeEventListener("scroll", apply);
      window.removeEventListener("resize", apply);
      reduce.removeEventListener("change", apply);
      desktop.removeEventListener("change", apply);
    };
  }, []);

  return (
    <section
      id="about"
      ref={sectionRef}
      className={styles.section}
      aria-labelledby="about-heading"
    >
      <div className={`section-shell ${styles.inner}`}>
        <div
          ref={mediaRef}
          className={styles.media}
          aria-hidden="true"
          data-reveal="clip"
        >
          <div className={`${styles.image} ${styles.imageDark}`} />
          <div className={`${styles.image} ${styles.imageLight}`} />
        </div>

        <div
          className={styles.copy}
          data-reveal="soft"
          style={{ "--reveal-delay": "90ms" } as CSSProperties}
        >
          <div className={styles.labelRow}>
            <h2
              id="about-heading"
              className={`${styles.label} theme-ink theme-dissolve`}
            >
              About
            </h2>
            <div className={`${styles.rule} theme-line`} />
          </div>

          <p className={`${styles.lead} theme-ink theme-dissolve`}>
            I&apos;m Alexander Klondiras, a freelance film editor based in
            Stockholm.
          </p>

          <p className={`${styles.body} theme-ink`}>
            I craft compelling and emotional stories through precise editing,
            with a focus on rhythm, atmosphere and detail.
          </p>

          <Magnetic strength={0.34} radius={80}>
            <a href="#contact" className={`${styles.cta} theme-ink`}>
              Learn More <span aria-hidden="true">→</span>
            </a>
          </Magnetic>
        </div>
      </div>
    </section>
  );
}
