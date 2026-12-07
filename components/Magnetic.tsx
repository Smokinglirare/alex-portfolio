"use client";

import {
  useEffect,
  useRef,
  type CSSProperties,
  type ReactNode,
} from "react";
import { canUseMagnetic } from "@/lib/motion";
import styles from "./Magnetic.module.css";

type Props = {
  children: ReactNode;
  className?: string;
  /** Pull strength 0–1. */
  strength?: number;
  /** Radius in px where magnetism engages. */
  radius?: number;
  style?: CSSProperties;
};

/**
 * Soft magnetic pull for CTAs. Active only on (hover: hover) and (pointer: fine)
 * and never under prefers-reduced-motion.
 */
export default function Magnetic({
  children,
  className,
  strength = 0.32,
  radius = 72,
  style,
}: Props) {
  const rootRef = useRef<HTMLSpanElement>(null);
  const innerRef = useRef<HTMLSpanElement>(null);
  const rafRef = useRef<number | null>(null);
  const target = useRef({ x: 0, y: 0 });
  const current = useRef({ x: 0, y: 0 });

  useEffect(() => {
    const root = rootRef.current;
    const inner = innerRef.current;
    if (!root || !inner) return;

    let enabled = canUseMagnetic();
    const fine = window.matchMedia("(hover: hover) and (pointer: fine)");
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)");

    const setEnabled = () => {
      enabled = canUseMagnetic();
      if (!enabled) {
        target.current = { x: 0, y: 0 };
        current.current = { x: 0, y: 0 };
        inner.style.transform = "translate3d(0,0,0)";
        root.classList.remove(styles.active);
      }
    };

    const tick = () => {
      const dx = target.current.x - current.current.x;
      const dy = target.current.y - current.current.y;
      current.current.x += dx * 0.16;
      current.current.y += dy * 0.16;

      if (Math.abs(dx) < 0.05 && Math.abs(dy) < 0.05) {
        current.current.x = target.current.x;
        current.current.y = target.current.y;
      }

      inner.style.transform = `translate3d(${current.current.x.toFixed(2)}px, ${current.current.y.toFixed(2)}px, 0)`;

      if (
        current.current.x !== target.current.x ||
        current.current.y !== target.current.y
      ) {
        rafRef.current = window.requestAnimationFrame(tick);
      } else {
        rafRef.current = null;
      }
    };

    const kick = () => {
      if (rafRef.current == null) {
        rafRef.current = window.requestAnimationFrame(tick);
      }
    };

    const onMove = (e: PointerEvent) => {
      if (!enabled) return;
      const rect = root.getBoundingClientRect();
      const cx = rect.left + rect.width / 2;
      const cy = rect.top + rect.height / 2;
      const dist = Math.hypot(e.clientX - cx, e.clientY - cy);
      if (dist > radius) {
        target.current = { x: 0, y: 0 };
        root.classList.remove(styles.active);
        kick();
        return;
      }
      target.current = {
        x: (e.clientX - cx) * strength,
        y: (e.clientY - cy) * strength,
      };
      root.classList.add(styles.active);
      kick();
    };

    const onLeave = () => {
      target.current = { x: 0, y: 0 };
      root.classList.remove(styles.active);
      kick();
    };

    setEnabled();
    window.addEventListener("pointermove", onMove, { passive: true });
    root.addEventListener("pointerleave", onLeave);
    fine.addEventListener("change", setEnabled);
    reduce.addEventListener("change", setEnabled);

    return () => {
      window.removeEventListener("pointermove", onMove);
      root.removeEventListener("pointerleave", onLeave);
      fine.removeEventListener("change", setEnabled);
      reduce.removeEventListener("change", setEnabled);
      if (rafRef.current != null) window.cancelAnimationFrame(rafRef.current);
    };
  }, [radius, strength]);

  return (
    <span
      ref={rootRef}
      className={[styles.root, className].filter(Boolean).join(" ")}
      style={style}
      data-magnetic
    >
      <span ref={innerRef} className={styles.inner}>
        {children}
      </span>
    </span>
  );
}
