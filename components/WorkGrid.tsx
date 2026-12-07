"use client";

import { useEffect, useRef, useState, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import VideoDialog from "./VideoDialog";
import { SCROLL_EVENT, canUseParallax } from "@/lib/motion";
import styles from "./Portfolio.module.css";

type Props = {
  projects: Project[];
};

export default function WorkGrid({ projects }: Props) {
  const [active, setActive] = useState<Project | null>(null);
  const listRef = useRef<HTMLUListElement>(null);

  useEffect(() => {
    const list = listRef.current;
    if (!list) return;

    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");
    const coarse = window.matchMedia("(pointer: coarse)");
    const items = () =>
      Array.from(list.querySelectorAll<HTMLElement>(`[data-plane]`));

    const apply = () => {
      if (!canUseParallax() || reduce.matches) {
        items().forEach((el) => {
          el.style.removeProperty("--plane-y");
          el.style.removeProperty("--plane-y-back");
        });
        return;
      }

      const vh = window.innerHeight;
      const backAmp = coarse.matches ? 6 : 14;
      const frontAmp = coarse.matches ? 10 : 22;

      items().forEach((el) => {
        const rect = el.getBoundingClientRect();
        const mid = rect.top + rect.height / 2;
        const norm = (mid - vh / 2) / vh; /* -0.5…0.5-ish while on screen */
        const clamped = Math.max(-1, Math.min(1, norm));
        el.style.setProperty("--plane-y", `${(clamped * frontAmp).toFixed(2)}px`);
        el.style.setProperty(
          "--plane-y-back",
          `${(clamped * -backAmp).toFixed(2)}px`,
        );
      });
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
  }, [projects]);

  return (
    <>
      <ul ref={listRef} className={styles.grid}>
        {projects.map((project, index) => (
          <li
            key={project.id}
            className={styles.item}
            data-wide={project.wide ? "true" : "false"}
            data-reveal="clip"
            data-plane
            style={
              {
                "--reveal-delay": `${Math.min(index, 4) * 90}ms`,
              } as CSSProperties
            }
          >
            <button
              type="button"
              className={styles.card}
              onClick={() => setActive(project)}
              aria-label={`Play ${project.title}`}
            >
              <span
                className={`${styles.plane} ${styles.planeBack}`}
                style={{ backgroundImage: `url(${project.poster})` }}
                aria-hidden="true"
              />
              <span
                className={`${styles.plane} ${styles.planeFront}`}
                style={{ backgroundImage: `url(${project.poster})` }}
              />
              <span className={styles.play} aria-hidden="true">
                <svg viewBox="0 0 24 24" width="22" height="22" fill="currentColor">
                  <path d="M8 5.5v13l11-6.5L8 5.5z" />
                </svg>
              </span>
              <span className={styles.caption}>{project.title}</span>
            </button>
          </li>
        ))}
      </ul>

      <VideoDialog project={active} onClose={() => setActive(null)} />
    </>
  );
}
