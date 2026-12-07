"use client";

import { useEffect, useId, useRef } from "react";
import type { Project, VideoSource } from "@/data/projects";
import { getLenis } from "@/lib/motion";
import styles from "./VideoDialog.module.css";

type Props = {
  project: Project | null;
  onClose: () => void;
};

function embedSrc(video: VideoSource): string | null {
  if (video.kind === "vimeo") {
    return `https://player.vimeo.com/video/${video.id}?autoplay=1&title=0&byline=0&portrait=0`;
  }
  if (video.kind === "youtube") {
    return `https://www.youtube.com/embed/${video.id}?autoplay=1&rel=0`;
  }
  return null;
}

export default function VideoDialog({ project, onClose }: Props) {
  const dialogRef = useRef<HTMLDialogElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const titleId = useId();
  const open = Boolean(project);

  useEffect(() => {
    const dialog = dialogRef.current;
    if (!dialog) return;

    if (open && !dialog.open) {
      dialog.showModal();
    }
    if (!open && dialog.open) {
      dialog.close();
    }
  }, [open]);

  useEffect(() => {
    if (!open) {
      const video = videoRef.current;
      if (video) {
        video.pause();
        video.currentTime = 0;
        video.removeAttribute("src");
        video.load();
      }
    }
  }, [open, project]);

  useEffect(() => {
    if (!open) return;
    const previous = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    const lenis = getLenis();
    lenis?.stop();
    return () => {
      document.body.style.overflow = previous;
      lenis?.start();
    };
  }, [open]);

  function handleClose() {
    const video = videoRef.current;
    if (video) {
      video.pause();
      video.currentTime = 0;
    }
    onClose();
  }

  return (
    <dialog
      ref={dialogRef}
      className={styles.dialog}
      aria-labelledby={titleId}
      data-lenis-prevent
      onClose={handleClose}
      onClick={(e) => {
        if (e.target === dialogRef.current) handleClose();
      }}
    >
      {project ? (
        <div className={styles.panel}>
          <div className={styles.top}>
            <h2 id={titleId} className={styles.title}>
              {project.title}
            </h2>
            <button
              type="button"
              className={styles.close}
              onClick={handleClose}
              aria-label="Close video"
            >
              ×
            </button>
          </div>

          <div className={styles.stage}>
            {project.video.kind === "mp4" ? (
              <video
                key={project.id}
                ref={videoRef}
                className={styles.player}
                controls
                autoPlay
                playsInline
                poster={project.poster}
                src={project.video.src}
              />
            ) : null}

            {project.video.kind === "vimeo" || project.video.kind === "youtube" ? (
              <iframe
                key={project.id}
                className={styles.embed}
                src={embedSrc(project.video) ?? undefined}
                title={project.title}
                allow="autoplay; fullscreen; picture-in-picture"
                allowFullScreen
              />
            ) : null}

            {project.video.kind === "missing" ? (
              <div className={styles.missing}>
                <p className={styles.missingLabel}>Video not linked yet</p>
                <p className={styles.missingNote}>{project.video.note}</p>
              </div>
            ) : null}
          </div>
        </div>
      ) : null}
    </dialog>
  );
}
