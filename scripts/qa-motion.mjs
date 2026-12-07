import { chromium, devices } from "playwright";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3010";
const OUT =
  process.env.OUT_DIR ||
  path.resolve(
    process.env.HOME,
    ".local/state/cursor/agent-stores/cursor_agent_stores/bc-6c4598d0-abc0-48af-9b21-2e8563dce5ee/files/media/alex-portfolio",
  );

fs.mkdirSync(OUT, { recursive: true });

async function shot(page, file) {
  const target = path.join(OUT, file);
  await page.screenshot({ path: target, fullPage: false });
  console.log("saved", target);
}

async function main() {
  const browser = await chromium.launch({ headless: true });
  const desktop = await browser.newContext({
    viewport: { width: 1440, height: 900 },
    deviceScaleFactor: 1,
    hasTouch: false,
  });
  const page = await desktop.newPage();
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.addInitScript(() => {
    Object.defineProperty(navigator, "maxTouchPoints", { get: () => 0 });
  });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(500);

  const boot = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    lenisActive: document.documentElement.classList.contains("lenis-active"),
    revealEnabled: document.documentElement.classList.contains("reveal-enabled"),
    hasLenis: Boolean(window.__akLenis),
    heroSticky: getComputedStyle(
      document.querySelector("[class*='stage']") || document.body,
    ).position,
    magneticCount: document.querySelectorAll("[data-magnetic]").length,
    clipCount: document.querySelectorAll('[data-reveal="clip"]').length,
  }));
  console.log("desktop boot:", boot);

  await page.evaluate(() => {
    localStorage.setItem("ak-theme", "dark");
    document.documentElement.setAttribute("data-theme", "dark");
  });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  await shot(page, "motion-dark.png");

  // Scroll into hero runway — sticky type, media parallax
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const target = Math.min(window.innerHeight * 0.55, 520);
    if (window.__akLenis) {
      window.__akLenis.scrollTo(target, { immediate: false });
    } else {
      window.scrollTo({ top: target, behavior: "smooth" });
    }
    await sleep(900);
  });
  await shot(page, "motion-dark-hero-scrub.png");

  const heroScrub = await page.evaluate(() => {
    const media = document.querySelector("#top [class*='media']");
    const stage = document.querySelector("#top [class*='stage']");
    return {
      mediaTransform: media ? getComputedStyle(media).transform : null,
      stagePos: stage ? getComputedStyle(stage).position : null,
      scrollY: window.__akLenis?.scroll ?? window.scrollY,
    };
  });
  console.log("hero scrub:", heroScrub);

  // Portfolio clip reveals
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    const work = document.querySelector("#work");
    const y = work
      ? work.getBoundingClientRect().top + window.scrollY - 80
      : 1400;
    if (window.__akLenis) window.__akLenis.scrollTo(y, { immediate: false });
    else window.scrollTo(0, y);
    await sleep(1100);
  });
  await shot(page, "motion-dark-work.png");

  const clips = await page.evaluate(() =>
    [...document.querySelectorAll('[data-reveal="clip"]')].map((el) => ({
      state: el.getAttribute("data-reveal-state"),
      clip: getComputedStyle(el).clipPath,
      planeY: el.style.getPropertyValue("--plane-y"),
    })),
  );
  console.log("clip reveals:", clips.slice(0, 3));

  // Magnetic presence (fine pointer)
  const magnetic = await page.evaluate(() => {
    const el = document.querySelector("[data-magnetic]");
    if (!el) return null;
    const rect = el.getBoundingClientRect();
    return { w: rect.width, h: rect.height, count: document.querySelectorAll("[data-magnetic]").length };
  });
  console.log("magnetic:", magnetic);

  // Theme toggle under Lenis
  const beforeTheme = await page.evaluate(
    () => window.__akLenis?.scroll ?? window.scrollY,
  );
  await page.click('button[aria-label*="theme"]');
  await page.waitForTimeout(500);
  const afterTheme = await page.evaluate((before) => ({
    theme: document.documentElement.getAttribute("data-theme"),
    scroll: window.__akLenis?.scroll ?? window.scrollY,
    before,
  }), beforeTheme);
  console.log("theme under Lenis:", afterTheme);
  await shot(page, "motion-light-work.png");

  // Video dialog still works
  await page.locator('button[aria-label^="Play"]').first().click();
  await page.waitForSelector("dialog[open]");
  await page.waitForTimeout(200);
  await shot(page, "motion-dark-video.png");
  await page.locator('button[aria-label="Close video"]').click();
  await page.waitForTimeout(200);

  // Reduced motion: no Lenis / static reveals
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(400);
  const reduced = await page.evaluate(() => ({
    lenisActive: document.documentElement.classList.contains("lenis-active"),
    hasLenis: Boolean(window.__akLenis),
    revealStatic: document.documentElement.classList.contains("reveal-static"),
    motionStatic: document.documentElement.classList.contains("motion-static"),
    heroMin: getComputedStyle(document.querySelector("#top")).minHeight,
  }));
  console.log("reduced motion:", reduced);
  await shot(page, "motion-reduced.png");

  // Mobile / coarse — Lenis should stay off when pointer is coarse.
  // Playwright iPhone has touch; Lenis gated on pointer:fine.
  const mobile = await browser.newContext({
    ...devices["iPhone 13"],
  });
  const mpage = await mobile.newPage();
  await mpage.emulateMedia({ reducedMotion: "no-preference" });
  await mpage.goto(BASE, { waitUntil: "networkidle" });
  await mpage.waitForTimeout(500);
  const mobileBoot = await mpage.evaluate(() => ({
    lenisActive: document.documentElement.classList.contains("lenis-active"),
    hasLenis: Boolean(window.__akLenis),
    pointerFine: window.matchMedia("(pointer: fine)").matches,
    pointerCoarse: window.matchMedia("(pointer: coarse)").matches,
  }));
  console.log("mobile boot:", mobileBoot);
  await mpage.evaluate(() => {
    localStorage.setItem("ak-theme", "dark");
    document.documentElement.setAttribute("data-theme", "dark");
  });
  await mpage.reload({ waitUntil: "networkidle" });
  await mpage.waitForTimeout(400);
  await shot(mpage, "motion-dark-mobile.png");

  await mpage.evaluate(async () => {
    window.scrollTo(0, 600);
    await new Promise((r) => setTimeout(r, 400));
  });
  await shot(mpage, "motion-dark-mobile-scroll.png");

  const ok =
    boot.magneticCount >= 3 &&
    boot.clipCount >= 5 &&
    reduced.lenisActive === false &&
    reduced.hasLenis === false &&
    reduced.revealStatic === true &&
    mobileBoot.lenisActive === false;

  console.log(ok ? "QA PASS" : "QA FAIL");
  await browser.close();
  if (!ok) process.exit(1);
}

main().catch((err) => {
  console.error(err);
  process.exit(1);
});
