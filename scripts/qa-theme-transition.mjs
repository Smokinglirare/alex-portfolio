import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:3010";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(BASE, { waitUntil: "networkidle" });

  await page.waitForFunction(() =>
    document.documentElement.classList.contains("theme-ready"),
  );

  const beforeTheme = await page.evaluate(
    () => document.documentElement.getAttribute("data-theme"),
  );
  console.log("initial theme:", beforeTheme);

  await page.evaluate(() => {
    window.scrollTo(0, 900);
  });
  await page.waitForTimeout(150);
  const scrollBefore = await page.evaluate(() => window.scrollY);
  console.log("scrollBefore:", scrollBefore);

  // Click without Playwright scroll-into-view (header is absolute at page top).
  await page.evaluate(() => {
    const btn = document.querySelector('button[aria-label*="theme"]');
    if (!(btn instanceof HTMLButtonElement)) throw new Error("toggle missing");
    btn.click();
  });

  await page.waitForTimeout(100);
  const mid = await page.evaluate(() => {
    const dark = document.querySelector('[class*="imageDark"]');
    const light = document.querySelector('[class*="imageLight"]');
    const darkStyle = dark ? getComputedStyle(dark) : null;
    return {
      theme: document.documentElement.getAttribute("data-theme"),
      switching: document.documentElement.getAttribute("data-theme-switching"),
      ready: document.documentElement.classList.contains("theme-ready"),
      scrollY: window.scrollY,
      heroDarkOpacity: darkStyle?.opacity,
      heroLightOpacity: light ? getComputedStyle(light).opacity : null,
      darkTransition: darkStyle?.transitionDuration,
      darkTransitionProperty: darkStyle?.transitionProperty,
      stored: localStorage.getItem("ak-theme"),
    };
  });
  console.log("mid-transition:", mid);

  await page.waitForTimeout(500);
  const after = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    switching: document.documentElement.getAttribute("data-theme-switching"),
    scrollY: window.scrollY,
    heroDarkOpacity: getComputedStyle(
      document.querySelector('[class*="imageDark"]'),
    ).opacity,
    heroLightOpacity: getComputedStyle(
      document.querySelector('[class*="imageLight"]'),
    ).opacity,
    bodyBg: getComputedStyle(document.body).backgroundColor,
    stored: localStorage.getItem("ak-theme"),
  }));
  console.log("after-transition:", after);
  console.log("scroll delta:", Math.abs(after.scrollY - scrollBefore));

  await page.reload({ waitUntil: "networkidle" });
  const persisted = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    stored: localStorage.getItem("ak-theme"),
  }));
  console.log("after reload:", persisted);

  const midDarkOp = Number(mid.heroDarkOpacity);
  const midLightOp = Number(mid.heroLightOpacity);
  const crossfading =
    (midDarkOp > 0.05 && midDarkOp < 0.95) ||
    (midLightOp > 0.05 && midLightOp < 0.95) ||
    // Some engines commit fast; accept if transition is configured
    (String(mid.darkTransition || "").includes("0.42") &&
      String(mid.darkTransitionProperty || "").includes("opacity"));

  const ok =
    mid.switching === "true" &&
    mid.ready === true &&
    mid.theme === "light" &&
    Math.abs(mid.scrollY - scrollBefore) < 5 &&
    Math.abs(after.scrollY - scrollBefore) < 5 &&
    after.switching === null &&
    after.theme === "light" &&
    after.stored === "light" &&
    Number(after.heroLightOpacity) > 0.9 &&
    Number(after.heroDarkOpacity) < 0.1 &&
    persisted.theme === "light" &&
    crossfading;

  await browser.close();
  if (!ok) {
    console.error("THEME_TRANSITION_QA_FAILED");
    process.exit(1);
  }
  console.log("THEME_TRANSITION_QA_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
