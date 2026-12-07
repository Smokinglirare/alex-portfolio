import { chromium } from "playwright";

const BASE = process.env.BASE_URL || "http://localhost:3010";

async function main() {
  const browser = await chromium.launch({ headless: true });
  const page = await browser.newPage({ viewport: { width: 1440, height: 900 } });
  await page.emulateMedia({ reducedMotion: "no-preference" });
  await page.goto(BASE, { waitUntil: "networkidle" });

  await page.waitForFunction(() =>
    document.documentElement.classList.contains("reveal-enabled"),
  );

  const before = await page.evaluate(() => {
    const items = [...document.querySelectorAll("[data-reveal]")];
    return {
      count: items.length,
      states: items.map((el) => el.getAttribute("data-reveal-state")),
      enabled: document.documentElement.classList.contains("reveal-enabled"),
    };
  });
  console.log("before scroll:", before);

  // Scroll through page and sample reveal states
  await page.evaluate(async () => {
    const sleep = (ms) => new Promise((r) => setTimeout(r, ms));
    for (const y of [400, 900, 1600, 2400, 3200]) {
      window.scrollTo(0, y);
      await sleep(350);
    }
  });

  const mid = await page.evaluate(() => {
    const items = [...document.querySelectorAll("[data-reveal]")];
    return {
      inCount: items.filter((el) => el.getAttribute("data-reveal-state") === "in")
        .length,
      outCount: items.filter((el) => el.getAttribute("data-reveal-state") === "out")
        .length,
      sampleOpacity: items.slice(0, 3).map((el) => getComputedStyle(el).opacity),
    };
  });
  console.log("after scroll down:", mid);

  await page.evaluate(() => window.scrollTo(0, 0));
  await page.waitForTimeout(900);

  const top = await page.evaluate(() => {
    const items = [...document.querySelectorAll("[data-reveal]")];
    return {
      states: items.map((el) => ({
        state: el.getAttribute("data-reveal-state"),
        dir: el.getAttribute("data-reveal-dir"),
      })),
    };
  });
  console.log("back at top:", top);

  // Theme toggle still works with reveals
  await page.evaluate(() => {
    document.querySelector('button[aria-label*="theme"]')?.click();
  });
  await page.waitForTimeout(500);
  const theme = await page.evaluate(() => ({
    theme: document.documentElement.getAttribute("data-theme"),
    revealEnabled: document.documentElement.classList.contains("reveal-enabled"),
    bodyBg: getComputedStyle(document.body).backgroundColor,
  }));
  console.log("theme after toggle:", theme);

  // Reduced motion path
  await page.emulateMedia({ reducedMotion: "reduce" });
  await page.reload({ waitUntil: "networkidle" });
  await page.waitForTimeout(300);
  const reduced = await page.evaluate(() => ({
    staticClass: document.documentElement.classList.contains("reveal-static"),
    opacities: [...document.querySelectorAll("[data-reveal]")].slice(0, 3).map(
      (el) => getComputedStyle(el).opacity,
    ),
  }));
  console.log("reduced motion:", reduced);

  const ok =
    before.count >= 6 &&
    mid.inCount >= 1 &&
    theme.theme === "light" &&
    theme.revealEnabled === true &&
    reduced.staticClass === true &&
    reduced.opacities.every((o) => Number(o) > 0.95);

  await browser.close();
  if (!ok) {
    console.error("SCROLL_REVEAL_QA_FAILED");
    process.exit(1);
  }
  console.log("SCROLL_REVEAL_QA_OK");
}

main().catch((e) => {
  console.error(e);
  process.exit(1);
});
