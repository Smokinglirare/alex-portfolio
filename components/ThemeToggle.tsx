"use client";

import { useEffect, useRef, useState } from "react";
import { THEME_STORAGE_KEY } from "@/lib/theme-script";
import styles from "./ThemeToggle.module.css";

type Theme = "dark" | "light";

const THEME_MS = 420;

function readTheme(): Theme {
  if (typeof document === "undefined") return "dark";
  const attr = document.documentElement.getAttribute("data-theme");
  return attr === "light" ? "light" : "dark";
}

export default function ThemeToggle() {
  const [theme, setTheme] = useState<Theme>("dark");
  const switchTimer = useRef<ReturnType<typeof setTimeout> | null>(null);

  useEffect(() => {
    setTheme(readTheme());
    // Enable transitions only after first paint — keeps FOUC script snap-free.
    const id = window.requestAnimationFrame(() => {
      document.documentElement.classList.add("theme-ready");
    });
    return () => {
      window.cancelAnimationFrame(id);
      if (switchTimer.current) clearTimeout(switchTimer.current);
    };
  }, []);

  function toggle() {
    const root = document.documentElement;
    const next: Theme = readTheme() === "dark" ? "light" : "dark";
    const scrollY = window.scrollY;

    root.classList.add("theme-ready");
    root.setAttribute("data-theme-switching", "true");
    root.setAttribute("data-theme", next);
    root.style.colorScheme = next;

    try {
      localStorage.setItem(THEME_STORAGE_KEY, next);
    } catch {
      /* ignore quota / private mode */
    }

    setTheme(next);

    // Keep scroll position stable during the dissolve (no jump to top).
    const restoreScroll = () => {
      if (Math.abs(window.scrollY - scrollY) > 1) {
        window.scrollTo({ top: scrollY, left: 0, behavior: "instant" as ScrollBehavior });
      }
    };
    restoreScroll();
    window.requestAnimationFrame(() => {
      restoreScroll();
      window.requestAnimationFrame(restoreScroll);
    });

    if (switchTimer.current) clearTimeout(switchTimer.current);
    switchTimer.current = setTimeout(() => {
      root.removeAttribute("data-theme-switching");
      switchTimer.current = null;
    }, THEME_MS);
  }

  return (
    <button
      type="button"
      className={styles.toggle}
      onClick={toggle}
      aria-label={theme === "dark" ? "Switch to light theme" : "Switch to dark theme"}
      title={theme === "dark" ? "Light theme" : "Dark theme"}
    >
      <span className={styles.track} aria-hidden="true">
        <span className={styles.knob} data-theme-active={theme} />
      </span>
    </button>
  );
}
