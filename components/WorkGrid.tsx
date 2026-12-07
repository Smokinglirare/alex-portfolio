"use client";

import { useState, type CSSProperties } from "react";
import type { Project } from "@/data/projects";
import VideoDialog from "./VideoDialog";
import styles from "./Portfolio.module.css";

type Props = {
  projects: Project[];
};

export default function WorkGrid({ projects }: Props) {
  const [active, setActive] = useState<Project | null>(null);

  return (
    <>
      <ul className={styles.grid}>
        {projects.map((project, index) => (
          <li
            key={project.id}
            className={styles.item}
            data-wide={project.wide ? "true" : "false"}
            data-reveal="lift"
            style={
              {
                "--reveal-delay": `${Math.min(index, 4) * 70}ms`,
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
                className={styles.thumb}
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
