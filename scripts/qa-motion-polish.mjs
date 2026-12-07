import { chromium } from "playwright";
import path from "node:path";
import fs from "node:fs";

const BASE = process.env.BASE_URL || "http://localhost:3010";
const OUT = path.resolve(
  process.env.HOME,
  ".local/state/cursor/agent-stores/cursor_agent_stores/bc-6c4598d0-abc0-48af-9b21-2e8563dce5ee/files/media/alex-portfolio",
);
fs.mkdirSync(OUT, { recursive: true });

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(BASE, { waitUntil: "networkidle" });
  await page.waitForTimeout(400);

  const hero = await page.evaluate(() => {
    const section = document.querySelector("#top");
    const stage = section?.querySelector("[class*='stage']");
    return {
      heroMin: section ? getComputedStyle(section).minHeight : null,
      stagePos: stage ? getComputedStyle(stage).position : null,
      heroHeight: section?.getBoundingClientRect().height ?? 0,
      vh: window.innerHeight,
    };
  });
  console.log("hero layout:", hero);

  // Small scroll should move page content (portfolio heading) immediately —
  // no sticky runway holding the hero.
  await page.evaluate(() => window.scrollTo(0, 180));
  await page.waitForTimeout(350);
  const afterSmallScroll = await page.evaluate(() => {
    const work = document.querySelector("#work");
    const hero = document.querySelector("#top");
    return {
      scrollY: window.scrollY,
      heroTop: hero?.getBoundingClientRect().top ?? null,
      workTop: work?.getBoundingClientRect().top ?? null,
    };
  });
  console.log("after 180px scroll:", afterSmallScroll);

  await page.screenshot({
    path: path.join(OUT, "polish-hero-scroll.png"),
    fullPage: false,
  });

  // Scroll About into view and sample grow
  await page.evaluate(async () => {
    const about = document.querySelector("#about");
    if (!about) return;
    const y = about.getBoundingClientRect().top + window.scrollY - 120;
    if (window.__akLenis) window.__akLenis.scrollTo(y, { immediate: false });
    else window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 1000));
  });

  const aboutEarly = await page.evaluate(() => {
    const section = document.querySelector("#about");
    const media = section?.querySelector("[class*='media']");
    return {
      grow: section?.style.getPropertyValue("--about-grow"),
      transform: media ? getComputedStyle(media).transform : null,
      mediaZ: media ? getComputedStyle(media).zIndex : null,
      copyZ: section
        ? getComputedStyle(section.querySelector("[class*='copy']")).zIndex
        : null,
    };
  });
  console.log("about early:", aboutEarly);

  await page.evaluate(async () => {
    const about = document.querySelector("#about");
    if (!about) return;
    const y = about.getBoundingClientRect().top + window.scrollY - window.innerHeight * 0.2;
    if (window.__akLenis) window.__akLenis.scrollTo(y, { immediate: false });
    else window.scrollTo(0, y);
    await new Promise((r) => setTimeout(r, 1100));
  });

  const aboutGrown = await page.evaluate(() => {
    const section = document.querySelector("#about");
    const media = section?.querySelector("[class*='media']");
    const m = media?.getBoundingClientRect();
    const c = section?.querySelector("[class*='copy']")?.getBoundingClientRect();
    const overlap = m && c ? Math.max(0, m.right - c.left) : 0;
    return {
      grow: section?.style.getPropertyValue("--about-grow"),
      transform: media ? getComputedStyle(media).transform : null,
      overlapPx: overlap,
      mediaRight: m?.right,
      copyLeft: c?.left,
    };
  });
  console.log("about grown:", aboutGrown);

  await page.screenshot({
    path: path.join(OUT, "polish-about-dark.png"),
    fullPage: false,
  });

  await page.click('button[aria-label*="theme"]');
  await page.waitForTimeout(500);
  await page.screenshot({
    path: path.join(OUT, "polish-about-light.png"),
    fullPage: false,
  });

  // Reduced motion: no grow transform
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  await page.evaluate(() => {
    const about = document.querySelector("#about");
    if (about) window.scrollTo(0, about.getBoundingClientRect().top + window.scrollY - 80);
  });
  await page.waitForTimeout(400);
  const reduced = await page.evaluate(() => {
    const section = document.querySelector("#about");
    const media = section?.querySelector("[class*='media']");
    const hero = document.querySelector("#top");
    const stage = hero?.querySelector("[class*='stage']");
    return {
      grow: section?.style.getPropertyValue("--about-grow"),
      transform: media ? getComputedStyle(media).transform : null,
      stagePos: stage ? getComputedStyle(stage).position : null,
      heroMin: hero ? getComputedStyle(hero).minHeight : null,
    };
  });
  console.log("reduced:", reduced);
  await page.screenshot({
    path: path.join(OUT, "polish-about-reduced.png"),
    fullPage: false,
  });

  const heroOk =
    hero.stagePos === "relative" &&
    hero.heroHeight <= hero.vh * 1.15 &&
    afterSmallScroll.heroTop < -100;

  const aboutOk =
    Number(aboutGrown.grow) > 0.4 &&
    aboutGrown.overlapPx > 20 &&
    reduced.transform === "none";

  console.log({ heroOk, aboutOk });
  console.log(heroOk && aboutOk ? "QA PASS" : "QA FAIL");
  await browser.close();
  if (!(heroOk && aboutOk)) process.exit(1);
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
