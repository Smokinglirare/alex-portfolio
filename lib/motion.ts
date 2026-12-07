/** Shared motion capability checks for Lenis / magnetic / parallax. */

export const LENIS_EVENT = "ak:lenis";
export const SCROLL_EVENT = "ak:scroll";

export type LenisLike = {
  scroll: number;
  scrollTo: (
    target: number | string | Element,
    options?: { immediate?: boolean; offset?: number; lock?: boolean },
  ) => void;
  destroy: () => void;
  start: () => void;
  stop: () => void;
  on: (event: "scroll", cb: (lenis: LenisLike) => void) => void;
  off: (event: "scroll", cb: (lenis: LenisLike) => void) => void;
  resize: () => void;
};

declare global {
  interface Window {
    __akLenis?: LenisLike | null;
  }
}

export function prefersReducedMotion(): boolean {
  if (typeof window === "undefined") return false;
  return window.matchMedia("(prefers-reduced-motion: reduce)").matches;
}

/** Desktop hover devices only — magnetic CTAs. */
export function canUseMagnetic(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  return window.matchMedia("(hover: hover) and (pointer: fine)").matches;
}

/**
 * Lenis on fine pointer only. Coarse/touch keeps native inertia;
 * reduced-motion skips entirely.
 */
export function canUseLenis(): boolean {
  if (typeof window === "undefined") return false;
  if (prefersReducedMotion()) return false;
  return window.matchMedia("(pointer: fine)").matches;
}

/** Parallax / scrub — off for reduced-motion; softened on coarse via CSS. */
export function canUseParallax(): boolean {
  if (typeof window === "undefined") return false;
  return !prefersReducedMotion();
}

export function getLenis(): LenisLike | null {
  if (typeof window === "undefined") return null;
  return window.__akLenis ?? null;
}

export function scrollToY(y: number, immediate = true) {
  const lenis = getLenis();
  if (lenis) {
    lenis.scrollTo(y, { immediate });
    return;
  }
  window.scrollTo({
    top: y,
    left: 0,
    behavior: immediate ? ("instant" as ScrollBehavior) : "smooth",
  });
}

export function readScrollY(): number {
  const lenis = getLenis();
  if (lenis && typeof lenis.scroll === "number") return lenis.scroll;
  return window.scrollY;
}
